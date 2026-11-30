package com.example.ui

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.Refresh
import androidx.compose.material.icons.rounded.Search
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilledTonalButton
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.example.data.ExamPacksCatalog
import com.example.data.LiveSubmissionItem
import com.example.model.OptionKey
import com.example.model.QuestionType
import com.example.ui.theme.AmberContainer
import com.example.ui.theme.CoralContainer
import com.example.ui.theme.EmeraldCorrectContainer
import com.example.ui.theme.IndigoContainer
import com.example.ui.theme.IndigoSecondary
import com.example.ui.theme.OnAmberContainer
import com.example.ui.theme.OnCoralContainer
import com.example.ui.theme.OnEmeraldCorrectContainer
import com.example.ui.theme.OnIndigoContainer
import com.example.ui.theme.OnSkyContainer
import com.example.ui.theme.SkyContainer
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

private enum class TeacherSortOption(val label: String) {
    NEWEST("Terbaru"),
    ARRIVAL("Urutan Submit (#1)"),
    ABSEN("No. Absen"),
    SCORE("Nilai PG Tertinggi")
}

private enum class TeacherRecapFilter(val label: String) {
    ALL("Semua"),
    CORRECT("Benar PG"),
    WRONG("Salah PG"),
    EMPTY("Kosong PG"),
    ESSAY("Uraian")
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun TeacherScoreboardSheet(
    submissions: List<LiveSubmissionItem>,
    syncUrl: String,
    isLoading: Boolean,
    syncError: String?,
    lastSyncMs: Long,
    onSaveSyncUrl: (String) -> Unit,
    onRefresh: () -> Unit,
    onDismiss: () -> Unit
) {
    val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
    var searchQuery by remember { mutableStateOf("") }
    var sortOption by remember { mutableStateOf(TeacherSortOption.NEWEST) }
    var packFilter by remember { mutableStateOf("all") }
    var selectedStudentId by remember { mutableStateOf<String?>(null) }
    var detailFilter by remember { mutableStateOf(TeacherRecapFilter.ALL) }

    val timeFmt = remember { SimpleDateFormat("HH:mm:ss", Locale("id", "ID")) }
    val lastSyncStr = if (lastSyncMs > 0L) timeFmt.format(Date(lastSyncMs)) else "--:--:--"

    val selectedStudent = remember(submissions, selectedStudentId) {
        selectedStudentId?.let { id -> submissions.firstOrNull { it.id == id } }
    }

    val packFiltered = remember(submissions, packFilter) {
        if (packFilter == "all") submissions else submissions.filter { it.examId == packFilter }
    }

    val total = packFiltered.size
    val avg = if (total > 0) packFiltered.sumOf { it.score } / total else 0
    val maxScore = packFiltered.maxOfOrNull { it.score } ?: 0
    val fastest = packFiltered.minByOrNull { it.arrivalRank }
    val fastestLabel = fastest?.let {
        if (it.studentNumber.isNotBlank()) it.studentNumber.substringBefore('/').trim()
        else it.studentName.substringBefore(' ')
    } ?: "—"

    val filtered = remember(packFiltered, searchQuery, sortOption) {
        val q = searchQuery.trim().lowercase()
        val matched = if (q.isBlank()) packFiltered else packFiltered.filter {
            it.studentName.lowercase().contains(q) ||
                it.studentNumber.lowercase().contains(q) ||
                it.examTitle.lowercase().contains(q)
        }
        when (sortOption) {
            TeacherSortOption.NEWEST -> matched.sortedByDescending { it.completedAtMs }
            TeacherSortOption.ARRIVAL -> matched.sortedBy { it.arrivalRank }
            TeacherSortOption.ABSEN -> matched.sortedBy { extractFirstNumber(it.studentNumber) }
            TeacherSortOption.SCORE -> matched.sortedWith(
                compareByDescending<LiveSubmissionItem> { it.score }.thenBy { it.arrivalRank }
            )
        }
    }

    ModalBottomSheet(
        onDismissRequest = onDismiss,
        sheetState = sheetState,
        containerColor = MaterialTheme.colorScheme.surface
    ) {
        if (selectedStudent != null) {
            TeacherStudentRecapView(
                student = selectedStudent,
                detailFilter = detailFilter,
                onChangeFilter = { detailFilter = it },
                onBack = {
                    selectedStudentId = null
                    detailFilter = TeacherRecapFilter.ALL
                },
                onDismiss = onDismiss
            )
        } else {
            Column(
                verticalArrangement = Arrangement.spacedBy(10.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .heightIn(max = 660.dp)
                    .padding(horizontal = 16.dp)
                    .padding(bottom = 24.dp)
                    .testTag("teacher_scoreboard_sheet")
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            Text(
                                text = "Live Nilai Siswa (Guru)",
                                style = MaterialTheme.typography.titleMedium,
                                fontWeight = FontWeight.Bold
                            )
                            Surface(
                                shape = CircleShape,
                                color = if (syncUrl.isNotBlank()) EmeraldCorrectContainer else SkyContainer
                            ) {
                                Text(
                                    text = if (syncUrl.isNotBlank()) "LIVE CLOUD" else "LOKAL",
                                    style = MaterialTheme.typography.labelSmall,
                                    fontWeight = FontWeight.Bold,
                                    color = if (syncUrl.isNotBlank()) OnEmeraldCorrectContainer else OnSkyContainer,
                                    modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp)
                                )
                            }
                        }
                        Text(
                            text = when {
                                isLoading -> "Menyinkronkan data nilai..."
                                !syncError.isNullOrBlank() -> syncError
                                syncUrl.isBlank() -> "Cache perangkat ini • Update $lastSyncStr"
                                else -> "Presisi Realtime aktif • Update $lastSyncStr"
                            },
                            style = MaterialTheme.typography.labelSmall,
                            color = if (!syncError.isNullOrBlank()) MaterialTheme.colorScheme.error else MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                    Row {
                        IconButton(onClick = onRefresh) {
                            Icon(Icons.Rounded.Refresh, contentDescription = "Refresh nilai")
                        }
                        IconButton(onClick = onDismiss) {
                            Icon(Icons.Rounded.Close, contentDescription = "Tutup panel guru")
                        }
                    }
                }

                // Summary Stats
                Row(
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    TeacherStatCell("Masuk", "$total", EmeraldCorrectContainer, OnEmeraldCorrectContainer, Modifier.weight(1f))
                    TeacherStatCell("Rata PG", "$avg", IndigoContainer, OnIndigoContainer, Modifier.weight(1f))
                    TeacherStatCell("Tertinggi", "$maxScore", AmberContainer, OnAmberContainer, Modifier.weight(1f))
                    TeacherStatCell("#1 Tercepat", fastestLabel, CoralContainer, OnCoralContainer, Modifier.weight(1f))
                }

                OutlinedTextField(
                    value = searchQuery,
                    onValueChange = { searchQuery = it },
                    placeholder = { Text("Cari nama, no. absen, atau kelas...") },
                    leadingIcon = { Icon(Icons.Rounded.Search, contentDescription = null) },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )

                // Package Filter Chips
                LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    item {
                        FilterChip(
                            selected = packFilter == "all",
                            onClick = { packFilter = "all" },
                            label = { Text("Semua Paket") }
                        )
                    }
                    items(ExamPacksCatalog.allPacks, key = { it.id }) { p ->
                        FilterChip(
                            selected = packFilter == p.id,
                            onClick = { packFilter = p.id },
                            label = { Text(p.shortLabel) }
                        )
                    }
                }

                // Sort Chips
                LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    items(TeacherSortOption.entries) { opt ->
                        FilterChip(
                            selected = sortOption == opt,
                            onClick = { sortOption = opt },
                            label = { Text(opt.label) }
                        )
                    }
                }

                LazyColumn(
                    contentPadding = PaddingValues(vertical = 4.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp),
                    modifier = Modifier.weight(1f, fill = false)
                ) {
                    if (filtered.isEmpty()) {
                        item {
                            Text(
                                text = if (submissions.isEmpty()) {
                                    "Belum ada murid yang submit ujian. Saat murid pertama selesai (misalnya absen 15), namanya akan langsung muncul di sini."
                                } else {
                                    "Tidak ada murid yang cocok dengan filter atau pencarian."
                                },
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                                modifier = Modifier.padding(16.dp)
                            )
                        }
                    } else {
                        items(filtered, key = { it.id }) { item ->
                            val itemPack = ExamPacksCatalog.getPack(item.examId)
                            val pgThreshold = (itemPack.maxPgScore * 0.7f)
                            val pass = item.score >= pgThreshold
                            Surface(
                                shape = RoundedCornerShape(14.dp),
                                color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.45f),
                                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                                modifier = Modifier.fillMaxWidth()
                            ) {
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    modifier = Modifier.padding(12.dp)
                                ) {
                                    Surface(
                                        shape = RoundedCornerShape(10.dp),
                                        color = if (item.arrivalRank == 1) AmberContainer else IndigoContainer,
                                        modifier = Modifier.size(34.dp)
                                    ) {
                                        Box(contentAlignment = Alignment.Center) {
                                            Text(
                                                text = "#${item.arrivalRank}",
                                                style = MaterialTheme.typography.labelSmall,
                                                fontWeight = FontWeight.ExtraBold,
                                                color = if (item.arrivalRank == 1) OnAmberContainer else OnIndigoContainer
                                            )
                                        }
                                    }
                                    Spacer(modifier = Modifier.width(10.dp))
                                    Column(modifier = Modifier.weight(1f)) {
                                        val labelName = if (item.studentNumber.isNotBlank()) {
                                            "${item.studentName} (${item.studentNumber})"
                                        } else {
                                            item.studentName
                                        }
                                        Text(
                                            text = labelName,
                                            style = MaterialTheme.typography.titleSmall,
                                            maxLines = 1,
                                            overflow = TextOverflow.Ellipsis
                                        )
                                        val essayText = if (itemPack.essayCount > 0) {
                                            " • Uraian ${item.essayAnsweredCount}/${itemPack.essayCount}"
                                        } else {
                                            ""
                                        }
                                        Text(
                                            text = "${itemPack.shortLabel} • ${item.correctCount} B / ${item.wrongCount} S / ${item.unansweredCount} K$essayText • ${formatDurationIndonesian(item.durationSeconds)}",
                                            style = MaterialTheme.typography.labelSmall,
                                            color = MaterialTheme.colorScheme.onSurfaceVariant
                                        )
                                    }
                                    Spacer(modifier = Modifier.width(6.dp))
                                    FilledTonalButton(
                                        onClick = {
                                            selectedStudentId = item.id
                                            detailFilter = TeacherRecapFilter.ALL
                                        },
                                        contentPadding = PaddingValues(horizontal = 10.dp, vertical = 6.dp),
                                        modifier = Modifier.height(34.dp)
                                    ) {
                                        Text(
                                            text = "Lihat 1–${itemPack.totalQuestions}",
                                            style = MaterialTheme.typography.labelSmall,
                                            fontWeight = FontWeight.Bold
                                        )
                                    }
                                    Spacer(modifier = Modifier.width(6.dp))
                                    Surface(
                                        shape = RoundedCornerShape(12.dp),
                                        color = if (pass) EmeraldCorrectContainer else AmberContainer,
                                        modifier = Modifier.size(44.dp)
                                    ) {
                                        Box(contentAlignment = Alignment.Center) {
                                            Text(
                                                text = "${item.score}",
                                                style = MaterialTheme.typography.titleMedium,
                                                fontWeight = FontWeight.ExtraBold,
                                                color = if (pass) OnEmeraldCorrectContainer else OnAmberContainer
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
    }
}

@Composable
private fun TeacherStudentRecapView(
    student: LiveSubmissionItem,
    detailFilter: TeacherRecapFilter,
    onChangeFilter: (TeacherRecapFilter) -> Unit,
    onBack: () -> Unit,
    onDismiss: () -> Unit
) {
    val pack = remember(student.examId) { ExamPacksCatalog.getPack(student.examId) }
    val hasEssay = pack.essayCount > 0
    val filterOptions = remember(hasEssay) {
        if (hasEssay) TeacherRecapFilter.entries
        else TeacherRecapFilter.entries.filter { it != TeacherRecapFilter.ESSAY }
    }

    val filteredQuestions = remember(pack.id, student.answers, student.essayAnswers, detailFilter) {
        pack.questions.filter { q ->
            if (q.type == QuestionType.ESSAY) {
                detailFilter == TeacherRecapFilter.ALL || detailFilter == TeacherRecapFilter.ESSAY
            } else {
                val chosen = OptionKey.fromCode(student.answers.getOrNull(q.number - 1))
                when (detailFilter) {
                    TeacherRecapFilter.ALL -> true
                    TeacherRecapFilter.CORRECT -> chosen == q.correctAnswer
                    TeacherRecapFilter.WRONG -> chosen != null && chosen != q.correctAnswer
                    TeacherRecapFilter.EMPTY -> chosen == null
                    TeacherRecapFilter.ESSAY -> false
                }
            }
        }
    }

    Column(
        verticalArrangement = Arrangement.spacedBy(10.dp),
        modifier = Modifier
            .fillMaxWidth()
            .heightIn(max = 660.dp)
            .padding(horizontal = 16.dp)
            .padding(bottom = 24.dp)
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween,
            modifier = Modifier.fillMaxWidth()
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier.weight(1f)
            ) {
                IconButton(onClick = onBack) {
                    Icon(Icons.AutoMirrored.Rounded.ArrowBack, contentDescription = "Kembali ke daftar nilai")
                }
                Column {
                    Text(
                        text = "#${student.arrivalRank} ${student.studentName}",
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.Bold,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                    Text(
                        text = "${pack.shortLabel} • ${if (student.studentNumber.isNotBlank()) "${student.studentNumber} • " else ""}Skor PG ${student.score}/${pack.maxPgScore} (${student.correctCount} B / ${student.wrongCount} S / ${student.unansweredCount} K)",
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }
            IconButton(onClick = onDismiss) {
                Icon(Icons.Rounded.Close, contentDescription = "Tutup panel guru")
            }
        }

        LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            items(filterOptions) { filter ->
                val countLabel = when (filter) {
                    TeacherRecapFilter.ALL -> "Semua (${pack.totalQuestions})"
                    TeacherRecapFilter.CORRECT -> "Benar PG (${student.correctCount})"
                    TeacherRecapFilter.WRONG -> "Salah PG (${student.wrongCount})"
                    TeacherRecapFilter.EMPTY -> "Kosong PG (${student.unansweredCount})"
                    TeacherRecapFilter.ESSAY -> "Uraian (${student.essayAnsweredCount}/${pack.essayCount})"
                }
                FilterChip(
                    selected = detailFilter == filter,
                    onClick = { onChangeFilter(filter) },
                    label = { Text(countLabel) }
                )
            }
        }

        LazyColumn(
            contentPadding = PaddingValues(vertical = 4.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp),
            modifier = Modifier.weight(1f, fill = false)
        ) {
            // Dynamic 5-column Compact Grid Summary
            item {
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
                                    if (q.type == QuestionType.ESSAY) {
                                        val eIdx = q.number - pack.mcqCount - 1
                                        val hasEssayAns = student.essayAnswers.getOrNull(eIdx).orEmpty().isNotBlank()
                                        Surface(
                                            shape = RoundedCornerShape(8.dp),
                                            color = if (hasEssayAns) IndigoContainer else MaterialTheme.colorScheme.surfaceVariant,
                                            modifier = Modifier
                                                .weight(1f)
                                                .height(34.dp)
                                        ) {
                                            Box(contentAlignment = Alignment.Center) {
                                                Text(
                                                    text = if (hasEssayAns) "$number. ✎" else "$number. —",
                                                    style = MaterialTheme.typography.labelSmall,
                                                    fontWeight = FontWeight.Bold,
                                                    color = if (hasEssayAns) OnIndigoContainer else MaterialTheme.colorScheme.onSurfaceVariant
                                                )
                                            }
                                        }
                                    } else {
                                        val chosen = OptionKey.fromCode(student.answers.getOrNull(number - 1))
                                        val bg = when {
                                            chosen == null -> MaterialTheme.colorScheme.surfaceVariant
                                            chosen == q.correctAnswer -> EmeraldCorrectContainer
                                            else -> CoralContainer
                                        }
                                        val fg = when {
                                            chosen == null -> MaterialTheme.colorScheme.onSurfaceVariant
                                            chosen == q.correctAnswer -> OnEmeraldCorrectContainer
                                            else -> OnCoralContainer
                                        }
                                        Surface(
                                            shape = RoundedCornerShape(8.dp),
                                            color = bg,
                                            modifier = Modifier
                                                .weight(1f)
                                                .height(34.dp)
                                        ) {
                                            Box(contentAlignment = Alignment.Center) {
                                                Text(
                                                    text = "$number. ${chosen?.label ?: "—"}",
                                                    style = MaterialTheme.typography.labelSmall,
                                                    fontWeight = FontWeight.Bold,
                                                    color = fg
                                                )
                                            }
                                        }
                                    }
                                } else {
                                    Spacer(modifier = Modifier.weight(1f))
                                }
                            }
                        }
                    }
                }
            }

            items(filteredQuestions, key = { it.number }) { q ->
                if (q.type == QuestionType.ESSAY) {
                    val eIdx = q.number - pack.mcqCount - 1
                    val essayText = student.essayAnswers.getOrNull(eIdx).orEmpty().trim()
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
                                        text = if (essayText.isNotBlank()) "Dinilai Guru" else "Kosong",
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
                                text = "Jawaban murid: ${essayText.ifBlank { "(Tidak dijawab)" }}",
                                style = MaterialTheme.typography.labelMedium,
                                fontWeight = FontWeight.SemiBold,
                                color = if (essayText.isNotBlank()) IndigoSecondary else MaterialTheme.colorScheme.onSurfaceVariant
                            )
                            if (q.rubric.isNotBlank()) {
                                Text(
                                    text = "Panduan nilai guru: ${q.rubric}",
                                    style = MaterialTheme.typography.labelSmall,
                                    color = OnEmeraldCorrectContainer
                                )
                            }
                        }
                    }
                } else {
                    val chosen = OptionKey.fromCode(student.answers.getOrNull(q.number - 1))
                    val isCorrect = chosen == q.correctAnswer
                    val badgeBg = when {
                        chosen == null -> AmberContainer
                        isCorrect -> EmeraldCorrectContainer
                        else -> CoralContainer
                    }
                    val badgeFg = when {
                        chosen == null -> OnAmberContainer
                        isCorrect -> OnEmeraldCorrectContainer
                        else -> OnCoralContainer
                    }
                    val badgeLabel = when {
                        chosen == null -> "Kosong"
                        isCorrect -> "✓ Benar (${chosen.label})"
                        else -> "✕ Salah (${chosen.label})"
                    }
                    val chosenText = chosen?.let { "${it.label}. ${q.options[it].orEmpty()}" } ?: "Tidak dijawab"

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
                                Surface(shape = CircleShape, color = badgeBg) {
                                    Text(
                                        text = badgeLabel,
                                        style = MaterialTheme.typography.labelSmall,
                                        fontWeight = FontWeight.Bold,
                                        color = badgeFg,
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
                                text = "Dipilih murid: $chosenText • Kunci: ${q.correctAnswer.label}",
                                style = MaterialTheme.typography.labelMedium,
                                fontWeight = FontWeight.SemiBold,
                                color = badgeFg
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun TeacherStatCell(
    label: String,
    value: String,
    bg: Color,
    fg: Color,
    modifier: Modifier = Modifier
) {
    Surface(
        shape = RoundedCornerShape(12.dp),
        color = bg,
        modifier = modifier
    ) {
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            modifier = Modifier.padding(vertical = 8.dp, horizontal = 4.dp)
        ) {
            Text(
                text = value,
                style = MaterialTheme.typography.titleSmall,
                fontWeight = FontWeight.ExtraBold,
                color = fg,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )
            Text(
                text = label,
                style = MaterialTheme.typography.labelSmall,
                color = fg,
                maxLines = 1
            )
        }
    }
}

private fun extractFirstNumber(raw: String): Int {
    val m = Regex("\\d+").find(raw)
    return m?.value?.toIntOrNull() ?: Int.MAX_VALUE
}
