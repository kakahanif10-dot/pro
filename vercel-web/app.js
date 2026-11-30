import { GENERAL_INSTRUCTIONS, PASSAGES, QUESTIONS } from "./questions.js";
import { DEFAULT_SYNC_URL } from "./sync-config.js";

const TOTAL_QUESTIONS = 50;
const TOTAL_SECONDS = 5400; // 90 menit

const STORAGE_KEYS = {
  PROGRESS: "uas_inggris_ix_progress_v1",
  ATTEMPTS: "uas_inggris_ix_attempts_v1",
  TEACHER_ARCHIVE: "uas_inggris_ix_teacher_archive_v1",
  PREFS: "uas_inggris_ix_prefs_v1",
  SYNC_URL: "uas_inggris_ix_sync_url_v1"
};

const APPS_SCRIPT_TEMPLATE = `function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(["ID", "Waktu Submit", "Nama Siswa", "No Absen / Kelas", "Skor", "Benar", "Salah", "Kosong", "Durasi (dtk)", "TimestampMs"]);
  }
  var d = JSON.parse(e.postData.contents);
  sheet.appendRow([d.id, new Date(d.completedAtMs).toLocaleString("id-ID"), d.studentName, d.studentNumber, d.score, d.correctCount, d.wrongCount, d.unansweredCount, d.durationSeconds, d.completedAtMs]);
  return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
}
function doGet() {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  var rows = sheet.getDataRange().getValues();
  var out = [];
  for (var i = 1; i < rows.length; i++) {
    out.push({ id: String(rows[i][0]), studentName: String(rows[i][2]), studentNumber: String(rows[i][3]), score: Number(rows[i][4]), correctCount: Number(rows[i][5]), wrongCount: Number(rows[i][6]), unansweredCount: Number(rows[i][7]), durationSeconds: Number(rows[i][8]), completedAtMs: Number(rows[i][9]) });
  }
  return ContentService.createTextOutput(JSON.stringify({ submissions: out })).setMimeType(ContentService.MimeType.JSON);
}`;

function createEmptyAnswers() {
  return Array.from({ length: TOTAL_QUESTIONS }, () => "");
}

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

function sanitizeAnswers(arr) {
  return Array.from({ length: TOTAL_QUESTIONS }, (_, i) => {
    const v = typeof arr?.[i] === "string" ? arr[i].trim().toLowerCase() : "";
    return v === "a" || v === "b" || v === "c" || v === "d" ? v : "";
  });
}

function countAnswered(answers) {
  return answers.filter((v) => v === "a" || v === "b" || v === "c" || v === "d").length;
}

function calculateCorrectCount(answers) {
  let count = 0;
  for (let i = 0; i < TOTAL_QUESTIONS; i++) {
    if (answers[i] === QUESTIONS[i].correct) count++;
  }
  return count;
}

function formatTimer(sec) {
  const val = Math.trunc(Number(sec) || 0);
  const sign = val < 0 ? "-" : "";
  const abs = Math.abs(val);
  const m = String(Math.floor(abs / 60)).padStart(2, "0");
  const s = String(abs % 60).padStart(2, "0");
  return `${sign}${m}:${s}`;
}

function formatDurationId(sec) {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  if (m > 0 && s > 0) return `${m} mnt ${s} dtk`;
  if (m > 0) return `${m} menit`;
  return `${s} detik`;
}

function escapeHtml(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

const defaultProgress = {
  studentName: "",
  studentNumber: "",
  answers: createEmptyAnswers(),
  flaggedQuestions: [],
  currentQuestion: 1,
  remainingSeconds: TOTAL_SECONDS,
  status: "in_progress"
};

const storedProgress = loadJson(STORAGE_KEYS.PROGRESS, null);
const storedPrefs = loadJson(STORAGE_KEYS.PREFS, {
  textScale: 1,
  showTimer: true,
  darkTheme: false
});

function resolveInitialSyncUrl() {
  try {
    const params = new URLSearchParams(window.location.search);
    const fromQuery = (params.get("sync") || "").trim();
    if (fromQuery && /^https?:\/\//i.test(fromQuery)) {
      localStorage.setItem(STORAGE_KEYS.SYNC_URL, fromQuery);
      return fromQuery;
    }
    const saved = (localStorage.getItem(STORAGE_KEYS.SYNC_URL) || "").trim();
    if (saved) return saved;
  } catch {
    // Ignore storage/URL access errors
  }
  return (DEFAULT_SYNC_URL || "").trim();
}

const state = {
  screen: "cover", // "cover" | "quiz" | "result"
  isOnline: navigator.onLine,
  progress: storedProgress
    ? {
        ...defaultProgress,
        ...storedProgress,
        answers: sanitizeAnswers(storedProgress.answers),
        flaggedQuestions: Array.isArray(storedProgress.flaggedQuestions)
          ? storedProgress.flaggedQuestions.filter((n) => n >= 1 && n <= TOTAL_QUESTIONS)
          : []
      }
    : { ...defaultProgress },
  attempts: loadJson(STORAGE_KEYS.ATTEMPTS, []),
  teacherArchive: loadJson(STORAGE_KEYS.TEACHER_ARCHIVE, []),
  activeResultAttempt: null,
  prefs: {
    textScale: Number(storedPrefs?.textScale) || 1,
    showTimer: storedPrefs?.showTimer !== false,
    darkTheme: Boolean(storedPrefs?.darkTheme)
  },
  showInstructions: true,
  passageExpanded: true,
  mapFilter: "all", // "all" | "unanswered" | "flagged"
  modal: null, // null | "map" | "submit" | "settings" | "reset" | "teacher"
  toast: null,
  syncUrl: resolveInitialSyncUrl(),
  remoteSubmissions: [],
  teacherSearch: "",
  teacherSort: "newest", // "newest" | "arrival" | "absen" | "score"
  teacherSelectedId: null,
  teacherDetailFilter: "all", // "all" | "correct" | "wrong" | "empty"
  resultShowAllDetail: false,
  teacherShowSetup: false,
  teacherShowScript: false,
  teacherLastSyncMs: 0,
  teacherSyncError: null,
  teacherCloudPersistent: null,
  teacherCloudStorage: null,
  teacherLoading: false
};

let timerHandle = null;
let timerTickCounter = 0;
let toastHandle = null;
let teacherEventSource = null;
let teacherPollHandle = null;
const scoreChannel =
  typeof BroadcastChannel !== "undefined" ? new BroadcastChannel("uas_inggris_ix_scores") : null;

function applyThemeAndScale() {
  document.documentElement.dataset.theme = state.prefs.darkTheme ? "dark" : "light";
  document.documentElement.style.setProperty("--text-scale", String(state.prefs.textScale));
}

function showToast(msg) {
  state.toast = msg;
  renderToastOnly();
  clearTimeout(toastHandle);
  toastHandle = setTimeout(() => {
    state.toast = null;
    renderToastOnly();
  }, 3200);
}

function renderToastOnly() {
  let el = document.getElementById("app-toast");
  if (!state.toast) {
    if (el) el.remove();
    return;
  }
  if (!el) {
    el = document.createElement("div");
    el.id = "app-toast";
    el.className = "toast";
    document.body.appendChild(el);
  }
  el.textContent = state.toast;
}

function persistLocalProgress() {
  saveJson(STORAGE_KEYS.PROGRESS, state.progress);
}

function persistLocalAttempts() {
  saveJson(STORAGE_KEYS.ATTEMPTS, state.attempts);
}

function persistPrefs() {
  saveJson(STORAGE_KEYS.PREFS, state.prefs);
  applyThemeAndScale();
}

function deleteAttempt(attemptId) {
  state.attempts = state.attempts.filter((a) => a.id !== attemptId);
  persistLocalAttempts();
  render();
  showToast("Riwayat nilai dihapus dari cache browser.");
}

function isFirebaseRtdbUrl(url) {
  return /firebaseio\.com|firebasedatabase\.app/i.test(url || "");
}

function normalizeBaseUrl(url) {
  return String(url || "").trim().replace(/\/+$/, "");
}

function getEffectiveSyncUrl() {
  const configured = normalizeBaseUrl(state.syncUrl);
  if (configured) return configured;
  if (typeof window !== "undefined" && /^https?:$/i.test(window.location.protocol)) {
    return "/api/submissions";
  }
  return "";
}

function sanitizeSubmissionPayload(att) {
  const answers = sanitizeAnswers(att.answers);
  const answered = countAnswered(answers);
  const unansweredCount =
    typeof att.unansweredCount === "number"
      ? att.unansweredCount
      : Math.max(0, TOTAL_QUESTIONS - answered);
  const correctCount = Number(att.correctCount) || 0;
  const wrongCount =
    typeof att.wrongCount === "number"
      ? att.wrongCount
      : Math.max(0, TOTAL_QUESTIONS - correctCount - unansweredCount);

  return {
    id: String(att.id || `att_${Date.now()}`),
    studentName: String(att.studentName || "Siswa Kelas IX").slice(0, 80),
    studentNumber: String(att.studentNumber || "").slice(0, 30),
    answers,
    score: Number(att.score) || 0,
    correctCount,
    wrongCount,
    unansweredCount,
    durationSeconds: Number(att.durationSeconds) || 0,
    completedAtMs: Number(att.completedAtMs) || Date.now()
  };
}

async function pushSubmissionToCloud(attempt) {
  const url = getEffectiveSyncUrl();
  const payload = sanitizeSubmissionPayload(attempt);

  if (scoreChannel) {
    try {
      scoreChannel.postMessage({ type: "submission", payload });
    } catch {
      // Ignore broadcast errors
    }
  }

  if (!url || !navigator.onLine) return false;

  try {
    if (isFirebaseRtdbUrl(url)) {
      const res = await fetch(
        `${url}/uas_ix_submissions/${encodeURIComponent(payload.id)}.json`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
          keepalive: true
        }
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
    } else {
      const isSameOriginApi = url.startsWith("/");
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": isSameOriginApi ? "application/json" : "text/plain;charset=utf-8"
        },
        body: JSON.stringify(payload),
        keepalive: true
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      try {
        const meta = await res.json();
        if (typeof meta?.persistent === "boolean") {
          state.teacherCloudPersistent = meta.persistent;
          state.teacherCloudStorage = meta.storage || null;
        }
      } catch {
        // Non-JSON response ignored
      }
    }

    state.attempts = state.attempts.map((a) =>
      a.id === attempt.id ? { ...a, cloudSynced: true } : a
    );
    persistLocalAttempts();
    return true;
  } catch {
    return false;
  }
}

async function retryPendingCloudUploads() {
  const url = getEffectiveSyncUrl();
  if (!url || !navigator.onLine) return;
  const pending = state.attempts.filter((a) => !a.cloudSynced);
  for (const att of pending) {
    await pushSubmissionToCloud(att);
  }
}

function parseRemoteMapOrArray(raw) {
  if (!raw) return [];
  const items = Array.isArray(raw)
    ? raw
    : Array.isArray(raw.submissions)
      ? raw.submissions
      : typeof raw === "object"
        ? Object.entries(raw).map(([k, v]) => ({ id: k, ...(v || {}) }))
        : [];
  return items
    .filter((item) => item && item.studentName)
    .map((item) => sanitizeSubmissionPayload(item));
}

async function fetchRemoteSubmissions({ silent = false } = {}) {
  const url = getEffectiveSyncUrl();
  if (!url) {
    state.remoteSubmissions = [];
    state.teacherLastSyncMs = Date.now();
    state.teacherSyncError = null;
    updateTeacherLiveRegion();
    return;
  }

  if (!silent) {
    state.teacherLoading = true;
    updateTeacherLiveRegion();
  }

  try {
    const endpoint = isFirebaseRtdbUrl(url) ? `${url}/uas_ix_submissions.json` : url;
    const res = await fetch(endpoint, { cache: "no-store" });
    if (url === "/api/submissions" && res.status === 404) {
      state.teacherCloudStorage = "local-only";
      state.teacherCloudPersistent = false;
      state.teacherLastSyncMs = Date.now();
      state.teacherSyncError = null;
      return;
    }
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (typeof data?.persistent === "boolean") {
      state.teacherCloudPersistent = data.persistent;
      state.teacherCloudStorage = data.storage || null;
    } else if (state.syncUrl) {
      state.teacherCloudPersistent = true;
      state.teacherCloudStorage = "external";
    }
    state.remoteSubmissions = parseRemoteMapOrArray(data);
    persistTeacherArchive(state.remoteSubmissions);
    state.teacherLastSyncMs = Date.now();
    state.teacherSyncError = null;

    if (url === "/api/submissions" && state.attempts.length > 0) {
      const remoteIds = new Set(state.remoteSubmissions.map((s) => s.id));
      const missingLocal = state.attempts.filter((a) => !remoteIds.has(a.id));
      if (missingLocal.length > 0) {
        reconcileMissingLocalAttempts(missingLocal);
      }
    }
  } catch (err) {
    if (url === "/api/submissions" && !state.syncUrl) {
      state.teacherSyncError = navigator.onLine
        ? "Server sync belum merespons. Coba tekan refresh (↻)."
        : "Sedang offline. Menampilkan cache perangkat ini.";
    } else {
      state.teacherSyncError = "Gagal mengambil data cloud. Cek URL sync atau koneksi internet.";
    }
  } finally {
    state.teacherLoading = false;
    updateTeacherLiveRegion();
  }
}

function stopTeacherRealtime() {
  if (teacherEventSource) {
    teacherEventSource.close();
    teacherEventSource = null;
  }
  if (teacherPollHandle) {
    clearInterval(teacherPollHandle);
    teacherPollHandle = null;
  }
}

function startTeacherRealtime() {
  stopTeacherRealtime();
  const url = getEffectiveSyncUrl();
  if (!url) {
    state.teacherLastSyncMs = Date.now();
    return;
  }

  fetchRemoteSubmissions();

  if (isFirebaseRtdbUrl(url) && typeof EventSource !== "undefined") {
    try {
      const es = new EventSource(`${url}/uas_ix_submissions.json`);
      let currentMap = {};

      es.addEventListener("put", (evt) => {
        try {
          const parsed = JSON.parse(evt.data);
          if (parsed.path === "/") {
            currentMap = parsed.data && typeof parsed.data === "object" ? parsed.data : {};
          } else {
            const key = parsed.path.replace(/^\/+/, "");
            if (parsed.data === null) delete currentMap[key];
            else currentMap[key] = parsed.data;
          }
          state.remoteSubmissions = parseRemoteMapOrArray(currentMap);
          state.teacherLastSyncMs = Date.now();
          state.teacherSyncError = null;
          updateTeacherLiveRegion();
        } catch {
          // Ignore malformed SSE chunk
        }
      });

      es.addEventListener("patch", (evt) => {
        try {
          const parsed = JSON.parse(evt.data);
          if (parsed.data && typeof parsed.data === "object") {
            currentMap = { ...currentMap, ...parsed.data };
            state.remoteSubmissions = parseRemoteMapOrArray(currentMap);
            state.teacherLastSyncMs = Date.now();
            state.teacherSyncError = null;
            updateTeacherLiveRegion();
          }
        } catch {
          // Ignore malformed patch
        }
      });

      es.onerror = () => {
        if (!teacherPollHandle) {
          teacherPollHandle = setInterval(() => {
            if (state.modal === "teacher") fetchRemoteSubmissions({ silent: true });
          }, 2500);
        }
      };

      teacherEventSource = es;
    } catch {
      teacherPollHandle = setInterval(() => {
        if (state.modal === "teacher") fetchRemoteSubmissions({ silent: true });
      }, 2500);
    }
  } else {
    teacherPollHandle = setInterval(() => {
      if (state.modal === "teacher") fetchRemoteSubmissions({ silent: true });
    }, 2500);
  }
}

function openTeacherPortal() {
  state.modal = "teacher";
  state.teacherSelectedId = null;
  state.teacherDetailFilter = "all";
  render();
  retryPendingCloudUploads();
  startTeacherRealtime();
}

function closeModal() {
  if (state.modal === "teacher") {
    stopTeacherRealtime();
    state.teacherSelectedId = null;
  }
  state.modal = null;
  render();
}

function startTimer() {
  stopTimer();
  timerTickCounter = 0;
  timerHandle = setInterval(() => {
    if (state.screen !== "quiz" || state.progress.status !== "in_progress") {
      stopTimer();
      return;
    }
    state.progress.remainingSeconds -= 1;
    timerTickCounter += 1;
    const timerEl = document.getElementById("quiz-timer-text");
    const pillEl = document.getElementById("quiz-timer-pill");
    if (timerEl) timerEl.textContent = formatTimer(state.progress.remainingSeconds);
    if (pillEl) {
      if (state.progress.remainingSeconds < 0) {
        pillEl.classList.add("overtime");
        pillEl.classList.remove("urgent");
      } else if (state.progress.remainingSeconds <= 300) {
        pillEl.classList.add("urgent");
        pillEl.classList.remove("overtime");
      } else {
        pillEl.classList.remove("urgent", "overtime");
      }
    }
    if (timerTickCounter % 10 === 0) {
      persistLocalProgress();
    }
  }, 1000);
}

function stopTimer() {
  if (timerHandle) {
    clearInterval(timerHandle);
    timerHandle = null;
  }
}

function startOrResumeExam() {
  const safeName = (state.progress.studentName || "").trim();
  if (!safeName) {
    showToast("Tulis nama lengkap kamu terlebih dahulu ya!");
    const nameEl = document.getElementById("input-student-name");
    if (nameEl) {
      nameEl.focus();
      nameEl.style.borderColor = "var(--coral)";
    }
    return;
  }

  if (state.progress.status === "completed") {
    startFreshExam();
    return;
  }
  state.screen = "quiz";
  state.modal = null;
  state.passageExpanded = true;
  persistLocalProgress();
  startTimer();
  render();
}

function startFreshExam() {
  state.progress = {
    ...state.progress,
    answers: createEmptyAnswers(),
    flaggedQuestions: [],
    currentQuestion: 1,
    remainingSeconds: TOTAL_SECONDS,
    status: "in_progress"
  };
  state.screen = "quiz";
  state.modal = null;
  state.passageExpanded = true;
  persistLocalProgress();
  startTimer();
  render();
}

function selectAnswer(questionNumber, optionCode) {
  state.progress.answers[questionNumber - 1] = optionCode;
  state.progress.status = "in_progress";
  persistLocalProgress();
  render();
}

function toggleFlag(questionNumber) {
  const set = new Set(state.progress.flaggedQuestions);
  if (set.has(questionNumber)) set.delete(questionNumber);
  else set.add(questionNumber);
  state.progress.flaggedQuestions = [...set].sort((a, b) => a - b);
  persistLocalProgress();
  render();
}

function goToQuestion(num) {
  const target = Math.min(TOTAL_QUESTIONS, Math.max(1, num));
  state.progress.currentQuestion = target;
  state.passageExpanded = true;
  persistLocalProgress();
  render();
  const activePill = document.querySelector(`.q-pill[data-num="${target}"]`);
  if (activePill) {
    activePill.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }
}

function submitExam() {
  stopTimer();
  const answers = sanitizeAnswers(state.progress.answers);
  const answeredCount = countAnswered(answers);
  const unansweredCount = Math.max(0, TOTAL_QUESTIONS - answeredCount);
  const correctCount = calculateCorrectCount(answers);
  const wrongCount = Math.max(0, TOTAL_QUESTIONS - correctCount - unansweredCount);
  const score = correctCount * 2;
  const durationSeconds = Math.max(0, TOTAL_SECONDS - state.progress.remainingSeconds);
  const safeName = (state.progress.studentName || "").trim() || "Siswa Kelas IX";
  const safeNumber = (state.progress.studentNumber || "").trim();

  const attempt = {
    id: `att_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    studentName: safeName.slice(0, 80),
    studentNumber: safeNumber.slice(0, 30),
    answers,
    correctCount,
    wrongCount,
    unansweredCount,
    score,
    durationSeconds,
    completedAtMs: Date.now(),
    cloudSynced: false
  };

  state.progress.status = "completed";
  state.progress.studentName = attempt.studentName;
  persistLocalProgress();

  state.attempts = [attempt, ...state.attempts];
  persistLocalAttempts();

  state.activeResultAttempt = attempt;
  state.modal = null;
  state.screen = "result";

  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
  pushSubmissionToCloud(attempt);
}

function renderCacheBadge() {
  return state.isOnline
    ? `<span class="sync-badge synced">Cache Browser Aktif</span>`
    : `<span class="sync-badge offline">Mode Offline</span>`;
}

function renderCover() {
  const answeredCount = countAnswered(state.progress.answers);
  const hasDraft = state.progress.status === "in_progress" && answeredCount > 0;
  const firstName = (state.progress.studentName || "").trim().split(/\s+/)[0];

  return `
    <header class="topbar">
      <div class="topbar-inner">
        <div class="topbar-left">
          <span class="brand-dot" aria-hidden="true">📘</span>
          <div style="min-width:0;">
            <h1 class="topbar-title">UAS Inggris IX</h1>
            <div class="topbar-sub">SMPIT Bina Salam • Offline Ready</div>
          </div>
        </div>
        <div class="topbar-actions">
          ${renderCacheBadge()}
          <button class="icon-btn" id="btn-open-settings" aria-label="Pengaturan Tampilan" title="Pengaturan">⚙️</button>
        </div>
      </div>
    </header>

    <main class="main-content">
      <section class="hero-white-card">
        <div class="hero-ribbon"></div>
        <span class="hero-kicker">✨ KELAS IX / FASE D • SEMESTER GANJIL</span>
        <h2 class="hero-title">${firstName ? `Semangat Ujian, ${escapeHtml(firstName)}! 👋` : "Ujian Akhir Semester Bahasa Inggris"}</h2>
        <p class="hero-sub">SMPIT Bina Salam • Tahun Ajaran 2026/2027 • Kerjakan dengan tenang dan teliti. Progres tersimpan otomatis di cache browser tanpa perlu login.</p>
        <div class="chip-row">
          <span class="pastel-chip sky">📝 50 Pilihan Ganda</span>
          <span class="pastel-chip amber">⏱️ 90 Menit</span>
          <span class="pastel-chip mint">🎯 2 Poin / Soal</span>
          <button type="button" class="pastel-chip coral pastel-chip-btn" id="btn-teacher-portal">💾 Simpan Otomatis</button>
        </div>
      </section>

      <section class="card">
        <h3 class="card-title">Identitas Peserta</h3>
        <div class="field-group">
          <label class="field-label" for="input-student-name">Nama Lengkap</label>
          <input class="input" id="input-student-name" type="text" maxlength="80" placeholder="Tulis nama lengkap kamu" value="${escapeHtml(state.progress.studentName)}" />
        </div>
        <div class="field-group">
          <label class="field-label" for="input-student-number">No. Absen / Kelas</label>
          <input class="input" id="input-student-number" type="text" maxlength="30" placeholder="Contoh: 14 / IX-A" value="${escapeHtml(state.progress.studentNumber)}" />
        </div>

        ${
          hasDraft
            ? `
            <div class="progress-box">
              <div style="display:flex;justify-content:space-between;font-size:13px;font-weight:700;">
                <span>Progres Terakhir</span>
                <span style="color:${state.progress.remainingSeconds < 0 ? "#dc2626" : "var(--sky)"};">${answeredCount} / 50 Soal • ${formatTimer(state.progress.remainingSeconds)}</span>
              </div>
              <div class="progress-track">
                <div class="progress-fill" style="width:${(answeredCount / TOTAL_QUESTIONS) * 100}%"></div>
              </div>
            </div>
          `
            : ""
        }

        <button class="btn btn-primary" id="btn-start-exam">
          ${hasDraft ? `Lanjutkan Ujian (${answeredCount}/50)` : "Mulai Mengerjakan Soal"}
        </button>

        ${
          hasDraft
            ? `<button class="btn btn-outline" id="btn-ask-reset" style="margin-top:10px;">Mulai Ulang dari Nomor 1</button>`
            : ""
        }
      </section>

      <section class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;cursor:pointer;" id="btn-toggle-instructions">
          <h3 class="card-title" style="margin:0;">Petunjuk Umum</h3>
          <span style="font-size:13px;font-weight:700;color:var(--sky);">${state.showInstructions ? "Tutup" : "Buka"}</span>
        </div>
        ${
          state.showInstructions
            ? `
            <div class="instruction-list" style="margin-top:14px;">
              ${GENERAL_INSTRUCTIONS.map(
                (item, idx) => `
                <div class="instruction-item">
                  <span class="instruction-num c${(idx % 4) + 1}">${idx + 1}</span>
                  <span>${escapeHtml(item)}</span>
                </div>
              `
              ).join("")}
            </div>
          `
            : ""
        }
      </section>

      <section class="card">
        <h3 class="card-title">Riwayat Nilai Kamu</h3>
        ${
          state.attempts.length === 0
            ? `<p style="margin:0;font-size:13.5px;color:var(--ink-muted);line-height:1.5;">Belum ada riwayat ujian. Setelah menyelesaikan seluruh 50 soal, skormu akan otomatis tercatat di cache browser.</p>`
            : `
            <div style="display:flex;flex-direction:column;gap:10px;">
              ${state.attempts
                .map((att) => {
                  const pass = att.score >= 70;
                  const dt = new Date(att.completedAtMs || Date.now()).toLocaleString("id-ID", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit"
                  });
                  return `
                  <div style="display:flex;align-items:center;gap:8px;">
                    <button class="history-item" data-open-attempt="${escapeHtml(att.id)}">
                      <span class="score-pill ${pass ? "pass" : "warn"}">${att.score}</span>
                      <div style="flex:1;min-width:0;">
                        <div style="font-weight:700;font-size:14.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(att.studentName || "Siswa Kelas IX")}</div>
                        <div style="font-size:12.5px;font-weight:700;color:${pass ? "var(--mint)" : "var(--amber)"};">${att.correctCount}/50 Benar • ${formatDurationId(att.durationSeconds)}</div>
                        <div style="font-size:11.5px;color:var(--ink-muted);">${escapeHtml(dt)}</div>
                      </div>
                    </button>
                    <button class="icon-btn" data-delete-attempt="${escapeHtml(att.id)}" aria-label="Hapus riwayat" title="Hapus">🗑️</button>
                  </div>
                `;
                })
                .join("")}
            </div>
          `
        }
      </section>
    </main>
  `;
}

function renderQuiz() {
  const num = Math.min(TOTAL_QUESTIONS, Math.max(1, Number(state.progress.currentQuestion) || 1));
  const q = QUESTIONS[num - 1];
  const passage = q.passageId ? PASSAGES[q.passageId] : null;
  const selected = state.progress.answers[num - 1];
  const isFlagged = state.progress.flaggedQuestions.includes(num);
  const answeredCount = countAnswered(state.progress.answers);

  return `
    <header class="topbar">
      <div class="topbar-inner">
        <div class="topbar-left">
          <button class="icon-btn" id="btn-exit-quiz" aria-label="Kembali ke Beranda">←</button>
          ${
            state.prefs.showTimer
              ? `<span class="timer-pill ${state.progress.remainingSeconds < 0 ? "overtime" : state.progress.remainingSeconds <= 300 ? "urgent" : ""}" id="quiz-timer-pill">⏱ <span id="quiz-timer-text">${formatTimer(state.progress.remainingSeconds)}</span></span>`
              : ""
          }
          ${renderCacheBadge()}
        </div>
        <div class="topbar-actions">
          <button class="icon-btn" id="btn-open-map" aria-label="Peta 50 Soal" title="Daftar 50 Soal">⊞</button>
        </div>
      </div>
    </header>

    <div class="quiz-strip-wrap">
      <div class="quiz-strip-inner">
        <div class="quiz-strip-meta">
          <span style="color:var(--sky);">Soal ${num} dari ${TOTAL_QUESTIONS}</span>
          <span style="color:var(--ink-muted);">${answeredCount}/50 Terjawab</span>
        </div>
        <div style="padding:0 14px;">
          <div class="progress-track" style="margin-top:0;height:6px;">
            <div class="progress-fill" style="width:${(answeredCount / TOTAL_QUESTIONS) * 100}%"></div>
          </div>
        </div>
        <div class="quiz-strip-scroll">
          ${QUESTIONS.map((item) => {
            const ans = state.progress.answers[item.number - 1];
            const flg = state.progress.flaggedQuestions.includes(item.number);
            const cls = [
              "q-pill",
              item.number === num ? "active" : flg ? "flagged" : ans ? "answered" : ""
            ].join(" ");
            return `<button class="${cls}" data-num="${item.number}">${item.number}</button>`;
          }).join("")}
        </div>
      </div>
    </div>

    <main class="main-content has-bottom-bar">
      ${
        passage
          ? `
          <section class="passage-card">
            <button class="passage-header" id="btn-toggle-passage">
              <div>
                <div style="font-size:13.5px;font-weight:700;">📖 ${escapeHtml(passage.instruction)}</div>
                <div style="font-size:11.5px;opacity:0.85;">${state.passageExpanded ? "Ketuk untuk sembunyikan teks" : `Ketuk untuk baca ${escapeHtml(passage.title)}`}</div>
              </div>
              <span style="font-weight:700;">${state.passageExpanded ? "▲" : "▼"}</span>
            </button>
            ${
              state.passageExpanded
                ? `<div class="passage-body">${passage.header ? `<strong style="display:block;margin-bottom:6px;color:var(--sky);">${escapeHtml(passage.header)}</strong>` : ""}${escapeHtml(passage.body)}</div>`
                : ""
            }
          </section>
        `
          : ""
      }

      <section class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <span class="pastel-chip sky" style="padding:4px 10px;">Pertanyaan #${num}</span>
            ${q.chapter ? `<span class="pastel-chip mint" style="padding:4px 10px;">${escapeHtml(q.chapter)}</span>` : ""}
          </div>
          ${isFlagged ? `<span class="pastel-chip amber" style="padding:4px 10px;">⚑ Ragu-ragu</span>` : ""}
        </div>
        <p class="question-prompt">${num}. ${escapeHtml(q.prompt)}</p>
      </section>

      <section class="options-stack">
        ${["a", "b", "c", "d"]
          .map((code) => {
            const isSel = selected === code;
            const upper = code.toUpperCase();
            return `
            <button class="option-btn ${isSel ? "selected" : ""}" data-option="${code}">
              <span class="option-badge">${isSel ? "✓" : upper}</span>
              <span class="option-text">${upper}. ${escapeHtml(q.options[code])}</span>
            </button>
          `;
          })
          .join("")}
      </section>
    </main>

    <footer class="bottom-bar">
      <div class="bottom-bar-inner">
        ${
          answeredCount === TOTAL_QUESTIONS
            ? `<button class="ready-banner" id="btn-ready-submit">🎉 Seluruh 50 soal terjawab! Ketuk untuk lihat skor</button>`
            : ""
        }
        <div class="bottom-nav-row">
          <button class="btn btn-outline" id="btn-prev-q" ${num <= 1 ? "disabled" : ""}>← Kembali</button>
          <button class="btn ${isFlagged ? "btn-amber" : "btn-outline"}" id="btn-flag-q" style="width:auto;padding:12px 14px;">⚑ Ragu</button>
          ${
            num < TOTAL_QUESTIONS
              ? `<button class="btn btn-primary" id="btn-next-q">Lanjut →</button>`
              : `<button class="btn btn-mint" id="btn-finish-q">✓ Selesai</button>`
          }
        </div>
      </div>
    </footer>
  `;
}

function renderResult() {
  const att = state.activeResultAttempt;
  if (!att) {
    state.screen = "cover";
    return renderCover();
  }

  const answeredCount = countAnswered(att.answers);
  const unanswered = TOTAL_QUESTIONS - answeredCount;
  const wrong = Math.max(0, TOTAL_QUESTIONS - att.correctCount - unanswered);
  const predicate =
    att.score >= 90
      ? "Luar Biasa! (Predikat A)"
      : att.score >= 75
        ? "Bagus Sekali! (Predikat B)"
        : att.score >= 60
          ? "Cukup Baik (Predikat C)"
          : "Tetap Semangat Latihan!";

  const dt = new Date(att.completedAtMs || Date.now()).toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });

  return `
    <header class="topbar">
      <div class="topbar-inner">
        <div class="topbar-left">
          <button class="icon-btn" id="btn-result-home" aria-label="Beranda">←</button>
          <h1 class="topbar-title">Hasil Ujian Kamu</h1>
        </div>
        <div class="topbar-actions">
          ${renderCacheBadge()}
        </div>
      </div>
    </header>

    <main class="main-content">
      <section class="score-white-hero">
        <div class="hero-ribbon"></div>
        <span class="ss-exam-tag">BUKTI HASIL UAS BAHASA INGGRIS • KELAS IX</span>
        <span class="pastel-chip mint">🏆 ${predicate}</span>

        <div class="score-circle">
          <span class="score-big">${att.score}</span>
          <span style="font-size:13px;font-weight:700;color:var(--ink-muted);">dari 100</span>
        </div>

        <div class="ss-identity-box">
          <div class="ss-row">
            <span class="ss-label">Nama Siswa</span>
            <span class="ss-val">${escapeHtml(att.studentName || "Siswa Kelas IX")}</span>
          </div>
          <div class="ss-row">
            <span class="ss-label">No. Absen / Kelas</span>
            <span class="ss-val">${att.studentNumber ? escapeHtml(att.studentNumber) : "—"}</span>
          </div>
          <div class="ss-row">
            <span class="ss-label">Waktu Selesai</span>
            <span class="ss-val">${escapeHtml(dt)}</span>
          </div>
        </div>

        <div class="stats-grid">
          <div class="stat-box s1"><div class="stat-val">${att.correctCount}</div><div class="stat-lbl">Benar</div></div>
          <div class="stat-box s2"><div class="stat-val">${wrong}</div><div class="stat-lbl">Salah</div></div>
          <div class="stat-box s3"><div class="stat-val">${unanswered}</div><div class="stat-lbl">Kosong</div></div>
          <div class="stat-box s4"><div class="stat-val">${formatTimer(att.durationSeconds)}</div><div class="stat-lbl">Durasi</div></div>
        </div>

        <p class="ss-hint">📸 Silakan screenshot kartu ini sebagai bukti nilai ke guru.</p>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
          <button class="btn btn-outline" id="btn-result-cover">Beranda</button>
          <button class="btn btn-primary" id="btn-result-retake">Kerjakan Lagi</button>
        </div>
      </section>

      <section class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
          <div>
            <h3 class="card-title" style="margin-bottom:2px;">Rekap Jawabanmu (1–50)</h3>
            <p style="margin:0;font-size:12.5px;color:var(--ink-muted);">Ringkasan pilihan yang kamu kirim pada ujian ini.</p>
          </div>
          <button type="button" class="btn-mini-view" id="btn-toggle-result-detail">
            ${state.resultShowAllDetail ? "Tutup Detail 1–50" : "📋 View All Pilihan (1–50)"}
          </button>
        </div>
        <div class="student-recap-grid">
          ${QUESTIONS.map((q) => {
            const chosen = att.answers[q.number - 1];
            return `<div class="recap-cell ${chosen ? "filled" : "empty"}">${q.number}. ${chosen ? chosen.toUpperCase() : "—"}</div>`;
          }).join("")}
        </div>
        ${
          state.resultShowAllDetail
            ? `
            <div class="recap-detail-list">
              ${QUESTIONS.map((q) => {
                const chosen = att.answers[q.number - 1];
                const chosenText = chosen ? `${chosen.toUpperCase()}. ${q.options[chosen]}` : "Tidak dijawab (Kosong)";
                return `
                  <div class="recap-detail-item">
                    <div class="recap-detail-head">
                      <span style="color:var(--ink);">Soal #${q.number}</span>
                      <span class="pastel-chip ${chosen ? "sky" : "amber"}" style="padding:2px 8px;font-size:11px;">${chosen ? `Dipilih: ${chosen.toUpperCase()}` : "Kosong"}</span>
                    </div>
                    <div class="recap-detail-prompt">${escapeHtml(q.prompt)}</div>
                    <div class="recap-detail-choice" style="color:${chosen ? "var(--sky)" : "var(--ink-muted)"};">${escapeHtml(chosenText)}</div>
                  </div>
                `;
              }).join("")}
            </div>
          `
            : ""
        }
      </section>
    </main>
  `;
}

function renderModal() {
  if (!state.modal) return "";

  if (state.modal === "map") {
    const num = Number(state.progress.currentQuestion) || 1;
    const answeredCount = countAnswered(state.progress.answers);
    const list = QUESTIONS.filter((q) => {
      if (state.mapFilter === "unanswered") return !state.progress.answers[q.number - 1];
      if (state.mapFilter === "flagged") return state.progress.flaggedQuestions.includes(q.number);
      return true;
    });

    return `
      <div class="backdrop" id="modal-backdrop">
        <div class="sheet" role="dialog" aria-modal="true" aria-label="Peta 50 Soal">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <div>
              <h3 class="card-title" style="margin:0;">Peta 50 Soal</h3>
              <span style="font-size:12.5px;color:var(--ink-muted);">${answeredCount}/50 Terjawab • ${state.progress.flaggedQuestions.length} Ragu-ragu</span>
            </div>
            <button class="btn btn-mint" id="btn-sheet-submit" style="width:auto;min-height:40px;padding:8px 14px;font-size:13px;">Kumpulkan</button>
          </div>
          <div class="filter-row">
            <button class="filter-chip ${state.mapFilter === "all" ? "active" : ""}" data-mfilter="all">Semua (50)</button>
            <button class="filter-chip ${state.mapFilter === "unanswered" ? "active" : ""}" data-mfilter="unanswered">Belum Dijawab</button>
            <button class="filter-chip ${state.mapFilter === "flagged" ? "active" : ""}" data-mfilter="flagged">Ragu-ragu</button>
          </div>
          <div class="grid-5">
            ${
              list.length === 0
                ? `<div style="grid-column:1/-1;text-align:center;padding:24px;color:var(--ink-muted);font-size:13.5px;">Tidak ada soal pada kategori ini.</div>`
                : list
                    .map((q) => {
                      const ans = state.progress.answers[q.number - 1];
                      const flg = state.progress.flaggedQuestions.includes(q.number);
                      const cls = [
                        "map-cell",
                        flg ? "flagged" : ans ? "answered" : "",
                        q.number === num ? "current" : ""
                      ].join(" ");
                      return `<button class="${cls}" data-map-jump="${q.number}">${ans ? `${q.number}.${ans}` : q.number}</button>`;
                    })
                    .join("")
            }
          </div>
        </div>
      </div>
    `;
  }

  if (state.modal === "submit") {
    const answeredCount = countAnswered(state.progress.answers);
    const unanswered = TOTAL_QUESTIONS - answeredCount;
    const firstEmptyIdx = state.progress.answers.findIndex((a) => !a);
    const firstEmptyNum = firstEmptyIdx >= 0 ? firstEmptyIdx + 1 : null;

    return `
      <div class="backdrop center" id="modal-backdrop">
        <div class="dialog" role="dialog" aria-modal="true">
          <h3 class="card-title" style="margin:0;">
            ${unanswered === 0 ? "Kumpulkan Semua 50 Jawaban?" : `Masih Ada ${unanswered} Soal Kosong`}
          </h3>
          <p style="margin:0;font-size:14px;line-height:1.5;color:var(--ink-muted);">
            ${
              unanswered === 0
                ? "Seluruh 50 soal telah terjawab. Skor akhirmu akan langsung muncul setelah dikumpulkan."
                : `Kamu baru menjawab ${answeredCount} dari 50 soal. Sebaiknya lengkapi seluruh soal sebelum mengumpulkan.`
            }
          </p>
          <div style="display:flex;gap:10px;justify-content:flex-end;">
            ${
              firstEmptyNum
                ? `<button class="btn btn-outline" id="btn-jump-empty" data-empty="${firstEmptyNum}">Ke Soal #${firstEmptyNum}</button>`
                : `<button class="btn btn-outline" id="btn-close-modal">Periksa Lagi</button>`
            }
            <button class="btn btn-mint" id="btn-confirm-submit">${unanswered === 0 ? "Lihat Skor" : "Tetap Kumpulkan"}</button>
          </div>
        </div>
      </div>
    `;
  }

  if (state.modal === "settings") {
    return `
      <div class="backdrop center" id="modal-backdrop">
        <div class="dialog" role="dialog" aria-modal="true">
          <h3 class="card-title" style="margin:0;">Pengaturan Tampilan</h3>
          <div>
            <div style="display:flex;justify-content:space-between;font-size:13.5px;font-weight:600;margin-bottom:6px;">
              <span>Ukuran Teks Soal</span>
              <span id="label-text-scale" style="color:var(--sky);">${Math.round(state.prefs.textScale * 100)}%</span>
            </div>
            <input type="range" id="range-text-scale" min="0.9" max="1.3" step="0.1" value="${state.prefs.textScale}" style="width:100%;" />
          </div>
          <label style="display:flex;justify-content:space-between;align-items:center;font-size:14px;font-weight:600;cursor:pointer;">
            <span>Tampilkan Timer 90 Menit</span>
            <input type="checkbox" id="chk-show-timer" ${state.prefs.showTimer ? "checked" : ""} />
          </label>
          <label style="display:flex;justify-content:space-between;align-items:center;font-size:14px;font-weight:600;cursor:pointer;">
            <span>Mode Gelap (Dark Mode)</span>
            <input type="checkbox" id="chk-dark-theme" ${state.prefs.darkTheme ? "checked" : ""} />
          </label>
          <button class="btn btn-primary" id="btn-close-modal">Tutup</button>
        </div>
      </div>
    `;
  }

  if (state.modal === "reset") {
    return `
      <div class="backdrop center" id="modal-backdrop">
        <div class="dialog" role="dialog" aria-modal="true">
          <h3 class="card-title" style="margin:0;">Mulai Ulang Ujian?</h3>
          <p style="margin:0;font-size:14px;line-height:1.5;color:var(--ink-muted);">
            Semua jawaban sementara pada sesi ini akan dihapus dan waktu direset ke 90 menit.
          </p>
          <div style="display:flex;gap:10px;">
            <button class="btn btn-outline" id="btn-close-modal">Batal</button>
            <button class="btn btn-danger-outline" id="btn-confirm-reset">Reset & Mulai</button>
          </div>
        </div>
      </div>
    `;
  }

  if (state.modal === "teacher") {
    const selectedStudent = state.teacherSelectedId
      ? getMergedTeacherSubmissions().find((s) => s.id === state.teacherSelectedId)
      : null;

    if (selectedStudent) {
      return `
        <div class="backdrop" id="modal-backdrop">
          <div class="sheet teacher-sheet" role="dialog" aria-modal="true" aria-label="Detail Recap Jawaban 1-50">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
              <div style="display:flex;align-items:center;gap:8px;min-width:0;">
                <button class="icon-btn" id="btn-teacher-back-list" aria-label="Kembali ke Daftar">←</button>
                <div style="min-width:0;">
                  <h3 class="card-title" style="margin:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                    #${selectedStudent.arrivalRank} ${escapeHtml(selectedStudent.studentName)}
                  </h3>
                  <div style="font-size:11.5px;color:var(--ink-muted);">
                    ${selectedStudent.studentNumber ? `${escapeHtml(selectedStudent.studentNumber)} • ` : ""}Skor ${selectedStudent.score}/100 (${selectedStudent.correctCount} B / ${selectedStudent.wrongCount} S / ${selectedStudent.unansweredCount} K)
                  </div>
                </div>
              </div>
              <button class="icon-btn" id="btn-close-modal" title="Tutup" aria-label="Tutup">✕</button>
            </div>

            <div class="filter-row" style="flex-shrink:0;">
              <button class="filter-chip ${state.teacherDetailFilter === "all" ? "active" : ""}" data-tdfilter="all">Semua (50)</button>
              <button class="filter-chip ${state.teacherDetailFilter === "correct" ? "active" : ""}" data-tdfilter="correct">Benar (${selectedStudent.correctCount})</button>
              <button class="filter-chip ${state.teacherDetailFilter === "wrong" ? "active" : ""}" data-tdfilter="wrong">Salah (${selectedStudent.wrongCount})</button>
              <button class="filter-chip ${state.teacherDetailFilter === "empty" ? "active" : ""}" data-tdfilter="empty">Kosong (${selectedStudent.unansweredCount})</button>
            </div>

            <div class="teacher-scroll">
              ${renderTeacherStudentRecapBody(selectedStudent)}
            </div>
          </div>
        </div>
      `;
    }

    const hasCloud = Boolean(getEffectiveSyncUrl()) && state.teacherCloudStorage !== "local-only";

    return `
      <div class="backdrop" id="modal-backdrop">
        <div class="sheet teacher-sheet" role="dialog" aria-modal="true" aria-label="Panel Nilai Realtime Guru">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <div style="min-width:0;">
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                <h3 class="card-title" style="margin:0;">Live Nilai Siswa (Guru)</h3>
                <span class="live-pill ${hasCloud ? "" : "local"}" id="teacher-live-pill">
                  <span class="live-dot"></span>
                  ${hasCloud ? "LIVE CLOUD" : "LOKAL"}
                </span>
              </div>
              <div id="teacher-sync-meta" style="font-size:11.5px;color:var(--ink-muted);margin-top:2px;">
                ${formatTeacherSyncStatus()}
              </div>
            </div>
            <div style="display:flex;gap:6px;flex-shrink:0;">
              <button class="btn btn-outline" id="btn-export-csv" style="width:auto;min-height:40px;padding:0 12px;font-size:12px;" title="Export CSV">📥 CSV</button>
              <button class="icon-btn" id="btn-teacher-refresh" title="Refresh Nilai" aria-label="Refresh">↻</button>
              <button class="icon-btn" id="btn-close-modal" title="Tutup" aria-label="Tutup">✕</button>
            </div>
          </div>

          <input class="input" id="input-teacher-search" type="search" placeholder="Cari nama atau no. absen (mis. 15)..." value="${escapeHtml(state.teacherSearch)}" style="height:42px;font-size:13.5px;flex-shrink:0;" />

          <div class="filter-row" style="flex-shrink:0;">
            <button class="filter-chip ${state.teacherSort === "newest" ? "active" : ""}" data-tsort="newest">Terbaru</button>
            <button class="filter-chip ${state.teacherSort === "arrival" ? "active" : ""}" data-tsort="arrival">Urutan Submit (#1)</button>
            <button class="filter-chip ${state.teacherSort === "absen" ? "active" : ""}" data-tsort="absen">No. Absen</button>
            <button class="filter-chip ${state.teacherSort === "score" ? "active" : ""}" data-tsort="score">Nilai Tertinggi</button>
          </div>

          <div class="teacher-scroll" id="teacher-live-body">
            ${renderTeacherLiveBody()}
          </div>
        </div>
      </div>
    `;
  }

  return "";
}

function persistTeacherArchive(items) {
  if (!Array.isArray(items) || items.length === 0) return;
  const byId = new Map();
  for (const oldItem of state.teacherArchive) {
    const clean = sanitizeSubmissionPayload(oldItem);
    byId.set(clean.id, clean);
  }
  for (const newItem of items) {
    const clean = sanitizeSubmissionPayload(newItem);
    byId.set(clean.id, clean);
  }
  state.teacherArchive = [...byId.values()];
  saveJson(STORAGE_KEYS.TEACHER_ARCHIVE, state.teacherArchive);
}

let reconcilingMissing = false;
async function reconcileMissingLocalAttempts(missingList) {
  if (reconcilingMissing || !navigator.onLine || !missingList.length) return;
  reconcilingMissing = true;
  try {
    for (const att of missingList) {
      await pushSubmissionToCloud(att);
    }
  } finally {
    reconcilingMissing = false;
  }
}

function getMergedTeacherSubmissions() {
  const byId = new Map();
  for (const archivedAtt of state.teacherArchive) {
    const clean = sanitizeSubmissionPayload(archivedAtt);
    byId.set(clean.id, clean);
  }
  for (const localAtt of state.attempts) {
    const clean = sanitizeSubmissionPayload(localAtt);
    byId.set(clean.id, clean);
  }
  for (const remoteAtt of state.remoteSubmissions) {
    const clean = sanitizeSubmissionPayload(remoteAtt);
    byId.set(clean.id, clean);
  }

  // Arrival rank strictly based on earliest submission timestamp
  const chronological = [...byId.values()].sort(
    (a, b) => (a.completedAtMs || 0) - (b.completedAtMs || 0)
  );
  return chronological.map((item, idx) => ({
    ...item,
    arrivalRank: idx + 1
  }));
}

function extractLeadingNumber(str) {
  const m = String(str || "").match(/\d+/);
  return m ? Number(m[0]) : 999999;
}

function formatTeacherSyncStatus() {
  const timeStr = state.teacherLastSyncMs
    ? new Date(state.teacherLastSyncMs).toLocaleTimeString("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
      })
    : "--:--:--";
  if (state.teacherLoading) return "Menyinkronkan data nilai...";
  if (state.teacherSyncError) return state.teacherSyncError;
  if (!getEffectiveSyncUrl() || state.teacherCloudStorage === "local-only") {
    return `Menampilkan cache perangkat ini • Update ${timeStr}`;
  }
  if (state.teacherCloudStorage === "memory") {
    return `Cloud Vercel Aktif • Update terakhir ${timeStr}`;
  }
  return `Presisi Realtime aktif • Update terakhir ${timeStr}`;
}

function renderTeacherLiveBody() {
  const all = getMergedTeacherSubmissions();
  const count = all.length;
  const avg = count ? Math.round(all.reduce((s, a) => s + a.score, 0) / count) : 0;
  const maxScore = count ? Math.max(...all.map((a) => a.score)) : 0;
  const firstSubmitter = count ? all[0] : null;
  const firstLabel = firstSubmitter
    ? firstSubmitter.studentNumber
      ? firstSubmitter.studentNumber.split("/")[0].trim()
      : firstSubmitter.studentName.split(/\s+/)[0]
    : "—";

  const query = state.teacherSearch.trim().toLowerCase();
  let filtered = all.filter((item) => {
    if (!query) return true;
    return (
      item.studentName.toLowerCase().includes(query) ||
      item.studentNumber.toLowerCase().includes(query)
    );
  });

  if (state.teacherSort === "newest") {
    filtered = [...filtered].sort((a, b) => b.completedAtMs - a.completedAtMs);
  } else if (state.teacherSort === "arrival") {
    filtered = [...filtered].sort((a, b) => a.arrivalRank - b.arrivalRank);
  } else if (state.teacherSort === "absen") {
    filtered = [...filtered].sort(
      (a, b) => extractLeadingNumber(a.studentNumber) - extractLeadingNumber(b.studentNumber)
    );
  } else if (state.teacherSort === "score") {
    filtered = [...filtered].sort(
      (a, b) => b.score - a.score || a.arrivalRank - b.arrivalRank
    );
  }

  return `
    <div class="teacher-stats-grid">
      <div class="stat-box s1"><div class="stat-val">${count}</div><div class="stat-lbl">Masuk</div></div>
      <div class="stat-box s4"><div class="stat-val">${avg}</div><div class="stat-lbl">Rata-rata</div></div>
      <div class="stat-box s3"><div class="stat-val">${maxScore}</div><div class="stat-lbl">Tertinggi</div></div>
      <div class="stat-box s2"><div class="stat-val" style="font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(firstLabel)}</div><div class="stat-lbl">#1 Tercepat</div></div>
    </div>

    ${
      filtered.length === 0
        ? `<div style="text-align:center;padding:24px 12px;color:var(--ink-muted);font-size:13.5px;">
            ${count === 0 ? "Belum ada murid yang submit ujian. Saat murid pertama selesai (misalnya absen 15), namanya akan langsung muncul di sini dengan badge #1." : "Tidak ada murid yang cocok dengan pencarian."}
           </div>`
        : filtered
            .map((item) => {
              const pass = item.score >= 70;
              const timeExact = new Date(item.completedAtMs).toLocaleTimeString("id-ID", {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit"
              });
              return `
                <div class="teacher-row">
                  <span class="rank-badge ${item.arrivalRank === 1 ? "first" : ""}" title="Urutan submit ke-${item.arrivalRank}">#${item.arrivalRank}</span>
                  <div style="flex:1;min-width:0;">
                    <div style="font-weight:700;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                      ${escapeHtml(item.studentName)}
                      ${item.studentNumber ? `<span style="color:var(--sky);font-size:12.5px;"> (${escapeHtml(item.studentNumber)})</span>` : ""}
                    </div>
                    <div style="font-size:12px;color:var(--ink-muted);margin-top:2px;">
                      🕒 ${escapeHtml(timeExact)} • ${item.correctCount} B / ${item.wrongCount} S / ${item.unansweredCount} K • ${formatDurationId(item.durationSeconds)}
                    </div>
                  </div>
                  <button type="button" class="btn-mini-view" data-teacher-recap="${escapeHtml(item.id)}">Lihat 1–50</button>
                  <span class="score-pill ${pass ? "pass" : "warn"}" style="width:46px;height:46px;font-size:17px;">${item.score}</span>
                </div>
              `;
            })
            .join("")
    }
  `;
}

function renderTeacherStudentRecapBody(student) {
  const answers = sanitizeAnswers(student.answers);
  const filteredQuestions = QUESTIONS.filter((q) => {
    const chosen = answers[q.number - 1];
    if (state.teacherDetailFilter === "correct") return chosen === q.correct;
    if (state.teacherDetailFilter === "wrong") return Boolean(chosen) && chosen !== q.correct;
    if (state.teacherDetailFilter === "empty") return !chosen;
    return true;
  });

  return `
    <div class="student-recap-grid">
      ${QUESTIONS.map((q) => {
        const chosen = answers[q.number - 1];
        const cls = !chosen ? "empty" : chosen === q.correct ? "correct" : "wrong";
        return `<div class="recap-cell ${cls}">${q.number}. ${chosen ? chosen.toUpperCase() : "—"}</div>`;
      }).join("")}
    </div>

    <div class="recap-detail-list">
      ${
        filteredQuestions.length === 0
          ? `<div style="text-align:center;padding:18px;color:var(--ink-muted);font-size:13px;">Tidak ada soal pada filter ini.</div>`
          : filteredQuestions
              .map((q) => {
                const chosen = answers[q.number - 1];
                const isCorrect = chosen === q.correct;
                const statusBadge = !chosen
                  ? `<span class="pastel-chip amber" style="padding:2px 8px;font-size:11px;">Kosong</span>`
                  : isCorrect
                    ? `<span class="pastel-chip mint" style="padding:2px 8px;font-size:11px;">✓ Benar (${chosen.toUpperCase()})</span>`
                    : `<span class="pastel-chip coral" style="padding:2px 8px;font-size:11px;">✕ Salah (${chosen.toUpperCase()})</span>`;
                const chosenText = chosen
                  ? `${chosen.toUpperCase()}. ${q.options[chosen]}`
                  : "Tidak dijawab";
                return `
                  <div class="recap-detail-item">
                    <div class="recap-detail-head">
                      <span>Soal #${q.number}</span>
                      ${statusBadge}
                    </div>
                    <div class="recap-detail-prompt">${escapeHtml(q.prompt)}</div>
                    <div class="recap-detail-choice" style="color:${!chosen ? "var(--ink-muted)" : isCorrect ? "var(--on-mint)" : "var(--on-coral)"};">
                      Dipilih murid: ${escapeHtml(chosenText)}
                    </div>
                  </div>
                `;
              })
              .join("")
      }
    </div>
  `;
}

function updateTeacherLiveRegion() {
  if (state.modal !== "teacher" || state.teacherSelectedId) return;
  const bodyEl = document.getElementById("teacher-live-body");
  const metaEl = document.getElementById("teacher-sync-meta");
  const pillEl = document.getElementById("teacher-live-pill");
  const hasCloud = Boolean(getEffectiveSyncUrl()) && state.teacherCloudStorage !== "local-only";
  if (bodyEl) bodyEl.innerHTML = renderTeacherLiveBody();
  if (metaEl) metaEl.textContent = formatTeacherSyncStatus();
  if (pillEl) {
    pillEl.className = `live-pill ${hasCloud ? "" : "local"}`;
    pillEl.innerHTML = `<span class="live-dot"></span>${hasCloud ? "LIVE CLOUD" : "LOKAL"}`;
  }
  bindTeacherRowRecapButtons();
}

function bindTeacherRowRecapButtons() {
  document.querySelectorAll("[data-teacher-recap]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-teacher-recap");
      if (id) {
        state.teacherSelectedId = id;
        state.teacherDetailFilter = "all";
        render();
      }
    });
  });
}

function exportTeacherCsv() {
  const rows = getMergedTeacherSubmissions();
  if (rows.length === 0) {
    showToast("Belum ada data nilai untuk diexport.");
    return;
  }
  const header = ["Urutan", "Waktu Submit", "Nama Siswa", "No Absen / Kelas", "Nilai", "Benar", "Salah", "Kosong", "Durasi"];
  const lines = [
    header.join(","),
    ...rows.map((r) => {
      const dt = new Date(r.completedAtMs).toLocaleString("id-ID");
      return [
        r.arrivalRank,
        `"${dt.replaceAll('"', '""')}"`,
        `"${r.studentName.replaceAll('"', '""')}"`,
        `"${r.studentNumber.replaceAll('"', '""')}"`,
        r.score,
        r.correctCount,
        r.wrongCount,
        r.unansweredCount,
        `"${formatDurationId(r.durationSeconds)}"`
      ].join(",");
    })
  ];
  const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `rekap-uas-inggris-ix-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  showToast("File CSV rekap nilai berhasil diunduh.");
}

function render() {
  const root = document.getElementById("app");
  if (!root) return;

  let html = "";
  if (state.screen === "cover") html = renderCover();
  else if (state.screen === "quiz") html = renderQuiz();
  else html = renderResult();

  root.innerHTML = html + renderModal();
  bindEvents();
  renderToastOnly();
}

function bindEvents() {
  document.getElementById("btn-open-settings")?.addEventListener("click", () => {
    state.modal = "settings";
    render();
  });

  const nameInput = document.getElementById("input-student-name");
  nameInput?.addEventListener("input", (e) => {
    state.progress.studentName = e.target.value.slice(0, 80);
    persistLocalProgress();
  });

  const numInput = document.getElementById("input-student-number");
  numInput?.addEventListener("input", (e) => {
    state.progress.studentNumber = e.target.value.slice(0, 30);
    persistLocalProgress();
  });

  document.getElementById("btn-start-exam")?.addEventListener("click", startOrResumeExam);
  document.getElementById("btn-ask-reset")?.addEventListener("click", () => {
    state.modal = "reset";
    render();
  });

  document.getElementById("btn-teacher-portal")?.addEventListener("click", openTeacherPortal);

  document.getElementById("btn-toggle-instructions")?.addEventListener("click", () => {
    state.showInstructions = !state.showInstructions;
    render();
  });

  document.querySelectorAll("[data-open-attempt]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-open-attempt");
      const found = state.attempts.find((a) => a.id === id);
      if (found) {
        state.activeResultAttempt = found;
        state.screen = "result";
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });
  });

  document.querySelectorAll("[data-delete-attempt]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-delete-attempt");
      if (id) deleteAttempt(id);
    });
  });

  // Quiz events
  document.getElementById("btn-exit-quiz")?.addEventListener("click", () => {
    stopTimer();
    persistLocalProgress();
    state.screen = "cover";
    render();
  });

  document.getElementById("btn-open-map")?.addEventListener("click", () => {
    state.modal = "map";
    render();
  });

  document.getElementById("btn-toggle-passage")?.addEventListener("click", () => {
    state.passageExpanded = !state.passageExpanded;
    render();
  });

  document.querySelectorAll(".q-pill[data-num]").forEach((btn) => {
    btn.addEventListener("click", () => {
      goToQuestion(Number(btn.getAttribute("data-num")));
    });
  });

  document.querySelectorAll(".option-btn[data-option]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const code = btn.getAttribute("data-option");
      selectAnswer(Number(state.progress.currentQuestion) || 1, code);
    });
  });

  document.getElementById("btn-prev-q")?.addEventListener("click", () => {
    goToQuestion((Number(state.progress.currentQuestion) || 1) - 1);
  });

  document.getElementById("btn-next-q")?.addEventListener("click", () => {
    goToQuestion((Number(state.progress.currentQuestion) || 1) + 1);
  });

  document.getElementById("btn-flag-q")?.addEventListener("click", () => {
    toggleFlag(Number(state.progress.currentQuestion) || 1);
  });

  document.getElementById("btn-finish-q")?.addEventListener("click", () => {
    state.modal = "submit";
    render();
  });

  document.getElementById("btn-ready-submit")?.addEventListener("click", () => {
    state.modal = "submit";
    render();
  });

  // Result events
  document.getElementById("btn-result-home")?.addEventListener("click", () => {
    state.screen = "cover";
    render();
  });
  document.getElementById("btn-result-cover")?.addEventListener("click", () => {
    state.screen = "cover";
    render();
  });
  document.getElementById("btn-result-retake")?.addEventListener("click", startFreshExam);
  document.getElementById("btn-toggle-result-detail")?.addEventListener("click", () => {
    state.resultShowAllDetail = !state.resultShowAllDetail;
    render();
  });

  // Modal events
  document.getElementById("modal-backdrop")?.addEventListener("click", (e) => {
    if (e.target.id === "modal-backdrop") {
      closeModal();
    }
  });

  document.getElementById("btn-close-modal")?.addEventListener("click", closeModal);

  document.getElementById("btn-sheet-submit")?.addEventListener("click", () => {
    state.modal = "submit";
    render();
  });

  document.querySelectorAll("[data-mfilter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.mapFilter = btn.getAttribute("data-mfilter");
      render();
    });
  });

  document.querySelectorAll("[data-map-jump]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const n = Number(btn.getAttribute("data-map-jump"));
      state.modal = null;
      goToQuestion(n);
    });
  });

  document.getElementById("btn-jump-empty")?.addEventListener("click", (e) => {
    const n = Number(e.currentTarget.getAttribute("data-empty"));
    state.modal = null;
    goToQuestion(n);
  });

  document.getElementById("btn-confirm-submit")?.addEventListener("click", submitExam);
  document.getElementById("btn-confirm-reset")?.addEventListener("click", startFreshExam);

  // Teacher modal events
  document.getElementById("btn-teacher-refresh")?.addEventListener("click", () => {
    retryPendingCloudUploads();
    fetchRemoteSubmissions();
  });

  document.getElementById("btn-teacher-back-list")?.addEventListener("click", () => {
    state.teacherSelectedId = null;
    state.teacherDetailFilter = "all";
    render();
  });

  document.querySelectorAll("[data-tdfilter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.teacherDetailFilter = btn.getAttribute("data-tdfilter");
      render();
    });
  });

  document.getElementById("btn-export-csv")?.addEventListener("click", exportTeacherCsv);

  document.getElementById("input-teacher-search")?.addEventListener("input", (e) => {
    state.teacherSearch = e.target.value;
    updateTeacherLiveRegion();
  });

  document.querySelectorAll("[data-tsort]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.teacherSort = btn.getAttribute("data-tsort");
      render();
    });
  });

  bindTeacherRowRecapButtons();

  document.getElementById("range-text-scale")?.addEventListener("input", (e) => {
    state.prefs.textScale = Number(e.target.value) || 1;
    persistPrefs();
    const lbl = document.getElementById("label-text-scale");
    if (lbl) lbl.textContent = `${Math.round(state.prefs.textScale * 100)}%`;
  });

  document.getElementById("chk-show-timer")?.addEventListener("change", (e) => {
    state.prefs.showTimer = Boolean(e.target.checked);
    persistPrefs();
  });

  document.getElementById("chk-dark-theme")?.addEventListener("change", (e) => {
    state.prefs.darkTheme = Boolean(e.target.checked);
    persistPrefs();
  });
}

if (scoreChannel) {
  scoreChannel.onmessage = (evt) => {
    if (evt?.data?.type === "submission") {
      state.attempts = loadJson(STORAGE_KEYS.ATTEMPTS, state.attempts);
      state.teacherLastSyncMs = Date.now();
      if (state.modal === "teacher") {
        updateTeacherLiveRegion();
      }
    }
  };
}

window.addEventListener("storage", (evt) => {
  if (evt.key === STORAGE_KEYS.ATTEMPTS) {
    state.attempts = loadJson(STORAGE_KEYS.ATTEMPTS, []);
    state.teacherLastSyncMs = Date.now();
    if (state.modal === "teacher") {
      updateTeacherLiveRegion();
    }
  }
});

window.addEventListener("online", () => {
  state.isOnline = true;
  retryPendingCloudUploads();
  if (state.modal === "teacher") {
    startTeacherRealtime();
  }
  render();
});

window.addEventListener("offline", () => {
  state.isOnline = false;
  render();
});

window.addEventListener("focus", () => {
  retryPendingCloudUploads();
  if (state.modal === "teacher") {
    fetchRemoteSubmissions({ silent: true });
  }
});

document.addEventListener("visibilitychange", () => {
  if (!document.hidden) {
    retryPendingCloudUploads();
    if (state.modal === "teacher") {
      fetchRemoteSubmissions({ silent: true });
    }
  }
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  });
}

applyThemeAndScale();
render();
if (navigator.onLine) {
  retryPendingCloudUploads();
}
