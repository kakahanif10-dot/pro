package com.example.data

import android.content.Context
import android.graphics.Color
import android.graphics.Paint
import android.graphics.Typeface
import android.graphics.pdf.PdfDocument
import android.net.Uri
import android.text.Layout
import android.text.StaticLayout
import android.text.TextPaint
import com.example.model.ExamAttempt
import com.example.model.ExamPack
import com.example.model.OptionKey
import com.example.model.QuestionType
import java.text.SimpleDateFormat
import java.util.Locale

object ResultPdfExporter {

    private const val PAGE_W = 595
    private const val PAGE_H = 842
    private const val MARGIN_X = 44f
    private const val CONTENT_W = 507
    private const val TOP_Y = 48f
    private const val BOTTOM_LIMIT = 788f

    fun buildPdfFilename(attempt: ExamAttempt, pack: ExamPack): String {
        fun clean(raw: String) = raw.trim()
            .replace(Regex("[^a-zA-Z0-9_-]+"), "_")
            .trim('_')
            .take(28)
        val name = clean(attempt.studentName).ifBlank { "Siswa" }
        val absen = clean(attempt.studentNumber)
        val paket = clean(pack.shortLabel).ifBlank { "UAS" }
        return "Hasil_UAS_${name}${if (absen.isNotBlank()) "_$absen" else ""}_$paket.pdf"
    }

    fun buildWhatsappAttendanceText(attempt: ExamAttempt, pack: ExamPack): String {
        val lines = mutableListOf(
            "Assalamu'alaikum Pak/Bu Guru, saya sudah selesai mengerjakan UAS Bahasa Inggris.",
            "Nama: ${attempt.studentName.ifBlank { "-" }}",
            "No. Absen / Kelas: ${attempt.studentNumber.ifBlank { "-" }}",
            "Paket Soal: ${pack.shortLabel}",
            "Skor PG: ${attempt.score}/${pack.maxPgScore} (${attempt.correctCount} benar dari ${pack.mcqCount})"
        )
        if (pack.essayCount > 0) {
            lines.add("Uraian: ${attempt.essayAnsweredCount}/${pack.essayCount} soal (PDF Benar/Salah PG & Uraian terlampir)")
        } else {
            lines.add("Bukti PDF Benar/Salah PG terlampir.")
        }
        return lines.joinToString("\n")
    }

    fun writePdfToUri(
        context: Context,
        uri: Uri,
        attempt: ExamAttempt,
        pack: ExamPack
    ): Result<Unit> = runCatching {
        val doc = PdfDocument()
        try {
            renderAttemptPdf(doc, attempt, pack)
            val out = context.contentResolver.openOutputStream(uri)
                ?: throw IllegalStateException("Tidak dapat membuka file output")
            out.use { doc.writeTo(it) }
        } finally {
            doc.close()
        }
    }

    private fun renderAttemptPdf(doc: PdfDocument, attempt: ExamAttempt, pack: ExamPack) {
        val hasEssay = pack.essayCount > 0
        val dt = attempt.completedAt?.toDate()?.let {
            SimpleDateFormat("dd MMM yyyy, HH:mm", Locale("id", "ID")).format(it)
        } ?: SimpleDateFormat("dd MMM yyyy, HH:mm", Locale("id", "ID")).format(java.util.Date())

        val titlePaint = TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
            textSize = 12.2f
            typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
            color = Color.rgb(23, 56, 140)
        }
        val subtitlePaint = TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
            textSize = 9.8f
            color = Color.rgb(86, 102, 125)
        }
        val boldPaint = TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
            textSize = 10f
            typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
            color = Color.rgb(24, 34, 52)
        }
        val bodyPaint = TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
            textSize = 9.8f
            color = Color.rgb(28, 38, 56)
        }
        val mutedPaint = TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
            textSize = 9.2f
            color = Color.rgb(98, 108, 126)
        }
        val bluePaint = TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
            textSize = 10.2f
            typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
            color = Color.rgb(25, 87, 199)
        }
        val indigoPaint = TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
            textSize = 10f
            typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
            color = Color.rgb(79, 70, 184)
        }
        val greenPaint = TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
            textSize = 9f
            typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
            color = Color.rgb(8, 132, 79)
        }
        val redPaint = TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
            textSize = 9f
            typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
            color = Color.rgb(204, 31, 56)
        }
        val amberPaint = TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
            textSize = 9f
            typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
            color = Color.rgb(153, 97, 10)
        }
        val rulePaint = Paint().apply {
            color = Color.rgb(212, 222, 236)
            strokeWidth = 0.8f
        }
        val tableBgPaint = Paint().apply {
            color = Color.rgb(240, 245, 252)
            style = Paint.Style.FILL
        }
        val stripePaint = Paint().apply {
            color = Color.rgb(250, 252, 255)
            style = Paint.Style.FILL
        }

        var pageNum = 1
        var currentPage = doc.startPage(PdfDocument.PageInfo.Builder(PAGE_W, PAGE_H, pageNum).create())
        var canvas = currentPage.canvas
        var y = TOP_Y

        fun drawFooter() {
            val footer = "UAS Bahasa Inggris - ${attempt.studentName.ifBlank { "Siswa" }} (${attempt.studentNumber.ifBlank { "-" }}) | ${pack.shortLabel} | Halaman $pageNum"
            canvas.drawText(footer, MARGIN_X, 816f, mutedPaint)
        }

        fun nextPage() {
            drawFooter()
            doc.finishPage(currentPage)
            pageNum++
            currentPage = doc.startPage(PdfDocument.PageInfo.Builder(PAGE_W, PAGE_H, pageNum).create())
            canvas = currentPage.canvas
            y = TOP_Y
        }

        fun ensureSpace(needed: Float) {
            if (y + needed > BOTTOM_LIMIT) nextPage()
        }

        fun drawParagraph(text: String, paint: TextPaint, xOffset: Float = 0f, extraGap: Float = 3f) {
            val width = (CONTENT_W - xOffset.toInt()).coerceAtLeast(100)
            val layout = StaticLayout.Builder.obtain(text, 0, text.length, paint, width)
                .setAlignment(Layout.Alignment.ALIGN_NORMAL)
                .setLineSpacing(2f, 1.0f)
                .build()
            ensureSpace(layout.height + extraGap)
            canvas.save()
            canvas.translate(MARGIN_X + xOffset, y)
            layout.draw(canvas)
            canvas.restore()
            y += layout.height + extraGap
        }

        fun drawRule() {
            ensureSpace(10f)
            canvas.drawLine(MARGIN_X, y + 3f, PAGE_W - MARGIN_X, y + 3f, rulePaint)
            y += 9f
        }

        var correctCount = 0
        var wrongCount = 0
        var unansweredCount = 0
        val mcqRows = (0 until pack.mcqCount).map { idx ->
            val q = pack.questions[idx]
            val chosen = OptionKey.fromCode(attempt.answers.getOrNull(idx))
            val status = when {
                chosen == null -> {
                    unansweredCount++
                    "KOSONG"
                }
                chosen == q.correctAnswer -> {
                    correctCount++
                    "BENAR"
                }
                else -> {
                    wrongCount++
                    "SALAH"
                }
            }
            Triple(q.number, chosen?.label ?: "-", status)
        }

        drawParagraph(
            if (hasEssay) {
                "BUKTI HASIL PG (BENAR/SALAH) & JAWABAN URAIAN - UAS BAHASA INGGRIS"
            } else {
                "BUKTI HASIL PG (BENAR/SALAH) - UAS BAHASA INGGRIS"
            },
            titlePaint
        )
        drawParagraph("SMPIT Bina Salam | ${pack.title} (${pack.badge})", subtitlePaint, extraGap = 4f)
        drawRule()

        drawParagraph("Nama Siswa        : ${attempt.studentName.ifBlank { "-" }}", boldPaint)
        drawParagraph("No. Absen / Kelas : ${attempt.studentNumber.ifBlank { "-" }}", bodyPaint)
        drawParagraph(
            "Paket Soal        : ${pack.title} (${pack.mcqCount} PG${if (hasEssay) " + ${pack.essayCount} Uraian" else ""})",
            bodyPaint
        )
        drawParagraph(
            "Waktu Selesai     : $dt   |   Durasi: ${formatDurationPdf(attempt.durationSeconds)}",
            bodyPaint
        )
        drawParagraph(
            "Nilai PG Otomatis : ${attempt.score} / ${pack.maxPgScore}   (Benar: $correctCount  |  Salah: $wrongCount  |  Kosong: $unansweredCount)",
            bluePaint
        )
        if (hasEssay) {
            drawParagraph(
                "Nilai Uraian      : Dipisah - Dinilai Guru Sendiri (Maks ${pack.maxEssayScore} Poin)   Nilai Guru: _____ / ${pack.maxEssayScore}",
                indigoPaint
            )
        }
        drawRule()

        drawParagraph("BAGIAN A: RINCIAN BENAR / SALAH PILIHAN GANDA (NO. 1 - ${pack.mcqCount})", titlePaint, extraGap = 5f)

        val half = (mcqRows.size + 1) / 2
        val col1X = MARGIN_X
        val col2X = 310f

        ensureSpace(20f)
        canvas.drawRect(MARGIN_X, y, PAGE_W - MARGIN_X, y + 16f, tableBgPaint)
        canvas.drawText("No.", col1X + 4f, y + 11.5f, boldPaint)
        canvas.drawText("Jawab", col1X + 38f, y + 11.5f, boldPaint)
        canvas.drawText("Status", col1X + 94f, y + 11.5f, boldPaint)
        canvas.drawText("No.", col2X + 4f, y + 11.5f, boldPaint)
        canvas.drawText("Jawab", col2X + 38f, y + 11.5f, boldPaint)
        canvas.drawText("Status", col2X + 94f, y + 11.5f, boldPaint)
        y += 18f

        fun paintFor(status: String) = when (status) {
            "BENAR" -> greenPaint
            "SALAH" -> redPaint
            else -> amberPaint
        }

        for (r in 0 until half) {
            ensureSpace(14.5f)
            if (r % 2 == 1) {
                canvas.drawRect(MARGIN_X, y, PAGE_W - MARGIN_X, y + 13.5f, stripePaint)
            }
            mcqRows.getOrNull(r)?.let { (num, ans, st) ->
                canvas.drawText(num.toString().padStart(2, '0'), col1X + 4f, y + 10.5f, boldPaint)
                canvas.drawText(ans, col1X + 46f, y + 10.5f, bodyPaint)
                canvas.drawText(st, col1X + 94f, y + 10.5f, paintFor(st))
            }
            mcqRows.getOrNull(r + half)?.let { (num, ans, st) ->
                canvas.drawText(num.toString().padStart(2, '0'), col2X + 4f, y + 10.5f, boldPaint)
                canvas.drawText(ans, col2X + 46f, y + 10.5f, bodyPaint)
                canvas.drawText(st, col2X + 94f, y + 10.5f, paintFor(st))
            }
            y += 14f
        }

        drawRule()

        if (hasEssay) {
            drawParagraph("BAGIAN B: JAWABAN URAIAN (NO. ${pack.mcqCount + 1} - ${pack.totalQuestions}) - DINILAI GURU", indigoPaint)
            drawParagraph("Catatan: Nilai uraian terpisah dari skor PG agar guru menilai jawaban di bawah secara langsung.", mutedPaint, extraGap = 5f)
            pack.questions.filter { it.type == QuestionType.ESSAY }.forEach { q ->
                val idx = q.number - pack.mcqCount - 1
                val ansText = attempt.essayAnswers.getOrNull(idx).orEmpty().trim()
                ensureSpace(46f)
                drawParagraph("Soal Uraian #${q.number} (${q.chapter.ifBlank { "Bagian B" }})", boldPaint)
                drawParagraph(q.prompt, mutedPaint)
                drawParagraph("Jawaban Siswa:", boldPaint)
                drawParagraph(
                    ansText.ifBlank { "(Tidak dijawab / Kosong)" },
                    if (ansText.isNotBlank()) bodyPaint else mutedPaint,
                    xOffset = 10f
                )
                drawParagraph("Penilaian Guru No. ${q.number}: ______ / 12 poin", mutedPaint)
                drawRule()
            }
        }

        ensureSpace(46f)
        drawParagraph("Arahan Upload ke Grup WA Guru & Absen:", greenPaint)
        drawParagraph("1. Upload file PDF hasil ini ke Grup WA Guru sesuai kelas masing-masing.", mutedPaint)
        drawParagraph("2. Setelah upload, segera isi absen kehadiran di Grup WA agar nilai segera direkap oleh guru.", mutedPaint)

        drawFooter()
        doc.finishPage(currentPage)
    }

    private fun formatDurationPdf(sec: Long): String {
        val safe = sec.coerceAtLeast(0L)
        val m = safe / 60L
        val s = safe % 60L
        return when {
            m > 0 && s > 0 -> "$m menit $s detik"
            m > 0 -> "$m menit"
            else -> "$s detik"
        }
    }
}
