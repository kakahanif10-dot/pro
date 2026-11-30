package com.example.model

import androidx.annotation.Keep
import com.google.firebase.Timestamp
import com.google.firebase.firestore.DocumentId
import com.google.firebase.firestore.IgnoreExtraProperties
import com.google.firebase.firestore.ServerTimestamp

enum class OptionKey(val code: String, val label: String) {
    A("a", "A"),
    B("b", "B"),
    C("c", "C"),
    D("d", "D");

    companion object {
        fun fromCode(raw: String?): OptionKey? =
            entries.firstOrNull { it.code.equals(raw?.trim(), ignoreCase = true) }
    }
}

enum class QuestionType {
    MCQ,
    ESSAY
}

data class QuestionPassage(
    val id: String,
    val title: String,
    val instruction: String,
    val header: String? = null,
    val body: String
)

data class ExamQuestion(
    val number: Int,
    val prompt: String,
    val options: Map<OptionKey, String> = emptyMap(),
    val correctAnswer: OptionKey = OptionKey.A,
    val explanation: String = "",
    val passageId: String? = null,
    val type: QuestionType = QuestionType.MCQ,
    val chapter: String = "",
    val rubric: String = ""
)

data class ExamPack(
    val id: String,
    val order: Int,
    val shortLabel: String,
    val badge: String,
    val title: String,
    val subtitle: String,
    val gradeTag: String,
    val durationSeconds: Long = 5400L,
    val mcqCount: Int,
    val essayCount: Int,
    val totalQuestions: Int,
    val pointsPerMcq: Int = 2,
    val maxPgScore: Int,
    val maxEssayScore: Int = 0,
    val generalInstructions: List<String>,
    val passages: Map<String, QuestionPassage>,
    val questions: List<ExamQuestion>
)

@Keep
@IgnoreExtraProperties
data class ExamProgress(
    @DocumentId val id: String = "",
    val userId: String = "",
    val examId: String = EXAM_ID_DEFAULT,
    val studentName: String = "",
    val studentNumber: String = "",
    val answers: List<String> = List(TOTAL_QUESTIONS) { "" },
    val essayAnswers: List<String> = emptyList(),
    val flaggedQuestions: List<Long> = emptyList(),
    val currentQuestion: Long = 1L,
    val remainingSeconds: Long = TOTAL_EXAM_SECONDS,
    val status: String = STATUS_IN_PROGRESS,
    @ServerTimestamp val createdAt: Timestamp? = null,
    @ServerTimestamp val updatedAt: Timestamp? = null
) {
    companion object {
        const val EXAM_ID_DEFAULT = "ix_50pg"
        const val TOTAL_QUESTIONS = 50
        const val TOTAL_EXAM_SECONDS = 5400L // 90 menit
        const val STATUS_IN_PROGRESS = "in_progress"
        const val STATUS_COMPLETED = "completed"
    }
}

@Keep
@IgnoreExtraProperties
data class ExamAttempt(
    @DocumentId val id: String = "",
    val userId: String = "",
    val examId: String = ExamProgress.EXAM_ID_DEFAULT,
    val examTitle: String = "",
    val mcqCount: Int = 50,
    val essayCount: Int = 0,
    val maxPgScore: Int = 100,
    val studentName: String = "",
    val studentNumber: String = "",
    val answers: List<String> = List(ExamProgress.TOTAL_QUESTIONS) { "" },
    val essayAnswers: List<String> = emptyList(),
    val essayAnsweredCount: Int = 0,
    val correctCount: Long = 0L,
    val wrongCount: Int = 0,
    val unansweredCount: Int = 0,
    val score: Long = 0L,
    val durationSeconds: Long = 0L,
    @ServerTimestamp val completedAt: Timestamp? = null,
    @ServerTimestamp val createdAt: Timestamp? = null
)

data class SyncMetadata(
    val hasPendingWrites: Boolean = false,
    val fromCache: Boolean = false
)

enum class CloudSyncState {
    OFFLINE_SAVED,
    SYNCING,
    SYNCED_CLOUD
}

sealed interface UiState<out T> {
    data object Loading : UiState<Nothing>
    data class Success<T>(val data: T) : UiState<T>
    data class Error(val message: String) : UiState<Nothing>
}
