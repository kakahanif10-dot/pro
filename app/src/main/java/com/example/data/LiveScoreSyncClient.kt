package com.example.data

import com.example.model.ExamAttempt
import com.example.model.ExamProgress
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
    val studentName: String,
    val studentNumber: String,
    val answers: List<String> = List(ExamProgress.TOTAL_QUESTIONS) { "" },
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
        val answeredCount = attempt.answers.count { OptionKey.fromCode(it) != null }
        val unansweredCount = (ExamProgress.TOTAL_QUESTIONS - answeredCount).coerceAtLeast(0)
        val correctCount = attempt.correctCount.toInt().coerceIn(0, ExamProgress.TOTAL_QUESTIONS)
        val wrongCount = (ExamProgress.TOTAL_QUESTIONS - correctCount - unansweredCount).coerceAtLeast(0)
        val completedMs = attempt.completedAt?.toDate()?.time ?: System.currentTimeMillis()
        val normalizedAnswers = List(ExamProgress.TOTAL_QUESTIONS) { idx ->
            OptionKey.fromCode(attempt.answers.getOrNull(idx))?.code ?: ""
        }
        return LiveSubmissionItem(
            id = attempt.id,
            studentName = attempt.studentName.ifBlank { "Siswa Kelas IX" },
            studentNumber = attempt.studentNumber,
            answers = normalizedAnswers,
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
                put("studentName", item.studentName)
                put("studentNumber", item.studentNumber)
                put("answers", JSONArray(item.answers))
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
        val ansArr = obj.optJSONArray("answers")
        val answers = List(ExamProgress.TOTAL_QUESTIONS) { idx ->
            OptionKey.fromCode(ansArr?.optString(idx))?.code ?: ""
        }
        return LiveSubmissionItem(
            id = obj.optString("id", fallbackId).ifBlank { fallbackId },
            studentName = name.take(80),
            studentNumber = obj.optString("studentNumber", "").take(30),
            answers = answers,
            score = obj.optInt("score", 0),
            correctCount = obj.optInt("correctCount", 0),
            wrongCount = obj.optInt("wrongCount", 0),
            unansweredCount = obj.optInt("unansweredCount", 0),
            durationSeconds = obj.optLong("durationSeconds", 0L),
            completedAtMs = obj.optLong("completedAtMs", Timestamp.now().toDate().time)
        )
    }
}
