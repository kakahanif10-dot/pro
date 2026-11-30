package com.example.data

import android.content.Context
import androidx.datastore.core.DataStore
import androidx.datastore.preferences.core.Preferences
import androidx.datastore.preferences.core.booleanPreferencesKey
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.floatPreferencesKey
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import com.example.model.ExamAttempt
import com.example.model.ExamPack
import com.example.model.ExamProgress
import com.example.model.OptionKey
import com.google.firebase.Timestamp
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map
import org.json.JSONArray
import org.json.JSONObject

private val Context.settingsDataStore: DataStore<Preferences> by preferencesDataStore(name = "exam_preferences")

data class ExamPreferences(
    val textScale: Float = 1.0f,
    val showTimer: Boolean = true,
    val darkTheme: Boolean = false,
    val syncUrl: String = ""
)

data class CachedStudentState(
    val selectedExamId: String = ExamPacksCatalog.DEFAULT_EXAM_ID,
    val studentName: String = "",
    val studentNumber: String = "",
    val progressByExam: Map<String, ExamProgress> = emptyMap()
)

class LocalPreferencesRepository(context: Context) {
    private val appContext = context.applicationContext

    private object Keys {
        val TEXT_SCALE = floatPreferencesKey("text_scale")
        val SHOW_TIMER = booleanPreferencesKey("show_timer")
        val DARK_THEME = booleanPreferencesKey("dark_theme")
        val PROGRESS_JSON = stringPreferencesKey("student_progress_ix_json")
        val PROGRESS_MAP_JSON = stringPreferencesKey("student_progress_map_v2_json")
        val SELECTED_EXAM_ID = stringPreferencesKey("selected_exam_id_v1")
        val IDENTITY_JSON = stringPreferencesKey("student_identity_v1_json")
        val ATTEMPTS_JSON = stringPreferencesKey("student_attempts_ix_json")
        val SYNC_URL = stringPreferencesKey("teacher_sync_url")
    }

    val preferences: Flow<ExamPreferences> = appContext.settingsDataStore.data.map { prefs ->
        ExamPreferences(
            textScale = (prefs[Keys.TEXT_SCALE] ?: 1.0f).coerceIn(0.9f, 1.3f),
            showTimer = prefs[Keys.SHOW_TIMER] ?: true,
            darkTheme = prefs[Keys.DARK_THEME] ?: false,
            syncUrl = prefs[Keys.SYNC_URL].orEmpty().trim()
        )
    }

    val cachedStudentState: Flow<CachedStudentState> = appContext.settingsDataStore.data.map { prefs ->
        val selectedId = prefs[Keys.SELECTED_EXAM_ID]
            ?.takeIf { id -> ExamPacksCatalog.allPacks.any { it.id == id } }
            ?: ExamPacksCatalog.DEFAULT_EXAM_ID
        val legacyProgress = parseSingleProgressJson(prefs[Keys.PROGRESS_JSON], ExamPacksCatalog.getPack(ExamPacksCatalog.DEFAULT_EXAM_ID))
        val identityObj = prefs[Keys.IDENTITY_JSON]?.let { runCatching { JSONObject(it) }.getOrNull() }
        val name = identityObj?.optString("studentName").orEmpty().ifBlank { legacyProgress?.studentName.orEmpty() }
        val number = identityObj?.optString("studentNumber").orEmpty().ifBlank { legacyProgress?.studentNumber.orEmpty() }
        val mapRaw = prefs[Keys.PROGRESS_MAP_JSON]
        val mapObj = mapRaw?.let { runCatching { JSONObject(it) }.getOrNull() }

        val byExam = buildMap {
            ExamPacksCatalog.allPacks.forEach { pack ->
                val rawPackObj = mapObj?.optJSONObject(pack.id)
                val parsed = when {
                    rawPackObj != null -> parseSingleProgressObj(rawPackObj, pack)
                    pack.id == ExamPacksCatalog.DEFAULT_EXAM_ID && legacyProgress != null -> legacyProgress
                    else -> null
                }
                if (parsed != null) {
                    put(
                        pack.id,
                        parsed.copy(
                            studentName = parsed.studentName.ifBlank { name },
                            studentNumber = parsed.studentNumber.ifBlank { number }
                        )
                    )
                }
            }
        }
        CachedStudentState(
            selectedExamId = selectedId,
            studentName = name,
            studentNumber = number,
            progressByExam = byExam
        )
    }

    val cachedAttempts: Flow<List<ExamAttempt>> = appContext.settingsDataStore.data.map { prefs ->
        parseAttemptsJson(prefs[Keys.ATTEMPTS_JSON])
    }

    suspend fun setTextScale(scale: Float) {
        appContext.settingsDataStore.edit { prefs ->
            prefs[Keys.TEXT_SCALE] = scale.coerceIn(0.9f, 1.3f)
        }
    }

    suspend fun setShowTimer(enabled: Boolean) {
        appContext.settingsDataStore.edit { prefs ->
            prefs[Keys.SHOW_TIMER] = enabled
        }
    }

    suspend fun setDarkTheme(enabled: Boolean) {
        appContext.settingsDataStore.edit { prefs ->
            prefs[Keys.DARK_THEME] = enabled
        }
    }

    suspend fun setSyncUrl(url: String) {
        appContext.settingsDataStore.edit { prefs ->
            prefs[Keys.SYNC_URL] = url.trim().take(400)
        }
    }

    suspend fun setSelectedExamId(examId: String) {
        val pack = ExamPacksCatalog.getPack(examId)
        appContext.settingsDataStore.edit { prefs ->
            prefs[Keys.SELECTED_EXAM_ID] = pack.id
        }
    }

    suspend fun saveProgress(
        examId: String,
        studentName: String,
        studentNumber: String,
        answers: List<String>,
        essayAnswers: List<String>,
        flaggedQuestions: Set<Int>,
        currentQuestion: Int,
        remainingSeconds: Long,
        status: String
    ) {
        val pack = ExamPacksCatalog.getPack(examId)
        val sanitizedAnswers = List(pack.mcqCount) { idx ->
            OptionKey.fromCode(answers.getOrNull(idx))?.code ?: ""
        }
        val sanitizedEssay = List(pack.essayCount) { idx ->
            essayAnswers.getOrNull(idx).orEmpty().take(2000)
        }
        val cleanName = studentName.trim().take(80)
        val cleanNumber = studentNumber.trim().take(30)

        val obj = JSONObject().apply {
            put("examId", pack.id)
            put("studentName", cleanName)
            put("studentNumber", cleanNumber)
            put("answers", JSONArray(sanitizedAnswers))
            put("essayAnswers", JSONArray(sanitizedEssay))
            put(
                "flaggedQuestions",
                JSONArray(flaggedQuestions.filter { it in 1..pack.totalQuestions }.sorted())
            )
            put("currentQuestion", currentQuestion.coerceIn(1, pack.totalQuestions))
            put("remainingSeconds", remainingSeconds.coerceAtMost(pack.durationSeconds))
            put(
                "status",
                if (status == ExamProgress.STATUS_COMPLETED) {
                    ExamProgress.STATUS_COMPLETED
                } else {
                    ExamProgress.STATUS_IN_PROGRESS
                }
            )
        }
        appContext.settingsDataStore.edit { prefs ->
            val mapObj = prefs[Keys.PROGRESS_MAP_JSON]
                ?.let { runCatching { JSONObject(it) }.getOrNull() }
                ?: JSONObject()
            mapObj.put(pack.id, obj)
            prefs[Keys.PROGRESS_MAP_JSON] = mapObj.toString()
            prefs[Keys.SELECTED_EXAM_ID] = pack.id
            prefs[Keys.IDENTITY_JSON] = JSONObject().apply {
                put("studentName", cleanName)
                put("studentNumber", cleanNumber)
            }.toString()
        }
    }

    suspend fun saveAttempt(attempt: ExamAttempt) {
        appContext.settingsDataStore.edit { prefs ->
            val current = parseAttemptsJson(prefs[Keys.ATTEMPTS_JSON]).toMutableList()
            current.removeAll { it.id == attempt.id }
            current.add(0, attempt)
            prefs[Keys.ATTEMPTS_JSON] = encodeAttemptsJson(current)
        }
    }

    suspend fun deleteAttempt(attemptId: String) {
        appContext.settingsDataStore.edit { prefs ->
            val current = parseAttemptsJson(prefs[Keys.ATTEMPTS_JSON])
                .filterNot { it.id == attemptId }
            prefs[Keys.ATTEMPTS_JSON] = encodeAttemptsJson(current)
        }
    }

    private fun parseSingleProgressJson(raw: String?, pack: ExamPack): ExamProgress? {
        if (raw.isNullOrBlank()) return null
        return runCatching { parseSingleProgressObj(JSONObject(raw), pack) }.getOrNull()
    }

    private fun parseSingleProgressObj(obj: JSONObject, pack: ExamPack): ExamProgress {
        val ansArr = obj.optJSONArray("answers")
        val answers = List(pack.mcqCount) { idx ->
            OptionKey.fromCode(ansArr?.optString(idx))?.code ?: ""
        }
        val essayArr = obj.optJSONArray("essayAnswers")
        val essayAnswers = List(pack.essayCount) { idx ->
            essayArr?.optString(idx).orEmpty().take(2000)
        }
        val flagArr = obj.optJSONArray("flaggedQuestions")
        val flagged = buildList {
            if (flagArr != null) {
                for (i in 0 until flagArr.length()) {
                    val n = flagArr.optInt(i, -1)
                    if (n in 1..pack.totalQuestions) add(n.toLong())
                }
            }
        }
        return ExamProgress(
            id = pack.id,
            examId = pack.id,
            studentName = obj.optString("studentName", ""),
            studentNumber = obj.optString("studentNumber", ""),
            answers = answers,
            essayAnswers = essayAnswers,
            flaggedQuestions = flagged,
            currentQuestion = obj.optLong("currentQuestion", 1L)
                .coerceIn(1L, pack.totalQuestions.toLong()),
            remainingSeconds = obj.optLong("remainingSeconds", pack.durationSeconds)
                .coerceAtMost(pack.durationSeconds),
            status = obj.optString("status", ExamProgress.STATUS_IN_PROGRESS)
        )
    }

    private fun parseAttemptsJson(raw: String?): List<ExamAttempt> {
        if (raw.isNullOrBlank()) return emptyList()
        return runCatching {
            val arr = JSONArray(raw)
            buildList {
                for (i in 0 until arr.length()) {
                    val obj = arr.optJSONObject(i) ?: continue
                    val pack = ExamPacksCatalog.getPack(obj.optString("examId"))
                    val ansArr = obj.optJSONArray("answers")
                    val answers = List(pack.mcqCount) { idx ->
                        OptionKey.fromCode(ansArr?.optString(idx))?.code ?: ""
                    }
                    val essayArr = obj.optJSONArray("essayAnswers")
                    val essayAnswers = List(pack.essayCount) { idx ->
                        essayArr?.optString(idx).orEmpty().take(2000)
                    }
                    val answeredMcq = answers.count { OptionKey.fromCode(it) != null }
                    val correctCount = obj.optLong("correctCount", 0L)
                    val wrongCount = obj.optInt(
                        "wrongCount",
                        (pack.mcqCount - correctCount.toInt() - (pack.mcqCount - answeredMcq)).coerceAtLeast(0)
                    )
                    val unansweredCount = obj.optInt("unansweredCount", (pack.mcqCount - answeredMcq).coerceAtLeast(0))
                    val completedMs = obj.optLong("completedAtMs", System.currentTimeMillis())
                    add(
                        ExamAttempt(
                            id = obj.optString("id", "att_$i"),
                            examId = pack.id,
                            examTitle = obj.optString("examTitle", pack.shortLabel).ifBlank { pack.shortLabel },
                            mcqCount = pack.mcqCount,
                            essayCount = pack.essayCount,
                            maxPgScore = pack.maxPgScore,
                            studentName = obj.optString("studentName", "Siswa"),
                            studentNumber = obj.optString("studentNumber", ""),
                            answers = answers,
                            essayAnswers = essayAnswers,
                            essayAnsweredCount = essayAnswers.count { it.isNotBlank() },
                            correctCount = correctCount,
                            wrongCount = wrongCount,
                            unansweredCount = unansweredCount,
                            score = obj.optLong("score", 0L),
                            durationSeconds = obj.optLong("durationSeconds", 0L),
                            completedAt = Timestamp(completedMs / 1000L, ((completedMs % 1000L) * 1_000_000L).toInt())
                        )
                    )
                }
            }
        }.getOrDefault(emptyList())
    }

    private fun encodeAttemptsJson(list: List<ExamAttempt>): String {
        val arr = JSONArray()
        list.forEach { att ->
            val obj = JSONObject().apply {
                put("id", att.id)
                put("examId", att.examId)
                put("examTitle", att.examTitle)
                put("mcqCount", att.mcqCount)
                put("essayCount", att.essayCount)
                put("maxPgScore", att.maxPgScore)
                put("studentName", att.studentName)
                put("studentNumber", att.studentNumber)
                put("answers", JSONArray(att.answers))
                put("essayAnswers", JSONArray(att.essayAnswers))
                put("essayAnsweredCount", att.essayAnsweredCount)
                put("correctCount", att.correctCount)
                put("wrongCount", att.wrongCount)
                put("unansweredCount", att.unansweredCount)
                put("score", att.score)
                put("durationSeconds", att.durationSeconds)
                put("completedAtMs", att.completedAt?.toDate()?.time ?: System.currentTimeMillis())
            }
            arr.put(obj)
        }
        return arr.toString()
    }
}
