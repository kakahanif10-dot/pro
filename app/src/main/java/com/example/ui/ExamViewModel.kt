package com.example.ui

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.data.ExamPacksCatalog
import com.example.data.ExamPreferences
import com.example.data.LiveScoreSyncClient
import com.example.data.LiveSubmissionItem
import com.example.data.LocalPreferencesRepository
import com.example.data.NetworkMonitor
import com.example.model.CloudSyncState
import com.example.model.ExamAttempt
import com.example.model.ExamPack
import com.example.model.ExamProgress
import com.example.model.OptionKey
import com.example.model.QuestionType
import com.example.model.UiState
import com.google.firebase.Timestamp
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

sealed interface ExamScreenRoute {
    data object Cover : ExamScreenRoute
    data object Quiz : ExamScreenRoute
    data class Result(val attempt: ExamAttempt) : ExamScreenRoute
}

data class ActiveExamState(
    val examId: String = ExamPacksCatalog.DEFAULT_EXAM_ID,
    val studentName: String = "",
    val studentNumber: String = "",
    val answers: List<String> = List(50) { "" },
    val essayAnswers: List<String> = emptyList(),
    val flaggedQuestions: Set<Int> = emptySet(),
    val currentQuestion: Int = 1,
    val remainingSeconds: Long = ExamProgress.TOTAL_EXAM_SECONDS,
    val status: String = ExamProgress.STATUS_IN_PROGRESS,
    val progressCountByExam: Map<String, Int> = emptyMap(),
    val hydratedFromCache: Boolean = false
) {
    val activePack: ExamPack
        get() = ExamPacksCatalog.getPack(examId)

    val answeredMcqCount: Int
        get() = answers.take(activePack.mcqCount).count { OptionKey.fromCode(it) != null }

    val answeredEssayCount: Int
        get() = essayAnswers.take(activePack.essayCount).count { it.isNotBlank() }

    val answeredCount: Int
        get() = answeredMcqCount + answeredEssayCount

    val firstUnansweredNumber: Int?
        get() {
            val pack = activePack
            return pack.questions.firstOrNull { q ->
                if (q.type == QuestionType.ESSAY) {
                    val idx = q.number - pack.mcqCount - 1
                    essayAnswers.getOrNull(idx).orEmpty().isBlank()
                } else {
                    OptionKey.fromCode(answers.getOrNull(q.number - 1)) == null
                }
            }?.number
        }
}

data class TeacherPortalUiState(
    val submissions: List<LiveSubmissionItem> = emptyList(),
    val isLoading: Boolean = false,
    val syncError: String? = null,
    val lastSyncMs: Long = 0L
)

class ExamViewModel(
    private val localStore: LocalPreferencesRepository,
    networkMonitor: NetworkMonitor
) : ViewModel() {

    private val _route = MutableStateFlow<ExamScreenRoute>(ExamScreenRoute.Cover)
    val route: StateFlow<ExamScreenRoute> = _route.asStateFlow()

    private val _activeExam = MutableStateFlow(ActiveExamState())
    val activeExam: StateFlow<ActiveExamState> = _activeExam.asStateFlow()

    private val _actionMessage = MutableStateFlow<String?>(null)
    val actionMessage: StateFlow<String?> = _actionMessage.asStateFlow()

    private var cachedProgressMap: MutableMap<String, ExamProgress> = mutableMapOf()

    val isOnline: StateFlow<Boolean> = networkMonitor.isOnline

    val preferences: StateFlow<ExamPreferences> = localStore.preferences
        .stateIn(
            scope = viewModelScope,
            started = SharingStarted.WhileSubscribed(STOP_TIMEOUT_MILLIS),
            initialValue = ExamPreferences()
        )

    val attemptsState: StateFlow<UiState<List<ExamAttempt>>> = localStore.cachedAttempts
        .map<List<ExamAttempt>, UiState<List<ExamAttempt>>> { UiState.Success(it) }
        .stateIn(
            scope = viewModelScope,
            started = SharingStarted.WhileSubscribed(STOP_TIMEOUT_MILLIS),
            initialValue = UiState.Loading
        )

    val syncState: StateFlow<CloudSyncState> = isOnline
        .map { online ->
            if (online) CloudSyncState.SYNCED_CLOUD else CloudSyncState.OFFLINE_SAVED
        }
        .stateIn(
            scope = viewModelScope,
            started = SharingStarted.WhileSubscribed(STOP_TIMEOUT_MILLIS),
            initialValue = CloudSyncState.OFFLINE_SAVED
        )

    private val _remoteSubmissions = MutableStateFlow<List<LiveSubmissionItem>>(emptyList())
    private val _teacherLoading = MutableStateFlow(false)
    private val _teacherSyncError = MutableStateFlow<String?>(null)
    private val _teacherLastSyncMs = MutableStateFlow(0L)

    val teacherPortalState: StateFlow<TeacherPortalUiState> = combine(
        localStore.cachedAttempts,
        _remoteSubmissions,
        _teacherLoading,
        _teacherSyncError,
        _teacherLastSyncMs
    ) { localAttempts, remoteItems, loading, syncErr, lastSync ->
        val merged = LinkedHashMap<String, LiveSubmissionItem>()
        localAttempts.forEach { att ->
            val item = LiveScoreSyncClient.fromAttempt(att)
            merged[item.id] = item
        }
        remoteItems.forEach { item ->
            merged[item.id] = item
        }
        val ranked = merged.values
            .sortedBy { it.completedAtMs }
            .mapIndexed { idx, item -> item.copy(arrivalRank = idx + 1) }

        TeacherPortalUiState(
            submissions = ranked,
            isLoading = loading,
            syncError = syncErr,
            lastSyncMs = lastSync
        )
    }.stateIn(
        scope = viewModelScope,
        started = SharingStarted.WhileSubscribed(STOP_TIMEOUT_MILLIS),
        initialValue = TeacherPortalUiState()
    )

    private var timerJob: Job? = null
    private var teacherPollJob: Job? = null

    init {
        viewModelScope.launch {
            localStore.cachedStudentState.collect { cached ->
                cachedProgressMap = cached.progressByExam.toMutableMap()
                val countsMap = buildProgressCounts(cachedProgressMap)
                _activeExam.update { current ->
                    if (!current.hydratedFromCache) {
                        val pack = ExamPacksCatalog.getPack(cached.selectedExamId)
                        val progress = cachedProgressMap[pack.id]
                        if (progress != null) {
                            current.copy(
                                examId = pack.id,
                                studentName = progress.studentName.ifBlank { cached.studentName },
                                studentNumber = progress.studentNumber.ifBlank { cached.studentNumber },
                                answers = List(pack.mcqCount) { idx -> progress.answers.getOrNull(idx).orEmpty() },
                                essayAnswers = List(pack.essayCount) { idx -> progress.essayAnswers.getOrNull(idx).orEmpty() },
                                flaggedQuestions = progress.flaggedQuestions.map { it.toInt() }
                                    .filter { it in 1..pack.totalQuestions }
                                    .toSet(),
                                currentQuestion = progress.currentQuestion.toInt().coerceIn(1, pack.totalQuestions),
                                remainingSeconds = progress.remainingSeconds.coerceAtMost(pack.durationSeconds),
                                status = progress.status,
                                progressCountByExam = countsMap,
                                hydratedFromCache = true
                            )
                        } else {
                            current.copy(
                                examId = pack.id,
                                studentName = cached.studentName,
                                studentNumber = cached.studentNumber,
                                answers = List(pack.mcqCount) { "" },
                                essayAnswers = List(pack.essayCount) { "" },
                                flaggedQuestions = emptySet(),
                                currentQuestion = 1,
                                remainingSeconds = pack.durationSeconds,
                                status = ExamProgress.STATUS_IN_PROGRESS,
                                progressCountByExam = countsMap,
                                hydratedFromCache = true
                            )
                        }
                    } else {
                        current.copy(progressCountByExam = countsMap)
                    }
                }
            }
        }
    }

    private fun buildProgressCounts(map: Map<String, ExamProgress>): Map<String, Int> =
        ExamPacksCatalog.allPacks.associate { p ->
            val prog = map[p.id]
            val cnt = if (prog != null && prog.status == ExamProgress.STATUS_IN_PROGRESS) {
                prog.answers.take(p.mcqCount).count { OptionKey.fromCode(it) != null } +
                    prog.essayAnswers.take(p.essayCount).count { it.isNotBlank() }
            } else {
                0
            }
            p.id to cnt
        }

    fun selectExamPack(examId: String) {
        val pack = ExamPacksCatalog.getPack(examId)
        val current = _activeExam.value
        if (current.examId == pack.id) return

        // Snapshot current progress into local map
        cachedProgressMap[current.examId] = ExamProgress(
            id = current.examId,
            examId = current.examId,
            studentName = current.studentName,
            studentNumber = current.studentNumber,
            answers = current.answers,
            essayAnswers = current.essayAnswers,
            flaggedQuestions = current.flaggedQuestions.map { it.toLong() },
            currentQuestion = current.currentQuestion.toLong(),
            remainingSeconds = current.remainingSeconds,
            status = current.status
        )

        val target = cachedProgressMap[pack.id]
        _activeExam.update {
            if (target != null) {
                it.copy(
                    examId = pack.id,
                    answers = List(pack.mcqCount) { idx -> target.answers.getOrNull(idx).orEmpty() },
                    essayAnswers = List(pack.essayCount) { idx -> target.essayAnswers.getOrNull(idx).orEmpty() },
                    flaggedQuestions = target.flaggedQuestions.map { n -> n.toInt() }
                        .filter { n -> n in 1..pack.totalQuestions }
                        .toSet(),
                    currentQuestion = target.currentQuestion.toInt().coerceIn(1, pack.totalQuestions),
                    remainingSeconds = target.remainingSeconds.coerceAtMost(pack.durationSeconds),
                    status = target.status,
                    progressCountByExam = buildProgressCounts(cachedProgressMap)
                )
            } else {
                it.copy(
                    examId = pack.id,
                    answers = List(pack.mcqCount) { "" },
                    essayAnswers = List(pack.essayCount) { "" },
                    flaggedQuestions = emptySet(),
                    currentQuestion = 1,
                    remainingSeconds = pack.durationSeconds,
                    status = ExamProgress.STATUS_IN_PROGRESS,
                    progressCountByExam = buildProgressCounts(cachedProgressMap)
                )
            }
        }
        viewModelScope.launch {
            localStore.setSelectedExamId(pack.id)
        }
        persistCurrentProgress()
    }

    fun updateStudentName(name: String) {
        _activeExam.update { it.copy(studentName = name.take(80)) }
        persistCurrentProgress()
    }

    fun updateStudentNumber(number: String) {
        _activeExam.update { it.copy(studentNumber = number.take(30)) }
        persistCurrentProgress()
    }

    fun startOrResumeExam() {
        val current = _activeExam.value
        val pack = current.activePack
        val needsReset = current.status == ExamProgress.STATUS_COMPLETED &&
            current.answeredCount == pack.totalQuestions
        if (needsReset) {
            startFreshExam()
            return
        }
        if (current.status == ExamProgress.STATUS_COMPLETED) {
            _activeExam.update {
                it.copy(
                    status = ExamProgress.STATUS_IN_PROGRESS,
                    remainingSeconds = if (it.remainingSeconds <= 0L) {
                        pack.durationSeconds
                    } else {
                        it.remainingSeconds
                    }
                )
            }
        }
        _route.value = ExamScreenRoute.Quiz
        startTimer()
        persistCurrentProgress()
    }

    fun startFreshExam(examIdOverride: String? = null) {
        val pack = examIdOverride?.let { ExamPacksCatalog.getPack(it) } ?: _activeExam.value.activePack
        _activeExam.update {
            it.copy(
                examId = pack.id,
                answers = List(pack.mcqCount) { "" },
                essayAnswers = List(pack.essayCount) { "" },
                flaggedQuestions = emptySet(),
                currentQuestion = 1,
                remainingSeconds = pack.durationSeconds,
                status = ExamProgress.STATUS_IN_PROGRESS
            )
        }
        _route.value = ExamScreenRoute.Quiz
        startTimer()
        persistCurrentProgress()
    }

    fun selectAnswer(questionNumber: Int, option: OptionKey) {
        val pack = _activeExam.value.activePack
        if (questionNumber !in 1..pack.mcqCount) return
        _activeExam.update { current ->
            val updated = current.answers.toMutableList()
            while (updated.size < pack.mcqCount) updated.add("")
            updated[questionNumber - 1] = option.code
            current.copy(
                answers = updated,
                status = ExamProgress.STATUS_IN_PROGRESS
            )
        }
        persistCurrentProgress()
    }

    fun updateEssayAnswer(questionNumber: Int, text: String) {
        val pack = _activeExam.value.activePack
        val idx = questionNumber - pack.mcqCount - 1
        if (idx < 0 || idx >= pack.essayCount) return
        _activeExam.update { current ->
            val updated = current.essayAnswers.toMutableList()
            while (updated.size < pack.essayCount) updated.add("")
            updated[idx] = text.take(2000)
            current.copy(
                essayAnswers = updated,
                status = ExamProgress.STATUS_IN_PROGRESS
            )
        }
        persistCurrentProgress()
    }

    fun toggleFlagQuestion(questionNumber: Int) {
        val pack = _activeExam.value.activePack
        if (questionNumber !in 1..pack.totalQuestions) return
        _activeExam.update { current ->
            val updated = current.flaggedQuestions.toMutableSet()
            if (!updated.add(questionNumber)) {
                updated.remove(questionNumber)
            }
            current.copy(flaggedQuestions = updated)
        }
        persistCurrentProgress()
    }

    fun goToQuestion(questionNumber: Int) {
        val pack = _activeExam.value.activePack
        val target = questionNumber.coerceIn(1, pack.totalQuestions)
        _activeExam.update { it.copy(currentQuestion = target) }
        persistCurrentProgress()
    }

    fun exitQuizToCover() {
        stopTimer()
        persistCurrentProgress()
        _route.value = ExamScreenRoute.Cover
    }

    fun openAttemptResult(attempt: ExamAttempt) {
        stopTimer()
        _route.value = ExamScreenRoute.Result(attempt)
    }

    fun backToCoverFromResult() {
        stopTimer()
        _route.value = ExamScreenRoute.Cover
    }

    fun submitExam() {
        stopTimer()
        val snapshot = _activeExam.value
        val pack = snapshot.activePack
        val cleanAnswers = List(pack.mcqCount) { idx ->
            OptionKey.fromCode(snapshot.answers.getOrNull(idx))?.code ?: ""
        }
        val cleanEssays = List(pack.essayCount) { idx ->
            snapshot.essayAnswers.getOrNull(idx).orEmpty().take(2000)
        }
        var correctCount = 0
        for (i in 0 until pack.mcqCount) {
            val q = pack.questions[i]
            if (OptionKey.fromCode(cleanAnswers[i]) == q.correctAnswer) {
                correctCount++
            }
        }
        val answeredMcq = cleanAnswers.count { it.isNotEmpty() }
        val unansweredCount = (pack.mcqCount - answeredMcq).coerceAtLeast(0)
        val wrongCount = (pack.mcqCount - correctCount - unansweredCount).coerceAtLeast(0)
        val score = correctCount * pack.pointsPerMcq
        val durationSeconds = (pack.durationSeconds - snapshot.remainingSeconds).coerceAtLeast(0L)
        val safeName = snapshot.studentName.trim().ifBlank { "Siswa" }.take(80)
        val safeNumber = snapshot.studentNumber.trim().take(30)
        val attemptId = "att_${System.currentTimeMillis()}"

        val attempt = ExamAttempt(
            id = attemptId,
            userId = "local_student",
            examId = pack.id,
            examTitle = pack.shortLabel,
            mcqCount = pack.mcqCount,
            essayCount = pack.essayCount,
            maxPgScore = pack.maxPgScore,
            studentName = safeName,
            studentNumber = safeNumber,
            answers = cleanAnswers,
            essayAnswers = cleanEssays,
            essayAnsweredCount = cleanEssays.count { it.isNotBlank() },
            correctCount = correctCount.toLong(),
            wrongCount = wrongCount,
            unansweredCount = unansweredCount,
            score = score.toLong(),
            durationSeconds = durationSeconds,
            completedAt = Timestamp.now()
        )

        _activeExam.update {
            it.copy(
                studentName = safeName,
                studentNumber = safeNumber,
                status = ExamProgress.STATUS_COMPLETED
            )
        }
        _route.value = ExamScreenRoute.Result(attempt)

        viewModelScope.launch {
            localStore.saveProgress(
                examId = pack.id,
                studentName = safeName,
                studentNumber = safeNumber,
                answers = cleanAnswers,
                essayAnswers = cleanEssays,
                flaggedQuestions = snapshot.flaggedQuestions,
                currentQuestion = snapshot.currentQuestion,
                remainingSeconds = snapshot.remainingSeconds,
                status = ExamProgress.STATUS_COMPLETED
            )
            localStore.saveAttempt(attempt)
            val syncUrl = preferences.value.syncUrl
            if (syncUrl.isNotBlank() && isOnline.value) {
                LiveScoreSyncClient.pushSubmission(syncUrl, attempt)
            }
        }
    }

    fun deleteAttempt(attemptId: String) {
        viewModelScope.launch {
            localStore.deleteAttempt(attemptId)
        }
    }

    fun setTextScale(scale: Float) {
        viewModelScope.launch {
            localStore.setTextScale(scale)
        }
    }

    fun setShowTimer(enabled: Boolean) {
        viewModelScope.launch {
            localStore.setShowTimer(enabled)
        }
    }

    fun setDarkTheme(enabled: Boolean) {
        viewModelScope.launch {
            localStore.setDarkTheme(enabled)
        }
    }

    fun saveSyncUrl(url: String) {
        viewModelScope.launch {
            localStore.setSyncUrl(url)
            _teacherSyncError.value = null
            _remoteSubmissions.value = emptyList()
            if (url.isNotBlank()) {
                refreshTeacherScores(silent = false)
            } else {
                _teacherLastSyncMs.value = System.currentTimeMillis()
            }
        }
    }

    fun startTeacherPolling() {
        teacherPollJob?.cancel()
        teacherPollJob = viewModelScope.launch {
            _teacherLastSyncMs.value = System.currentTimeMillis()
            while (true) {
                val url = preferences.value.syncUrl
                if (url.isNotBlank()) {
                    refreshTeacherScores(silent = _teacherLastSyncMs.value > 0L)
                }
                delay(4000L)
            }
        }
    }

    fun stopTeacherPolling() {
        teacherPollJob?.cancel()
        teacherPollJob = null
    }

    fun refreshTeacherScores(silent: Boolean = false) {
        val url = preferences.value.syncUrl
        if (url.isBlank()) {
            _teacherLastSyncMs.value = System.currentTimeMillis()
            _teacherSyncError.value = null
            return
        }
        viewModelScope.launch {
            if (!silent) _teacherLoading.value = true
            val result = LiveScoreSyncClient.fetchSubmissions(url)
            result.onSuccess { items ->
                _remoteSubmissions.value = items
                _teacherSyncError.value = null
                _teacherLastSyncMs.value = System.currentTimeMillis()
            }.onFailure {
                _teacherSyncError.value = "Gagal mengambil data cloud. Cek URL atau koneksi."
            }
            _teacherLoading.value = false
        }
    }

    fun clearActionMessage() {
        _actionMessage.value = null
    }

    fun showActionMessage(message: String) {
        _actionMessage.value = message
    }

    private fun startTimer() {
        timerJob?.cancel()
        timerJob = viewModelScope.launch {
            var tickCount = 0
            while (true) {
                delay(1000L)
                val current = _activeExam.value
                if (_route.value != ExamScreenRoute.Quiz ||
                    current.status != ExamProgress.STATUS_IN_PROGRESS
                ) {
                    break
                }
                _activeExam.update { it.copy(remainingSeconds = it.remainingSeconds - 1L) }
                tickCount++
                if (tickCount % 10 == 0) {
                    persistCurrentProgress()
                }
            }
        }
    }

    private fun stopTimer() {
        timerJob?.cancel()
        timerJob = null
    }

    private fun persistCurrentProgress() {
        val snapshot = _activeExam.value
        viewModelScope.launch {
            localStore.saveProgress(
                examId = snapshot.examId,
                studentName = snapshot.studentName,
                studentNumber = snapshot.studentNumber,
                answers = snapshot.answers,
                essayAnswers = snapshot.essayAnswers,
                flaggedQuestions = snapshot.flaggedQuestions,
                currentQuestion = snapshot.currentQuestion,
                remainingSeconds = snapshot.remainingSeconds,
                status = snapshot.status
            )
        }
    }

    override fun onCleared() {
        stopTimer()
        stopTeacherPolling()
        super.onCleared()
    }

    private companion object {
        const val STOP_TIMEOUT_MILLIS = 5000L
    }
}
