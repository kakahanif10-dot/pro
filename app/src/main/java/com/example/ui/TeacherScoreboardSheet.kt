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
import com.example.data.ExamQuestionBank
import com.example.data.LiveSubmissionItem
import com.example.model.OptionKey
import com.example.ui.theme.AmberContainer
import com.example.ui.theme.CoralContainer
import com.example.ui.theme.EmeraldCorrectContainer
import com.example.ui.theme.IndigoContainer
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
    SCORE("Nilai Tertinggi")
}

private enum class TeacherRecapFilter(val label: String) {
    ALL("Semua (50)"),
    CORRECT("Benar"),
    WRONG("Salah"),
    EMPTY("Kosong")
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
    var selectedStudentId by remember { mutableStateOf<String?>(null) }
    var detailFilter by remember { mutableStateOf(TeacherRecapFilter.ALL) }

    val timeFmt = remember { SimpleDateFormat("HH:mm:ss", Locale("id", "ID")) }
    val lastSyncStr = if (lastSyncMs > 0L) timeFmt.format(Date(lastSyncMs)) else "--:--:--"

    val selectedStudent = remember(submissions, selectedStudentId) {
        selectedStudentId?.let { id -> submissions.firstOrNull { it.id == id } }
    }

    val total = submissions.size
    val avg = if (total > 0) submissions.sumOf { it.score } / total else 0
    val maxScore = submissions.maxOfOrNull { it.score } ?: 0
    val fastest = submissions.minByOrNull { it.arrivalRank }
    val fastestLabel = fastest?.let {
        if (it.studentNumber.isNotBlank()) it.studentNumber.substringBefore('/').trim()
        else it.studentName.substringBefore(' ')
    } ?: "—"

    val filtered = remember(submissions, searchQuery, sortOption) {
        val q = searchQuery.trim().lowercase()
        val matched = if (q.isBlank()) submissions else submissions.filter {
            it.studentName.lowercase().contains(q) || it.studentNumber.lowercase().contains(q)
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
                    .heightIn(max = 640.dp)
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
                    TeacherStatCell("Rata-rata", "$avg", IndigoContainer, OnIndigoContainer, Modifier.weight(1f))
                    TeacherStatCell("Tertinggi", "$maxScore", AmberContainer, OnAmberContainer, Modifier.weight(1f))
                    TeacherStatCell("#1 Tercepat", fastestLabel, CoralContainer, OnCoralContainer, Modifier.weight(1f))
                }

                OutlinedTextField(
                    value = searchQuery,
                    onValueChange = { searchQuery = it },
                    placeholder = { Text("Cari nama atau no. absen (mis. 15)...") },
                    leadingIcon = { Icon(Icons.Rounded.Search, contentDescription = null) },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )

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
                                text = if (total == 0) {
                                    "Belum ada murid yang submit ujian. Saat murid pertama selesai (misalnya absen 15), namanya akan langsung muncul di sini."
                                } else {
                                    "Tidak ada murid yang cocok dengan pencarian."
                                },
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                                modifier = Modifier.padding(16.dp)
                            )
                        }
                    } else {
                        items(filtered, key = { it.id }) { item ->
                            val pass = item.score >= 70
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
                                        Text(
                                            text = "${timeFmt.format(Date(item.completedAtMs))} • ${item.correctCount} B / ${item.wrongCount} S / ${item.unansweredCount} K • ${formatDurationIndonesian(item.durationSeconds)}",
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
                                            text = "Lihat 1–50",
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
    val filteredQuestions = remember(student.answers, detailFilter) {
        ExamQuestionBank.questions.filter { q ->
            val chosen = OptionKey.fromCode(student.answers.getOrNull(q.number - 1))
            when (detailFilter) {
                TeacherRecapFilter.ALL -> true
                TeacherRecapFilter.CORRECT -> chosen == q.correctAnswer
                TeacherRecapFilter.WRONG -> chosen != null && chosen != q.correctAnswer
                TeacherRecapFilter.EMPTY -> chosen == null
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
                        text = "${if (student.studentNumber.isNotBlank()) "${student.studentNumber} • " else ""}Skor ${student.score}/100 (${student.correctCount} B / ${student.wrongCount} S / ${student.unansweredCount} K)",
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
            items(TeacherRecapFilter.entries) { filter ->
                val countLabel = when (filter) {
                    TeacherRecapFilter.ALL -> "Semua (50)"
                    TeacherRecapFilter.CORRECT -> "Benar (${student.correctCount})"
                    TeacherRecapFilter.WRONG -> "Salah (${student.wrongCount})"
                    TeacherRecapFilter.EMPTY -> "Kosong (${student.unansweredCount})"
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
            // 5x10 Compact Grid Summary
            item {
                Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    for (row in 0 until 10) {
                        Row(
                            horizontalArrangement = Arrangement.spacedBy(6.dp),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            for (col in 0 until 5) {
                                val number = row * 5 + col + 1
                                val q = ExamQuestionBank.questions[number - 1]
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
                        }
                    }
                }
            }

            items(filteredQuestions, key = { it.number }) { q ->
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
                            text = "Dipilih murid: $chosenText",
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
