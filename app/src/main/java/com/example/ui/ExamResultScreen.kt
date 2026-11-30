package com.example.ui

import androidx.activity.compose.BackHandler
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.rounded.CheckCircle
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.ContentCopy
import androidx.compose.material.icons.rounded.EmojiEvents
import androidx.compose.material.icons.rounded.Fullscreen
import androidx.compose.material.icons.rounded.Home
import androidx.compose.material.icons.rounded.PictureAsPdf
import androidx.compose.material.icons.rounded.Refresh
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilledTonalButton
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import com.example.data.ExamPacksCatalog
import com.example.data.ResultPdfExporter
import com.example.model.CloudSyncState
import com.example.model.ExamAttempt
import com.example.model.ExamPack
import com.example.model.OptionKey
import com.example.model.QuestionType
import com.example.ui.theme.AmberContainer
import com.example.ui.theme.CoralContainer
import com.example.ui.theme.EmeraldCorrect
import com.example.ui.theme.EmeraldCorrectContainer
import com.example.ui.theme.IndigoContainer
import com.example.ui.theme.IndigoSecondary
import com.example.ui.theme.OnAmberContainer
import com.example.ui.theme.OnCoralContainer
import com.example.ui.theme.OnEmeraldCorrectContainer
import com.example.ui.theme.OnIndigoContainer
import com.example.ui.theme.OnSkyContainer
import com.example.ui.theme.SkyContainer
import com.example.ui.theme.SkyPrimary
import java.text.SimpleDateFormat
import java.util.Locale

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ExamResultScreen(
    attempt: ExamAttempt,
    syncState: CloudSyncState,
    onRetakeExam: () -> Unit,
    onBackToCover: () -> Unit,
    onShowMessage: (String) -> Unit
) {
    BackHandler { onBackToCover() }

    val context = LocalContext.current
    @Suppress("DEPRECATION")
    val clipboardManager = LocalClipboardManager.current

    val pack = remember(attempt.examId) { ExamPacksCatalog.getPack(attempt.examId) }
    val hasEssay = pack.essayCount > 0
    val essayQuestions = remember(pack.id) {
        pack.questions.filter { it.type == QuestionType.ESSAY }
    }

    var showAllDetail by remember(attempt.id) { mutableStateOf(false) }
    var pdfDownloaded by remember(attempt.id) { mutableStateOf(false) }
    var showEssayFullscreen by remember(attempt.id) { mutableStateOf(false) }

    val createPdfLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.CreateDocument("application/pdf")
    ) { uri ->
        if (uri != null) {
            ResultPdfExporter.writePdfToUri(context, uri, attempt, pack)
                .onSuccess {
                    pdfDownloaded = true
                    onShowMessage("PDF hasil (${pack.shortLabel}) berhasil disimpan! Silakan upload ke Grup WA Guru dan isi absen.")
                }
                .onFailure {
                    onShowMessage("Gagal menyimpan PDF. Coba ulangi beberapa saat lagi.")
                }
        }
    }

    val correctCount = attempt.correctCount.toInt().coerceIn(0, pack.mcqCount)
    val unansweredCount = (0 until pack.mcqCount).count { idx ->
        OptionKey.fromCode(attempt.answers.getOrNull(idx)) == null
    }
    val wrongCount = (pack.mcqCount - correctCount - unansweredCount).coerceAtLeast(0)

    val pgPercent = if (pack.maxPgScore > 0) (attempt.score.toFloat() / pack.maxPgScore) * 100f else 0f
    val predicateLabel = when {
        pgPercent >= 90f -> "Luar Biasa! (Predikat A)"
        pgPercent >= 75f -> "Bagus Sekali! (Predikat B)"
        pgPercent >= 60f -> "Cukup Baik (Predikat C)"
        else -> "Tetap Semangat Latihan!"
    }

    val dateFormatter = remember { SimpleDateFormat("dd MMM yyyy, HH:mm", Locale("id", "ID")) }
    val completedDateText = attempt.completedAt?.toDate()?.let { dateFormatter.format(it) } ?: "Baru saja"

    Scaffold(
        topBar = {
            TopAppBar(
                navigationIcon = {
                    IconButton(onClick = onBackToCover) {
                        Icon(
                            imageVector = Icons.AutoMirrored.Rounded.ArrowBack,
                            contentDescription = "Kembali ke Beranda"
                        )
                    }
                },
                title = {
                    Text(
                        text = "Hasil Ujian • ${pack.shortLabel}",
                        style = MaterialTheme.typography.titleLarge,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                },
                actions = {
                    SyncStatusBadge(
                        syncState = syncState,
                        modifier = Modifier.padding(end = 12.dp)
                    )
                },
                colors = TopAppBarDefaults.topAppBarColors(
                    containerColor = MaterialTheme.colorScheme.surface
                )
            )
        },
        containerColor = MaterialTheme.colorScheme.background
    ) { innerPadding ->
        Box(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding)
        ) {
            LazyColumn(
                contentPadding = PaddingValues(horizontal = 16.dp, vertical = 14.dp),
                verticalArrangement = Arrangement.spacedBy(16.dp),
                modifier = Modifier
                    .fillMaxSize()
                    .widthIn(max = 640.dp)
                    .align(Alignment.TopCenter)
            ) {
                // PG-Only Score Hero Card
                item {
                    Card(
                        shape = MaterialTheme.shapes.extraLarge,
                        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                        elevation = CardDefaults.cardElevation(defaultElevation = 3.dp),
                        modifier = Modifier
                            .fillMaxWidth()
                            .testTag("score_summary_card")
                    ) {
                        Column(modifier = Modifier.fillMaxWidth()) {
                            RainbowAccentRibbon()
                            Column(
                                horizontalAlignment = Alignment.CenterHorizontally,
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(20.dp)
                            ) {
                                Text(
                                    text = "SKOR PILIHAN GANDA (OTOMATIS) • ${pack.badge.uppercase()}",
                                    style = MaterialTheme.typography.labelSmall,
                                    fontWeight = FontWeight.ExtraBold,
                                    color = MaterialTheme.colorScheme.secondary,
                                    textAlign = TextAlign.Center
                                )
                                Spacer(modifier = Modifier.height(8.dp))

                                Surface(
                                    shape = CircleShape,
                                    color = EmeraldCorrectContainer
                                ) {
                                    Row(
                                        verticalAlignment = Alignment.CenterVertically,
                                        modifier = Modifier.padding(horizontal = 14.dp, vertical = 6.dp)
                                    ) {
                                        Icon(
                                            imageVector = Icons.Rounded.EmojiEvents,
                                            contentDescription = null,
                                            tint = OnEmeraldCorrectContainer,
                                            modifier = Modifier.size(16.dp)
                                        )
                                        Spacer(modifier = Modifier.width(6.dp))
                                        Text(
                                            text = predicateLabel,
                                            style = MaterialTheme.typography.labelMedium,
                                            fontWeight = FontWeight.Bold,
                                            color = OnEmeraldCorrectContainer
                                        )
                                    }
                                }

                                Spacer(modifier = Modifier.height(14.dp))

                                Surface(
                                    shape = CircleShape,
                                    border = BorderStroke(4.dp, SkyPrimary),
                                    color = Color.Transparent,
                                    modifier = Modifier.size(132.dp)
                                ) {
                                    Box(
                                        contentAlignment = Alignment.Center,
                                        modifier = Modifier
                                            .fillMaxSize()
                                            .background(
                                                Brush.linearGradient(
                                                    colors = listOf(
                                                        SkyContainer.copy(alpha = 0.7f),
                                                        EmeraldCorrectContainer.copy(alpha = 0.7f)
                                                    )
                                                )
                                            )
                                    ) {
                                        Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                            Text(
                                                text = "${attempt.score}",
                                                style = MaterialTheme.typography.displayLarge.copy(fontSize = 46.sp),
                                                fontWeight = FontWeight.ExtraBold,
                                                color = SkyPrimary,
                                                modifier = Modifier.testTag("final_score_text")
                                            )
                                            Text(
                                                text = "dari ${pack.maxPgScore} (PG)",
                                                style = MaterialTheme.typography.labelMedium,
                                                fontWeight = FontWeight.Bold,
                                                color = MaterialTheme.colorScheme.onSurfaceVariant
                                            )
                                        }
                                    }
                                }

                                if (hasEssay) {
                                    Spacer(modifier = Modifier.height(10.dp))
                                    Surface(
                                        shape = CircleShape,
                                        color = IndigoContainer
                                    ) {
                                        Text(
                                            text = "Uraian (No. 21–25) dipisah — dinilai guru sendiri",
                                            style = MaterialTheme.typography.labelSmall,
                                            fontWeight = FontWeight.Bold,
                                            color = OnIndigoContainer,
                                            modifier = Modifier.padding(horizontal = 12.dp, vertical = 5.dp)
                                        )
                                    }
                                }

                                Spacer(modifier = Modifier.height(14.dp))

                                Surface(
                                    shape = MaterialTheme.shapes.medium,
                                    color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.55f),
                                    border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                                    modifier = Modifier.fillMaxWidth()
                                ) {
                                    Column(
                                        verticalArrangement = Arrangement.spacedBy(5.dp),
                                        modifier = Modifier.padding(horizontal = 14.dp, vertical = 10.dp)
                                    ) {
                                        IdentityResultRow(
                                            label = "Nama Siswa",
                                            value = attempt.studentName.ifBlank { "Siswa" }
                                        )
                                        IdentityResultRow(
                                            label = "No. Absen / Kelas",
                                            value = attempt.studentNumber.ifBlank { "—" }
                                        )
                                        IdentityResultRow(
                                            label = "Paket Soal",
                                            value = pack.shortLabel
                                        )
                                        IdentityResultRow(
                                            label = "Waktu Selesai",
                                            value = completedDateText
                                        )
                                    }
                                }

                                Spacer(modifier = Modifier.height(14.dp))

                                Row(
                                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                                    modifier = Modifier.fillMaxWidth()
                                ) {
                                    PastelStatBox(
                                        label = "Benar PG",
                                        value = "$correctCount",
                                        containerColor = EmeraldCorrectContainer,
                                        contentColor = OnEmeraldCorrectContainer,
                                        modifier = Modifier.weight(1f)
                                    )
                                    PastelStatBox(
                                        label = "Salah PG",
                                        value = "$wrongCount",
                                        containerColor = CoralContainer,
                                        contentColor = OnCoralContainer,
                                        modifier = Modifier.weight(1f)
                                    )
                                    PastelStatBox(
                                        label = "Kosong PG",
                                        value = "$unansweredCount",
                                        containerColor = AmberContainer,
                                        contentColor = OnAmberContainer,
                                        modifier = Modifier.weight(1f)
                                    )
                                    PastelStatBox(
                                        label = "Durasi",
                                        value = formatTimer(attempt.durationSeconds),
                                        containerColor = IndigoContainer,
                                        contentColor = OnIndigoContainer,
                                        modifier = Modifier.weight(1f)
                                    )
                                }

                                Spacer(modifier = Modifier.height(16.dp))

                                Row(
                                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                                    modifier = Modifier.fillMaxWidth()
                                ) {
                                    OutlinedButton(
                                        onClick = onBackToCover,
                                        shape = MaterialTheme.shapes.medium,
                                        modifier = Modifier
                                            .weight(1f)
                                            .height(48.dp)
                                    ) {
                                        Icon(
                                            imageVector = Icons.Rounded.Home,
                                            contentDescription = null,
                                            modifier = Modifier.size(18.dp)
                                        )
                                        Spacer(modifier = Modifier.width(6.dp))
                                        Text("Beranda")
                                    }

                                    Button(
                                        onClick = onRetakeExam,
                                        shape = MaterialTheme.shapes.medium,
                                        modifier = Modifier
                                            .weight(1f)
                                            .height(48.dp)
                                            .testTag("retake_exam_button")
                                    ) {
                                        Icon(
                                            imageVector = Icons.Rounded.Refresh,
                                            contentDescription = null,
                                            modifier = Modifier.size(18.dp)
                                        )
                                        Spacer(modifier = Modifier.width(6.dp))
                                        Text("Kerjakan Lagi")
                                    }
                                }
                            }
                        }
                    }
                }

                // Menu Download PDF & Arahan Upload Grup WA (Semua 4 Paket Soal)
                item {
                    Card(
                        shape = MaterialTheme.shapes.extraLarge,
                        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                        border = BorderStroke(1.5.dp, IndigoSecondary.copy(alpha = 0.45f)),
                        elevation = CardDefaults.cardElevation(defaultElevation = 2.dp),
                        modifier = Modifier
                            .fillMaxWidth()
                            .testTag("pdf_and_whatsapp_card")
                    ) {
                        Column(
                            verticalArrangement = Arrangement.spacedBy(10.dp),
                            modifier = Modifier.padding(18.dp)
                        ) {
                            Surface(
                                shape = CircleShape,
                                color = IndigoContainer
                            ) {
                                Text(
                                    text = "MENU DOWNLOAD PDF & GRUP WA (${pack.shortLabel})",
                                    style = MaterialTheme.typography.labelSmall,
                                    fontWeight = FontWeight.ExtraBold,
                                    color = OnIndigoContainer,
                                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 5.dp)
                                )
                            }

                            Text(
                                text = "Download PDF & Arahan Upload Grup WA",
                                style = MaterialTheme.typography.titleMedium,
                                fontWeight = FontWeight.Bold,
                                color = MaterialTheme.colorScheme.onSurface
                            )

                            Text(
                                text = if (hasEssay) {
                                    "Skor di atas hanya Nilai PG (${attempt.score}/${pack.maxPgScore}). Unduh file PDF berisi status Benar / Salah PG (1–${pack.mcqCount}) dan Jawaban Uraian (21–25) untuk dikirim ke Grup WA Guru."
                                } else {
                                    "Unduh file PDF berisi identitas siswa, Skor PG (${attempt.score}/${pack.maxPgScore}), serta rincian status Benar / Salah / Kosong soal nomor 1–${pack.mcqCount} untuk dikirim ke Grup WA Guru."
                                },
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )

                            Button(
                                onClick = {
                                    createPdfLauncher.launch(
                                        ResultPdfExporter.buildPdfFilename(attempt, pack)
                                    )
                                },
                                shape = MaterialTheme.shapes.medium,
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .height(48.dp)
                                    .testTag("download_pdf_button")
                            ) {
                                Icon(
                                    imageVector = Icons.Rounded.PictureAsPdf,
                                    contentDescription = null,
                                    modifier = Modifier.size(18.dp)
                                )
                                Spacer(modifier = Modifier.width(8.dp))
                                Text(
                                    text = if (hasEssay) {
                                        "Download PDF (PG + Uraian)"
                                    } else {
                                        "Download PDF (Benar/Salah 1–${pack.mcqCount})"
                                    },
                                    fontWeight = FontWeight.Bold
                                )
                            }

                            if (hasEssay) {
                                OutlinedButton(
                                    onClick = { showEssayFullscreen = true },
                                    shape = MaterialTheme.shapes.medium,
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .height(48.dp)
                                        .testTag("essay_fullscreen_button")
                                ) {
                                    Icon(
                                        imageVector = Icons.Rounded.Fullscreen,
                                        contentDescription = null,
                                        modifier = Modifier.size(18.dp)
                                    )
                                    Spacer(modifier = Modifier.width(8.dp))
                                    Text(
                                        text = "Layar Penuh Jawaban Uraian (21–25)",
                                        fontWeight = FontWeight.Bold
                                    )
                                }
                            }

                            // Arahan Upload ke Grup WA & Absen
                            Surface(
                                shape = MaterialTheme.shapes.large,
                                color = EmeraldCorrectContainer.copy(alpha = if (pdfDownloaded) 0.9f else 0.55f),
                                border = BorderStroke(
                                    width = if (pdfDownloaded) 2.dp else 1.dp,
                                    color = if (pdfDownloaded) EmeraldCorrect else EmeraldCorrect.copy(alpha = 0.55f)
                                ),
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .testTag("whatsapp_guide_box")
                            ) {
                                Column(
                                    verticalArrangement = Arrangement.spacedBy(8.dp),
                                    modifier = Modifier.padding(14.dp)
                                ) {
                                    Row(
                                        verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                                    ) {
                                        Icon(
                                            imageVector = Icons.Rounded.CheckCircle,
                                            contentDescription = null,
                                            tint = OnEmeraldCorrectContainer,
                                            modifier = Modifier.size(20.dp)
                                        )
                                        Text(
                                            text = if (pdfDownloaded) {
                                                "PDF Berhasil Disimpan! Lanjutkan ke Grup WA:"
                                            } else {
                                                "Arahan Upload ke Grup WA & Absen:"
                                            },
                                            style = MaterialTheme.typography.titleSmall,
                                            fontWeight = FontWeight.ExtraBold,
                                            color = OnEmeraldCorrectContainer
                                        )
                                    }

                                    UploadStepRow(
                                        stepNumber = "1",
                                        text = "Klik tombol Download PDF di atas untuk menyimpan file hasil (${if (hasEssay) "Benar/Salah PG + Uraian" else "Benar/Salah 1–${pack.mcqCount}"})."
                                    )
                                    UploadStepRow(
                                        stepNumber = "2",
                                        text = "Upload file PDF tersebut ke Grup WA Guru sesuai kelas masing-masing."
                                    )
                                    UploadStepRow(
                                        stepNumber = "3",
                                        text = if (hasEssay) {
                                            "Isi absen kehadiran di Grup WA agar guru langsung menilai uraian dan merekap nilai akhirmu."
                                        } else {
                                            "Isi absen kehadiran di Grup WA agar nilai segera direkap oleh guru."
                                        }
                                    )

                                    Spacer(modifier = Modifier.height(2.dp))

                                    Button(
                                        onClick = {
                                            val text = ResultPdfExporter.buildWhatsappAttendanceText(attempt, pack)
                                            clipboardManager.setText(AnnotatedString(text))
                                            onShowMessage("Format absen Grup WA berhasil disalin.")
                                        },
                                        colors = ButtonDefaults.buttonColors(
                                            containerColor = EmeraldCorrect,
                                            contentColor = Color.White
                                        ),
                                        shape = MaterialTheme.shapes.medium,
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .height(48.dp)
                                            .testTag("copy_wa_attendance_button")
                                    ) {
                                        Icon(
                                            imageVector = Icons.Rounded.ContentCopy,
                                            contentDescription = null,
                                            modifier = Modifier.size(18.dp)
                                        )
                                        Spacer(modifier = Modifier.width(8.dp))
                                        Text(
                                            text = "Salin Format Absen Grup WA",
                                            fontWeight = FontWeight.Bold
                                        )
                                    }
                                }
                            }

                            if (hasEssay) {
                                HorizontalDivider(modifier = Modifier.padding(vertical = 4.dp))
                                Text(
                                    text = "Lembar Jawaban Uraian (No. 21–25 • Dinilai Guru Sendiri)",
                                    style = MaterialTheme.typography.labelLarge,
                                    fontWeight = FontWeight.ExtraBold,
                                    color = OnIndigoContainer
                                )
                                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                    essayQuestions.forEach { q ->
                                        val eIdx = q.number - pack.mcqCount - 1
                                        val essayText = attempt.essayAnswers.getOrNull(eIdx).orEmpty().trim()
                                        Surface(
                                            shape = RoundedCornerShape(12.dp),
                                            color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.45f),
                                            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                                            modifier = Modifier.fillMaxWidth()
                                        ) {
                                            Column(
                                                verticalArrangement = Arrangement.spacedBy(4.dp),
                                                modifier = Modifier.padding(12.dp)
                                            ) {
                                                Text(
                                                    text = "${q.number}. ${q.prompt}",
                                                    style = MaterialTheme.typography.labelMedium,
                                                    fontWeight = FontWeight.Bold,
                                                    color = MaterialTheme.colorScheme.onSurface
                                                )
                                                Text(
                                                    text = essayText.ifBlank { "(Tidak dijawab / Kosong)" },
                                                    style = MaterialTheme.typography.bodySmall,
                                                    color = if (essayText.isNotBlank()) IndigoSecondary else MaterialTheme.colorScheme.onSurfaceVariant,
                                                    fontWeight = if (essayText.isNotBlank()) FontWeight.Medium else FontWeight.Normal
                                                )
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }

                // Rekap Pilihan Jawaban Siswa (Tanpa Kunci Jawaban / Pembahasan)
                item {
                    Card(
                        shape = MaterialTheme.shapes.large,
                        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Column(modifier = Modifier.padding(16.dp)) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.SpaceBetween,
                                modifier = Modifier.fillMaxWidth()
                            ) {
                                Column(modifier = Modifier.weight(1f)) {
                                    Text(
                                        text = "Rekap Jawabanmu (1–${pack.totalQuestions})",
                                        style = MaterialTheme.typography.titleMedium,
                                        color = MaterialTheme.colorScheme.onSurface
                                    )
                                    Text(
                                        text = "Ringkasan pilihan yang kamu kirim pada ujian ini.",
                                        style = MaterialTheme.typography.bodySmall,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant
                                    )
                                }
                                Spacer(modifier = Modifier.width(8.dp))
                                FilledTonalButton(
                                    onClick = { showAllDetail = !showAllDetail },
                                    contentPadding = PaddingValues(horizontal = 12.dp, vertical = 6.dp),
                                    modifier = Modifier.testTag("toggle_view_all_recap_button")
                                ) {
                                    Text(
                                        text = if (showAllDetail) "Tutup 1–${pack.totalQuestions}" else "View All 1–${pack.totalQuestions}",
                                        style = MaterialTheme.typography.labelMedium,
                                        fontWeight = FontWeight.Bold
                                    )
                                }
                            }
                            Spacer(modifier = Modifier.height(12.dp))

                            val totalRows = (pack.totalQuestions + 4) / 5
                            Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                                for (row in 0 until totalRows) {
                                    Row(
                                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                                        modifier = Modifier.fillMaxWidth()
                                    ) {
                                        for (col in 0 until 5) {
                                            val number = row * 5 + col + 1
                                            if (number <= pack.totalQuestions) {
                                                val q = pack.questions[number - 1]
                                                val isEssayItem = q.type == QuestionType.ESSAY
                                                val filledText = if (isEssayItem) {
                                                    val eIdx = q.number - pack.mcqCount - 1
                                                    val hasText = attempt.essayAnswers.getOrNull(eIdx).orEmpty().isNotBlank()
                                                    if (hasText) "Uraian" else null
                                                } else {
                                                    OptionKey.fromCode(attempt.answers.getOrNull(number - 1))?.label
                                                }
                                                val cellBg = when {
                                                    filledText != null && isEssayItem -> IndigoContainer
                                                    filledText != null -> SkyContainer
                                                    else -> MaterialTheme.colorScheme.surfaceVariant
                                                }
                                                val cellFg = when {
                                                    filledText != null && isEssayItem -> OnIndigoContainer
                                                    filledText != null -> OnSkyContainer
                                                    else -> MaterialTheme.colorScheme.onSurfaceVariant
                                                }
                                                val displayLabel = when {
                                                    isEssayItem && filledText != null -> "$number. ✎"
                                                    filledText != null -> "$number. $filledText"
                                                    else -> "$number. —"
                                                }

                                                Surface(
                                                    shape = RoundedCornerShape(10.dp),
                                                    color = cellBg,
                                                    modifier = Modifier
                                                        .weight(1f)
                                                        .height(40.dp)
                                                ) {
                                                    Box(contentAlignment = Alignment.Center) {
                                                        Text(
                                                            text = displayLabel,
                                                            style = MaterialTheme.typography.labelMedium,
                                                            fontWeight = FontWeight.Bold,
                                                            color = cellFg
                                                        )
                                                    }
                                                }
                                            } else {
                                                Spacer(modifier = Modifier.weight(1f))
                                            }
                                        }
                                    }
                                }
                            }

                            if (showAllDetail) {
                                Spacer(modifier = Modifier.height(14.dp))
                                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                    pack.questions.forEach { q ->
                                        if (q.type == QuestionType.ESSAY) {
                                            val eIdx = q.number - pack.mcqCount - 1
                                            val essayText = attempt.essayAnswers.getOrNull(eIdx).orEmpty().trim()
                                            Surface(
                                                shape = RoundedCornerShape(12.dp),
                                                color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.45f),
                                                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                                                modifier = Modifier.fillMaxWidth()
                                            ) {
                                                Column(
                                                    verticalArrangement = Arrangement.spacedBy(4.dp),
                                                    modifier = Modifier.padding(12.dp)
                                                ) {
                                                    Row(
                                                        horizontalArrangement = Arrangement.SpaceBetween,
                                                        verticalAlignment = Alignment.CenterVertically,
                                                        modifier = Modifier.fillMaxWidth()
                                                    ) {
                                                        Text(
                                                            text = "Uraian #${q.number}",
                                                            style = MaterialTheme.typography.labelMedium,
                                                            fontWeight = FontWeight.Bold
                                                        )
                                                        Surface(
                                                            shape = CircleShape,
                                                            color = if (essayText.isNotBlank()) IndigoContainer else AmberContainer
                                                        ) {
                                                            Text(
                                                                text = if (essayText.isNotBlank()) "Dijawab" else "Kosong",
                                                                style = MaterialTheme.typography.labelSmall,
                                                                fontWeight = FontWeight.Bold,
                                                                color = if (essayText.isNotBlank()) OnIndigoContainer else OnAmberContainer,
                                                                modifier = Modifier.padding(horizontal = 8.dp, vertical = 2.dp)
                                                            )
                                                        }
                                                    }
                                                    Text(
                                                        text = q.prompt,
                                                        style = MaterialTheme.typography.bodySmall,
                                                        color = MaterialTheme.colorScheme.onSurface
                                                    )
                                                    Text(
                                                        text = essayText.ifBlank { "Tidak dijawab (Kosong)" },
                                                        style = MaterialTheme.typography.labelMedium,
                                                        fontWeight = FontWeight.SemiBold,
                                                        color = if (essayText.isNotBlank()) IndigoSecondary else MaterialTheme.colorScheme.onSurfaceVariant
                                                    )
                                                }
                                            }
                                        } else {
                                            val chosen = OptionKey.fromCode(attempt.answers.getOrNull(q.number - 1))
                                            val chosenText = chosen?.let {
                                                "${it.label}. ${q.options[it].orEmpty()}"
                                            } ?: "Tidak dijawab (Kosong)"
                                            Surface(
                                                shape = RoundedCornerShape(12.dp),
                                                color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.45f),
                                                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                                                modifier = Modifier.fillMaxWidth()
                                            ) {
                                                Column(
                                                    verticalArrangement = Arrangement.spacedBy(4.dp),
                                                    modifier = Modifier.padding(12.dp)
                                                ) {
                                                    Row(
                                                        horizontalArrangement = Arrangement.SpaceBetween,
                                                        verticalAlignment = Alignment.CenterVertically,
                                                        modifier = Modifier.fillMaxWidth()
                                                    ) {
                                                        Text(
                                                            text = "Soal #${q.number}",
                                                            style = MaterialTheme.typography.labelMedium,
                                                            fontWeight = FontWeight.Bold
                                                        )
                                                        Surface(
                                                            shape = CircleShape,
                                                            color = if (chosen != null) SkyContainer else AmberContainer
                                                        ) {
                                                            Text(
                                                                text = if (chosen != null) "Dipilih: ${chosen.label}" else "Kosong",
                                                                style = MaterialTheme.typography.labelSmall,
                                                                fontWeight = FontWeight.Bold,
                                                                color = if (chosen != null) OnSkyContainer else OnAmberContainer,
                                                                modifier = Modifier.padding(horizontal = 8.dp, vertical = 2.dp)
                                                            )
                                                        }
                                                    }
                                                    Text(
                                                        text = q.prompt,
                                                        style = MaterialTheme.typography.bodySmall,
                                                        color = MaterialTheme.colorScheme.onSurface
                                                    )
                                                    Text(
                                                        text = chosenText,
                                                        style = MaterialTheme.typography.labelMedium,
                                                        fontWeight = FontWeight.SemiBold,
                                                        color = if (chosen != null) SkyPrimary else MaterialTheme.colorScheme.onSurfaceVariant
                                                    )
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }

                item { Spacer(modifier = Modifier.height(20.dp)) }
            }
        }
    }

    if (showEssayFullscreen && hasEssay) {
        EssayFullscreenDialog(
            attempt = attempt,
            pack = pack,
            completedDateText = completedDateText,
            onDismiss = { showEssayFullscreen = false }
        )
    }
}

@Composable
private fun UploadStepRow(
    stepNumber: String,
    text: String
) {
    Row(
        horizontalArrangement = Arrangement.spacedBy(8.dp),
        verticalAlignment = Alignment.Top,
        modifier = Modifier.fillMaxWidth()
    ) {
        Surface(
            shape = CircleShape,
            color = EmeraldCorrect,
            modifier = Modifier.size(20.dp)
        ) {
            Box(contentAlignment = Alignment.Center) {
                Text(
                    text = stepNumber,
                    style = MaterialTheme.typography.labelSmall,
                    fontWeight = FontWeight.ExtraBold,
                    color = Color.White
                )
            }
        }
        Text(
            text = text,
            style = MaterialTheme.typography.bodySmall,
            color = OnEmeraldCorrectContainer,
            modifier = Modifier.weight(1f)
        )
    }
}

@Composable
private fun EssayFullscreenDialog(
    attempt: ExamAttempt,
    pack: ExamPack,
    completedDateText: String,
    onDismiss: () -> Unit
) {
    Dialog(
        onDismissRequest = onDismiss,
        properties = DialogProperties(usePlatformDefaultWidth = false)
    ) {
        Surface(
            color = MaterialTheme.colorScheme.surface,
            modifier = Modifier.fillMaxSize()
        ) {
            Column(modifier = Modifier.fillMaxSize()) {
                RainbowAccentRibbon()
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween,
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 16.dp, vertical = 12.dp)
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = "Lembar Jawaban Uraian (${pack.shortLabel})",
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.ExtraBold
                        )
                        Text(
                            text = "${attempt.studentName.ifBlank { "Siswa" }} • ${attempt.studentNumber.ifBlank { "—" }} • $completedDateText",
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                    IconButton(onClick = onDismiss) {
                        Icon(
                            imageVector = Icons.Rounded.Close,
                            contentDescription = "Tutup layar penuh uraian"
                        )
                    }
                }
                HorizontalDivider()
                Column(
                    verticalArrangement = Arrangement.spacedBy(10.dp),
                    modifier = Modifier
                        .weight(1f)
                        .verticalScroll(rememberScrollState())
                        .padding(16.dp)
                ) {
                    Surface(
                        shape = RoundedCornerShape(12.dp),
                        color = SkyContainer,
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Text(
                            text = "Skor PG: ${attempt.score}/${pack.maxPgScore} • Nilai Uraian (No. 21–25) dipisah dan dinilai langsung oleh guru.",
                            style = MaterialTheme.typography.labelMedium,
                            fontWeight = FontWeight.Bold,
                            color = OnSkyContainer,
                            modifier = Modifier.padding(12.dp)
                        )
                    }

                    pack.questions.filter { it.type == QuestionType.ESSAY }.forEach { q ->
                        val eIdx = q.number - pack.mcqCount - 1
                        val essayText = attempt.essayAnswers.getOrNull(eIdx).orEmpty().trim()
                        Surface(
                            shape = RoundedCornerShape(14.dp),
                            color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.5f),
                            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Column(
                                verticalArrangement = Arrangement.spacedBy(6.dp),
                                modifier = Modifier.padding(14.dp)
                            ) {
                                Text(
                                    text = "Soal Uraian #${q.number}",
                                    style = MaterialTheme.typography.labelLarge,
                                    fontWeight = FontWeight.ExtraBold,
                                    color = IndigoSecondary
                                )
                                Text(
                                    text = q.prompt,
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                                Text(
                                    text = essayText.ifBlank { "(Tidak dijawab / Kosong)" },
                                    style = MaterialTheme.typography.bodyMedium,
                                    fontWeight = FontWeight.SemiBold,
                                    color = MaterialTheme.colorScheme.onSurface
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun PastelStatBox(
    label: String,
    value: String,
    containerColor: Color,
    contentColor: Color,
    modifier: Modifier = Modifier
) {
    Surface(
        shape = MaterialTheme.shapes.medium,
        color = containerColor,
        modifier = modifier
    ) {
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            modifier = Modifier.padding(vertical = 10.dp, horizontal = 4.dp)
        ) {
            Text(
                text = value,
                style = MaterialTheme.typography.titleMedium,
                fontWeight = FontWeight.Bold,
                color = contentColor
            )
            Text(
                text = label,
                style = MaterialTheme.typography.labelSmall,
                color = contentColor
            )
        }
    }
}

@Composable
private fun IdentityResultRow(
    label: String,
    value: String
) {
    Row(
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically,
        modifier = Modifier.fillMaxWidth()
    ) {
        Text(
            text = label,
            style = MaterialTheme.typography.bodySmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant
        )
        Spacer(modifier = Modifier.width(12.dp))
        Text(
            text = value,
            style = MaterialTheme.typography.bodySmall,
            fontWeight = FontWeight.Bold,
            color = MaterialTheme.colorScheme.onSurface,
            textAlign = TextAlign.End,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis,
            modifier = Modifier.weight(1f)
        )
    }
}
