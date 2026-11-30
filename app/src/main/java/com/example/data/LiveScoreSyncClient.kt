package com.example.data

import com.example.model.ExamAttempt
import com.example.model.OptionKey
import com.google.firebase.Timestamp
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLEncoder

data class LiveSubmissionItem(
    val id: String,
    val examId: String = ExamPacksCatalog.DEFAULT_EXAM_ID,
    val examTitle: String = "Kelas IX (50 PG)",
    val mcqCount: Int = 50,
    val essayCount: Int = 0,
    val maxPgScore: Int = 100,
    val studentName: String,
    val studentNumber: String,
    val answers: List<String> = List(50) { "" },
    val essayAnswers: List<String> = emptyList(),
    val essayAnsweredCount: Int = 0,
    val score: Int,
    val correctCount: Int,
    val wrongCount: Int,
    val unansweredCount: Int,
    val durationSeconds: Long,
    val completedAtMs: Long,
    val arrivalRank: Int = 1
)

object LiveScoreSyncClient {

    fun isFirebaseRtdbUrl(url: String): Boolean =
        url.contains("firebaseio.com", ignoreCase = true) ||
            url.contains("firebasedatabase.app", ignoreCase = true)

    private fun normalizeBase(url: String): String = url.trim().trimEnd('/')

    fun fromAttempt(attempt: ExamAttempt): LiveSubmissionItem {
        val pack = ExamPacksCatalog.getPack(attempt.examId)
        val normalizedAnswers = List(pack.mcqCount) { idx ->
            OptionKey.fromCode(attempt.answers.getOrNull(idx))?.code ?: ""
        }
        val normalizedEssay = List(pack.essayCount) { idx ->
            attempt.essayAnswers.getOrNull(idx).orEmpty().take(2000)
        }
        val answeredMcq = normalizedAnswers.count { it.isNotEmpty() }
        val unansweredCount = (pack.mcqCount - answeredMcq).coerceAtLeast(0)
        val correctCount = attempt.correctCount.toInt().coerceIn(0, pack.mcqCount)
        val wrongCount = (pack.mcqCount - correctCount - unansweredCount).coerceAtLeast(0)
        val completedMs = attempt.completedAt?.toDate()?.time ?: System.currentTimeMillis()
        return LiveSubmissionItem(
            id = attempt.id,
            examId = pack.id,
            examTitle = pack.shortLabel,
            mcqCount = pack.mcqCount,
            essayCount = pack.essayCount,
            maxPgScore = pack.maxPgScore,
            studentName = attempt.studentName.ifBlank { "Siswa" },
            studentNumber = attempt.studentNumber,
            answers = normalizedAnswers,
            essayAnswers = normalizedEssay,
            essayAnsweredCount = normalizedEssay.count { it.isNotBlank() },
            score = attempt.score.toInt(),
            correctCount = correctCount,
            wrongCount = wrongCount,
            unansweredCount = unansweredCount,
            durationSeconds = attempt.durationSeconds,
            completedAtMs = completedMs
        )
    }

    suspend fun pushSubmission(syncUrl: String, attempt: ExamAttempt): Boolean =
        withContext(Dispatchers.IO) {
            val base = normalizeBase(syncUrl)
            if (base.isBlank()) return@withContext false

            val item = fromAttempt(attempt)
            val payload = JSONObject().apply {
                put("id", item.id)
                put("examId", item.examId)
                put("examTitle", item.examTitle)
                put("mcqCount", item.mcqCount)
                put("essayCount", item.essayCount)
                put("maxPgScore", item.maxPgScore)
                put("studentName", item.studentName)
                put("studentNumber", item.studentNumber)
                put("answers", JSONArray(item.answers))
                put("essayAnswers", JSONArray(item.essayAnswers))
                put("essayAnsweredCount", item.essayAnsweredCount)
                put("score", item.score)
                put("correctCount", item.correctCount)
                put("wrongCount", item.wrongCount)
                put("unansweredCount", item.unansweredCount)
                put("durationSeconds", item.durationSeconds)
                put("completedAtMs", item.completedAtMs)
            }.toString()

            runCatching {
                val targetUrl = if (isFirebaseRtdbUrl(base)) {
                    val encodedId = URLEncoder.encode(item.id, "UTF-8")
                    "$base/uas_ix_submissions/$encodedId.json"
                } else {
                    base
                }
                val conn = (URL(targetUrl).openConnection() as HttpURLConnection).apply {
                    requestMethod = if (isFirebaseRtdbUrl(base)) "PUT" else "POST"
                    connectTimeout = 8000
                    readTimeout = 8000
                    doOutput = true
                    setRequestProperty(
                        "Content-Type",
                        if (isFirebaseRtdbUrl(base)) "application/json" else "text/plain; charset=utf-8"
                    )
                }
                conn.outputStream.use { it.write(payload.toByteArray(Charsets.UTF_8)) }
                val code = conn.responseCode
                conn.disconnect()
                code in 200..299
            }.getOrDefault(false)
        }

    suspend fun fetchSubmissions(syncUrl: String): Result<List<LiveSubmissionItem>> =
        withContext(Dispatchers.IO) {
            val base = normalizeBase(syncUrl)
            if (base.isBlank()) return@withContext Result.success(emptyList())

            runCatching {
                val targetUrl = if (isFirebaseRtdbUrl(base)) {
                    "$base/uas_ix_submissions.json"
                } else {
                    base
                }
                val conn = (URL(targetUrl).openConnection() as HttpURLConnection).apply {
                    requestMethod = "GET"
                    connectTimeout = 8000
                    readTimeout = 8000
                    useCaches = false
                }
                val code = conn.responseCode
                if (code !in 200..299) {
                    conn.disconnect()
                    throw IllegalStateException("HTTP $code")
                }
                val body = conn.inputStream.bufferedReader().use { it.readText() }.trim()
                conn.disconnect()
                parsePayload(body)
            }
        }

    private fun parsePayload(raw: String): List<LiveSubmissionItem> {
        if (raw.isBlank() || raw == "null") return emptyList()
        val items = mutableListOf<LiveSubmissionItem>()

        if (raw.startsWith("[")) {
            val arr = JSONArray(raw)
            for (i in 0 until arr.length()) {
                arr.optJSONObject(i)?.let { parseObj(it, "remote_$i")?.let(items::add) }
            }
        } else if (raw.startsWith("{")) {
            val obj = JSONObject(raw)
            val arr = obj.optJSONArray("submissions")
            if (arr != null) {
                for (i in 0 until arr.length()) {
                    arr.optJSONObject(i)?.let { parseObj(it, "remote_$i")?.let(items::add) }
                }
            } else {
                val keys = obj.keys()
                while (keys.hasNext()) {
                    val key = keys.next()
                    obj.optJSONObject(key)?.let { parseObj(it, key)?.let(items::add) }
                }
            }
        }

        return items
    }

    private fun parseObj(obj: JSONObject, fallbackId: String): LiveSubmissionItem? {
        val name = obj.optString("studentName", "").trim()
        if (name.isBlank()) return null
        val pack = ExamPacksCatalog.getPack(obj.optString("examId"))
        val ansArr = obj.optJSONArray("answers")
        val answers = List(pack.mcqCount) { idx ->
            OptionKey.fromCode(ansArr?.optString(idx))?.code ?: ""
        }
        val essayArr = obj.optJSONArray("essayAnswers")
        val essayAnswers = List(pack.essayCount) { idx ->
            essayArr?.optString(idx).orEmpty().take(2000)
        }
        return LiveSubmissionItem(
            id = obj.optString("id", fallbackId).ifBlank { fallbackId },
            examId = pack.id,
            examTitle = obj.optString("examTitle", pack.shortLabel).ifBlank { pack.shortLabel },
            mcqCount = pack.mcqCount,
            essayCount = pack.essayCount,
            maxPgScore = pack.maxPgScore,
            studentName = name.take(80),
            studentNumber = obj.optString("studentNumber", "").take(30),
            answers = answers,
            essayAnswers = essayAnswers,
            essayAnsweredCount = essayAnswers.count { it.isNotBlank() },
            score = obj.optInt("score", 0),
            correctCount = obj.optInt("correctCount", 0),
            wrongCount = obj.optInt("wrongCount", 0),
            unansweredCount = obj.optInt("unansweredCount", 0),
            durationSeconds = obj.optLong("durationSeconds", 0L),
            completedAtMs = obj.optLong("completedAtMs", Timestamp.now().toDate().time)
        )
    }
}
