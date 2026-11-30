function toWinAnsiSafe(text) {
  return String(text ?? "")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\u2022/g, "*")
    .replace(/\u2026/g, "...")
    .replace(/\r\n/g, "\n")
    .replace(/[^\x20-\x7E\n]/g, " ");
}

function escapePdfString(str) {
  return toWinAnsiSafe(str)
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

function wrapText(text, maxChars) {
  const safe = toWinAnsiSafe(text);
  const paragraphs = safe.split("\n");
  const lines = [];

  for (const para of paragraphs) {
    const trimmed = para.trimEnd();
    if (!trimmed) {
      lines.push("");
      continue;
    }
    const words = trimmed.split(/\s+/);
    let current = "";
    for (const word of words) {
      if (!word) continue;
      if (word.length > maxChars) {
        if (current) {
          lines.push(current);
          current = "";
        }
        for (let i = 0; i < word.length; i += maxChars) {
          lines.push(word.slice(i, i + maxChars));
        }
        continue;
      }
      const next = current ? `${current} ${word}` : word;
      if (next.length <= maxChars) {
        current = next;
      } else {
        if (current) lines.push(current);
        current = word;
      }
    }
    if (current) lines.push(current);
  }

  return lines.length > 0 ? lines : [""];
}

function formatDurationPdf(sec) {
  const safe = Math.max(0, Math.floor(Number(sec) || 0));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  if (m > 0 && s > 0) return `${m} menit ${s} detik`;
  if (m > 0) return `${m} menit`;
  return `${s} detik`;
}

export function buildEssayPdfBytes({ attempt, pack }) {
  const PAGE_W = 595; // A4 width in pt
  const PAGE_H = 842; // A4 height in pt
  const MARGIN_X = 44;
  const TOP_Y = 798;
  const BOTTOM_Y = 54;

  const pages = [];
  let cmds = [];
  let y = TOP_Y;

  const pushPage = () => {
    pages.push(cmds);
    cmds = [];
    y = TOP_Y;
  };

  const ensureSpace = (neededPt) => {
    if (y - neededPt < BOTTOM_Y) {
      pushPage();
    }
  };

  const drawTextAt = (text, x, yPos, { font = "F1", size = 10, rgb = "0.1 0.1 0.1" } = {}) => {
    cmds.push(
      `BT /${font} ${size} Tf ${rgb} rg ${x.toFixed(1)} ${yPos.toFixed(1)} Td (${escapePdfString(text)}) Tj ET`
    );
  };

  const drawTextLine = (
    text,
    { font = "F1", size = 10, x = MARGIN_X, rgb = "0.1 0.1 0.1", leading = 4.5 } = {}
  ) => {
    ensureSpace(size + leading);
    drawTextAt(text, x, y, { font, size, rgb });
    y -= size + leading;
  };

  const drawRule = (gray = 0.84) => {
    ensureSpace(10);
    cmds.push(
      `${gray} G 0.7 w ${MARGIN_X} ${(y + 3).toFixed(1)} m ${PAGE_W - MARGIN_X} ${(y + 3).toFixed(1)} l S 0 G`
    );
    y -= 9;
  };

  const dt = new Date(attempt.completedAtMs || Date.now()).toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });

  const hasEssay = pack.essayCount > 0;
  const mcqEntries = [];
  let correctCount = 0;
  let wrongCount = 0;
  let unansweredCount = 0;

  for (let i = 0; i < pack.mcqCount; i++) {
    const q = pack.questions[i];
    const chosen = String(attempt.answers?.[i] || "").trim().toLowerCase();
    let status = "KOSONG";
    if (chosen) {
      if (chosen === q.correct) {
        status = "BENAR";
        correctCount++;
      } else {
        status = "SALAH";
        wrongCount++;
      }
    } else {
      unansweredCount++;
    }
    mcqEntries.push({
      number: q.number,
      chosenLabel: chosen ? chosen.toUpperCase() : "-",
      status
    });
  }

  // Header
  drawTextLine(
    hasEssay
      ? "BUKTI HASIL PG (BENAR/SALAH) & JAWABAN URAIAN - UAS BAHASA INGGRIS"
      : "BUKTI HASIL PG (BENAR/SALAH) - UAS BAHASA INGGRIS",
    {
      font: "F2",
      size: 12.2,
      rgb: "0.09 0.22 0.55"
    }
  );
  drawTextLine(`SMPIT Bina Salam | ${pack.title} (${pack.badge})`, {
    font: "F1",
    size: 9.8,
    rgb: "0.34 0.40 0.49"
  });
  y -= 3;
  drawRule(0.76);

  // Identity & PG-Only Score Summary
  drawTextLine(`Nama Siswa        : ${attempt.studentName || "-"}`, { font: "F2", size: 10.2 });
  drawTextLine(`No. Absen / Kelas : ${attempt.studentNumber || "-"}`, { font: "F1", size: 10 });
  drawTextLine(
    `Paket Soal        : ${pack.title} (${pack.mcqCount} PG${hasEssay ? ` + ${pack.essayCount} Uraian` : ""})`,
    { font: "F1", size: 10 }
  );
  drawTextLine(
    `Waktu Selesai     : ${dt}   |   Durasi: ${formatDurationPdf(attempt.durationSeconds)}`,
    { font: "F1", size: 10 }
  );
  drawTextLine(
    `Nilai PG Otomatis : ${attempt.score} / ${pack.maxPgScore}   (Benar: ${correctCount}  |  Salah: ${wrongCount}  |  Kosong: ${unansweredCount})`,
    { font: "F2", size: 10.2, rgb: "0.10 0.34 0.78" }
  );
  if (hasEssay) {
    drawTextLine(
      `Nilai Uraian      : Dipisah - Dinilai Guru Sendiri (Maks ${pack.maxEssayScore} Poin)   Nilai Guru: _____ / ${pack.maxEssayScore}`,
      { font: "F2", size: 9.8, rgb: "0.31 0.27 0.72" }
    );
  }
  y -= 3;
  drawRule(0.76);

  // Section A: PG Benar / Salah Table (2 columns, works for both 50 PG and 20 PG)
  drawTextLine(`BAGIAN A: RINCIAN BENAR / SALAH PILIHAN GANDA (NO. 1 - ${pack.mcqCount})`, {
    font: "F2",
    size: 10.5,
    rgb: "0.09 0.22 0.55"
  });

  const half = Math.ceil(mcqEntries.length / 2);
  const col1X = MARGIN_X;
  const col2X = 310;

  ensureSpace(20);
  cmds.push(
    `0.94 0.96 0.99 rg ${MARGIN_X} ${(y - 3).toFixed(1)} ${(PAGE_W - MARGIN_X * 2).toFixed(1)} 15 re f`
  );
  drawTextAt("No.", col1X + 4, y + 1, { font: "F2", size: 8.8, rgb: "0.24 0.30 0.40" });
  drawTextAt("Jawab", col1X + 38, y + 1, { font: "F2", size: 8.8, rgb: "0.24 0.30 0.40" });
  drawTextAt("Status", col1X + 94, y + 1, { font: "F2", size: 8.8, rgb: "0.24 0.30 0.40" });

  drawTextAt("No.", col2X + 4, y + 1, { font: "F2", size: 8.8, rgb: "0.24 0.30 0.40" });
  drawTextAt("Jawab", col2X + 38, y + 1, { font: "F2", size: 8.8, rgb: "0.24 0.30 0.40" });
  drawTextAt("Status", col2X + 94, y + 1, { font: "F2", size: 8.8, rgb: "0.24 0.30 0.40" });
  y -= 16;

  const statusRgb = (status) => {
    if (status === "BENAR") return "0.03 0.52 0.31";
    if (status === "SALAH") return "0.80 0.12 0.22";
    return "0.60 0.38 0.04";
  };

  for (let row = 0; row < half; row++) {
    ensureSpace(15);
    if (row % 2 === 1) {
      cmds.push(
        `0.98 0.99 1.0 rg ${MARGIN_X} ${(y - 3).toFixed(1)} ${(PAGE_W - MARGIN_X * 2).toFixed(1)} 13.5 re f`
      );
    }

    const left = mcqEntries[row];
    if (left) {
      drawTextAt(String(left.number).padStart(2, "0"), col1X + 4, y, { font: "F2", size: 9 });
      drawTextAt(left.chosenLabel, col1X + 46, y, { font: "F1", size: 9 });
      drawTextAt(left.status, col1X + 94, y, { font: "F2", size: 9, rgb: statusRgb(left.status) });
    }

    const right = mcqEntries[row + half];
    if (right) {
      drawTextAt(String(right.number).padStart(2, "0"), col2X + 4, y, { font: "F2", size: 9 });
      drawTextAt(right.chosenLabel, col2X + 46, y, { font: "F1", size: 9 });
      drawTextAt(right.status, col2X + 94, y, { font: "F2", size: 9, rgb: statusRgb(right.status) });
    }

    y -= 14;
  }

  y -= 4;
  drawRule(0.8);

  // Section B: Essay Questions 21-25 (only when package has essays)
  if (hasEssay) {
    ensureSpace(36);
    drawTextLine(
      `BAGIAN B: JAWABAN URAIAN (NO. ${pack.mcqCount + 1} - ${pack.totalQuestions}) - DINILAI GURU`,
      {
        font: "F2",
        size: 10.5,
        rgb: "0.31 0.27 0.72"
      }
    );
    drawTextLine(
      `Catatan: Nilai uraian terpisah dari skor PG agar guru menilai jawaban di bawah secara langsung.`,
      {
        font: "F1",
        size: 9.2,
        rgb: "0.38 0.42 0.50"
      }
    );
    y -= 2;

    const essayQuestions = pack.questions.filter((q) => q.type === "essay");
    for (const q of essayQuestions) {
      const idx = q.number - pack.mcqCount - 1;
      const rawAns = (attempt.essayAnswers?.[idx] || "").trim();

      ensureSpace(44);
      drawTextLine(`Soal Uraian #${q.number} (${q.chapter || "Bagian B"})`, {
        font: "F2",
        size: 10.2,
        rgb: "0.1 0.12 0.18"
      });

      const promptLines = wrapText(q.prompt, 88);
      for (const line of promptLines) {
        drawTextLine(line, { font: "F1", size: 9.5, rgb: "0.26 0.30 0.38", leading: 3.8 });
      }

      drawTextLine("Jawaban Siswa:", { font: "F2", size: 9.5, rgb: "0.18 0.22 0.30", leading: 3.5 });
      const ansLines = wrapText(rawAns || "(Tidak dijawab / Kosong)", 85);
      for (const line of ansLines) {
        drawTextLine(line, {
          font: "F1",
          size: 10,
          x: MARGIN_X + 10,
          rgb: rawAns ? "0.05 0.08 0.12" : "0.48 0.52 0.58",
          leading: 4
        });
      }

      drawTextLine(`Penilaian Guru No. ${q.number}: ______ / 12 poin`, {
        font: "F1",
        size: 9,
        rgb: "0.36 0.40 0.48",
        leading: 3.5
      });
      y -= 3;
      drawRule(0.88);
    }
  }

  // Upload & Attendance reminder at the bottom (all 4 packages)
  ensureSpace(48);
  drawTextLine("Arahan Upload ke Grup Guru & Absen:", {
    font: "F2",
    size: 10,
    rgb: "0.03 0.42 0.26"
  });
  drawTextLine(
    "1. Upload file PDF hasil ini (beserta screenshot skor PG bila diminta) ke grup guru.",
    { font: "F1", size: 9.2, rgb: "0.22 0.28 0.34", leading: 3.8 }
  );
  drawTextLine(
    "2. Setelah upload, segera isi absen kehadiran di grup agar nilai segera direkap oleh guru.",
    { font: "F1", size: 9.2, rgb: "0.22 0.28 0.34", leading: 3.8 }
  );

  if (cmds.length > 0) {
    pushPage();
  }

  const totalPages = pages.length;

  // Add page footer to each page
  pages.forEach((pageCmds, i) => {
    pageCmds.push(
      `BT /F1 8.5 Tf 0.45 0.48 0.54 rg ${MARGIN_X} 26 Td (${escapePdfString(
        `UAS Bahasa Inggris - ${attempt.studentName || "Siswa"} (${attempt.studentNumber || "-"}) | ${pack.shortLabel} | Halaman ${i + 1}/${totalPages}`
      )}) Tj ET`
    );
  });

  // Assemble PDF 1.4 objects
  const objects = [];
  objects.push("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");

  const kidsRefs = [];
  for (let i = 0; i < totalPages; i++) {
    const pageObjId = 5 + i * 2;
    kidsRefs.push(`${pageObjId} 0 R`);
  }
  objects.push(`2 0 obj\n<< /Type /Pages /Kids [${kidsRefs.join(" ")}] /Count ${totalPages} >>\nendobj\n`);
  objects.push("3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n");
  objects.push("4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n");

  const encoder = new TextEncoder();
  for (let i = 0; i < totalPages; i++) {
    const pageObjId = 5 + i * 2;
    const streamObjId = pageObjId + 1;
    const streamData = pages[i].join("\n");
    const streamLen = encoder.encode(streamData).length;

    objects.push(
      `${pageObjId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${streamObjId} 0 R >>\nendobj\n`
    );
    objects.push(
      `${streamObjId} 0 obj\n<< /Length ${streamLen} >>\nstream\n${streamData}\nendstream\nendobj\n`
    );
  }

  const parts = ["%PDF-1.4\n"];
  let byteOffset = encoder.encode(parts[0]).length;
  const offsets = [0];

  for (const objStr of objects) {
    offsets.push(byteOffset);
    parts.push(objStr);
    byteOffset += encoder.encode(objStr).length;
  }

  const xrefOffset = byteOffset;
  let xref = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i < offsets.length; i++) {
    xref += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  const trailer = `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  parts.push(xref, trailer);

  return encoder.encode(parts.join(""));
}

export function buildEssayPdfFilename(attempt, pack) {
  const clean = (s) =>
    String(s || "")
      .trim()
      .replace(/[^a-zA-Z0-9_-]+/g, "_")
      .replace(/^_+|_+$/g, "")
      .slice(0, 28);
  const name = clean(attempt.studentName) || "Siswa";
  const absen = clean(attempt.studentNumber);
  const paket = clean(pack.shortLabel) || "UAS";
  return `Hasil_UAS_${name}${absen ? `_${absen}` : ""}_${paket}.pdf`;
}

export const buildResultPdfBytes = buildEssayPdfBytes;
export const buildResultPdfFilename = buildEssayPdfFilename;
