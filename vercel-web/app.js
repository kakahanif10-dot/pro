import { DEFAULT_EXAM_ID, EXAM_PACKS, getExamPack } from "./questions.js";
import { buildEssayPdfBytes, buildEssayPdfFilename } from "./essay-pdf.js";
import { DEFAULT_SYNC_URL } from "./sync-config.js";

const STORAGE_KEYS = {
  LEGACY_PROGRESS: "uas_inggris_ix_progress_v1",
  PROGRESS_MAP: "uas_inggris_progress_map_v2",
  IDENTITY: "uas_inggris_identity_v1",
  SELECTED_EXAM: "uas_inggris_selected_exam_v1",
  ATTEMPTS: "uas_inggris_ix_attempts_v1",
  TEACHER_ARCHIVE: "uas_inggris_ix_teacher_archive_v1",
  PREFS: "uas_inggris_ix_prefs_v1",
  SYNC_URL: "uas_inggris_ix_sync_url_v1"
};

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

function createEmptyAnswers(count) {
  return Array.from({ length: count }, () => "");
}

function createEmptyEssayAnswers(count) {
  return Array.from({ length: count }, () => "");
}

function sanitizeAnswers(arr, count = 50) {
  const len = Math.max(1, Math.min(50, Math.trunc(Number(count) || 50)));
  return Array.from({ length: len }, (_, i) => {
    const v = typeof arr?.[i] === "string" ? arr[i].trim().toLowerCase() : "";
    return v === "a" || v === "b" || v === "c" || v === "d" ? v : "";
  });
}

function sanitizeEssayAnswers(arr, count = 0) {
  const len = Math.max(0, Math.min(5, Math.trunc(Number(count) || 0)));
  if (len === 0) return [];
  return Array.from({ length: len }, (_, i) =>
    typeof arr?.[i] === "string" ? arr[i].slice(0, 2000) : ""
  );
}

function countMcqAnswered(answers) {
  return answers.filter((v) => v === "a" || v === "b" || v === "c" || v === "d").length;
}

function countEssayAnswered(essayAnswers) {
  return (essayAnswers || []).filter((v) => String(v || "").trim().length > 0).length;
}

function isQuestionAnswered(pack, progress, q) {
  if (q.type === "essay") {
    const idx = q.number - pack.mcqCount - 1;
    return Boolean((progress.essayAnswers?.[idx] || "").trim());
  }
  return Boolean(progress.answers?.[q.number - 1]);
}

function countTotalAnswered(pack, progress) {
  return countMcqAnswered(progress.answers || []) + countEssayAnswered(progress.essayAnswers || []);
}

function calculateCorrectCount(pack, answers) {
  let count = 0;
  for (let i = 0; i < pack.mcqCount; i++) {
    if (answers[i] === pack.questions[i].correct) count++;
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

function buildDefaultProgressForPack(pack, identity = { studentName: "", studentNumber: "" }) {
  return {
    examId: pack.id,
    studentName: identity.studentName || "",
    studentNumber: identity.studentNumber || "",
    answers: createEmptyAnswers(pack.mcqCount),
    essayAnswers: createEmptyEssayAnswers(pack.essayCount),
    flaggedQuestions: [],
    currentQuestion: 1,
    remainingSeconds: pack.durationSeconds,
    status: "in_progress"
  };
}

function normalizeProgressForPack(raw, pack, identity) {
  const base = buildDefaultProgressForPack(pack, identity);
  if (!raw || typeof raw !== "object") return base;
  return {
    ...base,
    ...raw,
    examId: pack.id,
    studentName: raw.studentName || identity.studentName || "",
    studentNumber: raw.studentNumber || identity.studentNumber || "",
    answers: sanitizeAnswers(raw.answers, pack.mcqCount),
    essayAnswers: sanitizeEssayAnswers(raw.essayAnswers, pack.essayCount),
    flaggedQuestions: Array.isArray(raw.flaggedQuestions)
      ? raw.flaggedQuestions.filter((n) => n >= 1 && n <= pack.totalQuestions)
      : [],
    currentQuestion: Math.min(
      pack.totalQuestions,
      Math.max(1, Number(raw.currentQuestion) || 1)
    ),
    remainingSeconds:
      typeof raw.remainingSeconds === "number" ? raw.remainingSeconds : pack.durationSeconds,
    status: raw.status === "completed" ? "completed" : "in_progress"
  };
}

function resolveInitialExamId() {
  try {
    const params = new URLSearchParams(window.location.search);
    const fromQuery = (params.get("paket") || "").trim();
    if (fromQuery && EXAM_PACKS.some((p) => p.id === fromQuery)) {
      localStorage.setItem(STORAGE_KEYS.SELECTED_EXAM, fromQuery);
      return fromQuery;
    }
    const saved = (localStorage.getItem(STORAGE_KEYS.SELECTED_EXAM) || "").trim();
    if (saved && EXAM_PACKS.some((p) => p.id === saved)) {
      return saved;
    }
  } catch {
    // Ignore URL/storage error
  }
  return DEFAULT_EXAM_ID;
}

function loadInitialProgressMap(identity) {
  const map = loadJson(STORAGE_KEYS.PROGRESS_MAP, {});
  const legacy = loadJson(STORAGE_KEYS.LEGACY_PROGRESS, null);
  if (legacy && !map[DEFAULT_EXAM_ID]) {
    map[DEFAULT_EXAM_ID] = legacy;
  }
  const result = {};
  for (const pack of EXAM_PACKS) {
    result[pack.id] = normalizeProgressForPack(map[pack.id], pack, identity);
  }
  return result;
}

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

const initialSelectedExamId = resolveInitialExamId();
const legacyRaw = loadJson(STORAGE_KEYS.LEGACY_PROGRESS, null);
const storedIdentity = loadJson(STORAGE_KEYS.IDENTITY, {
  studentName: legacyRaw?.studentName || "",
  studentNumber: legacyRaw?.studentNumber || ""
});
const storedProgressMap = loadInitialProgressMap(storedIdentity);
const storedPrefs = loadJson(STORAGE_KEYS.PREFS, {
  textScale: 1,
  showTimer: true,
  darkTheme: false
});

const state = {
  screen: "cover", // "cover" | "quiz" | "result"
  isOnline: navigator.onLine,
  selectedExamId: initialSelectedExamId,
  identity: {
    studentName: String(storedIdentity?.studentName || ""),
    studentNumber: String(storedIdentity?.studentNumber || "")
  },
  progressByExam: storedProgressMap,
  progress: storedProgressMap[initialSelectedExamId],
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
  teacherExamFilter: "all", // "all" | examId
  teacherSelectedId: null,
  teacherDetailFilter: "all", // "all" | "correct" | "wrong" | "empty"
  resultShowAllDetail: false,
  pdfDownloaded: false,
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
  typeof BroadcastChannel !== "undefined" ? new BroadcastChannel("uas_inggris_scores") : null;

function getActivePack() {
  return getExamPack(state.selectedExamId);
}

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
  state.progressByExam[state.selectedExamId] = state.progress;
  saveJson(STORAGE_KEYS.PROGRESS_MAP, state.progressByExam);
  saveJson(STORAGE_KEYS.IDENTITY, state.identity);
}

function persistLocalAttempts() {
  saveJson(STORAGE_KEYS.ATTEMPTS, state.attempts);
}

function persistPrefs() {
  saveJson(STORAGE_KEYS.PREFS, state.prefs);
  applyThemeAndScale();
}

function selectExamPack(examId) {
  const pack = getExamPack(examId);
  state.selectedExamId = pack.id;
  try {
    localStorage.setItem(STORAGE_KEYS.SELECTED_EXAM, pack.id);
  } catch {
    // Ignore storage error
  }
  const existing = state.progressByExam[pack.id];
  state.progress = normalizeProgressForPack(existing, pack, state.identity);
  state.progress.studentName = state.identity.studentName || state.progress.studentName;
  state.progress.studentNumber = state.identity.studentNumber || state.progress.studentNumber;
  state.progressByExam[pack.id] = state.progress;
  persistLocalProgress();
  render();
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
  const pack = getExamPack(att.examId);
  const mcqCount = pack.mcqCount;
  const essayCount = pack.essayCount;
  const answers = sanitizeAnswers(att.answers, mcqCount);
  const essayAnswers = sanitizeEssayAnswers(att.essayAnswers, essayCount);
  const answeredMcq = countMcqAnswered(answers);
  const essayAnsweredCount = countEssayAnswered(essayAnswers);
  const unansweredCount =
    typeof att.unansweredCount === "number"
      ? Math.max(0, Math.min(mcqCount, Math.trunc(att.unansweredCount)))
      : Math.max(0, mcqCount - answeredMcq);
  const correctCount = Math.max(0, Math.min(mcqCount, Number(att.correctCount) || 0));
  const wrongCount =
    typeof att.wrongCount === "number"
      ? Math.max(0, Math.min(mcqCount, Math.trunc(att.wrongCount)))
      : Math.max(0, mcqCount - correctCount - unansweredCount);

  return {
    id: String(att.id || `att_${Date.now()}`),
    examId: pack.id,
    examTitle: String(att.examTitle || pack.shortLabel),
    mcqCount,
    essayCount,
    maxPgScore: pack.maxPgScore,
    studentName: String(att.studentName || "Siswa").slice(0, 80),
    studentNumber: String(att.studentNumber || "").slice(0, 30),
    answers,
    essayAnswers,
    essayAnsweredCount,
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
  } catch {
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
          persistTeacherArchive(state.remoteSubmissions);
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
            persistTeacherArchive(state.remoteSubmissions);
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
  const safeName = (state.identity.studentName || state.progress.studentName || "").trim();
  if (!safeName) {
    showToast("Tulis nama lengkap kamu terlebih dahulu ya!");
    const nameEl = document.getElementById("input-student-name");
    if (nameEl) {
      nameEl.focus();
      nameEl.style.borderColor = "var(--coral)";
    }
    return;
  }

  state.identity.studentName = safeName;
  state.progress.studentName = safeName;
  state.progress.studentNumber = state.identity.studentNumber || state.progress.studentNumber || "";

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
  const pack = getActivePack();
  state.progress = buildDefaultProgressForPack(pack, state.identity);
  state.screen = "quiz";
  state.modal = null;
  state.passageExpanded = true;
  persistLocalProgress();
  startTimer();
  render();
}

function selectAnswer(questionNumber, optionCode) {
  const pack = getActivePack();
  if (questionNumber < 1 || questionNumber > pack.mcqCount) return;
  state.progress.answers[questionNumber - 1] = optionCode;
  state.progress.status = "in_progress";
  persistLocalProgress();
  render();
}

function updateEssayAnswer(questionNumber, text) {
  const pack = getActivePack();
  const idx = questionNumber - pack.mcqCount - 1;
  if (idx < 0 || idx >= pack.essayCount) return;
  state.progress.essayAnswers[idx] = String(text || "").slice(0, 2000);
  state.progress.status = "in_progress";
  persistLocalProgress();

  const wordCount = String(text || "").trim()
    ? String(text || "").trim().split(/\s+/).length
    : 0;
  const wordEl = document.getElementById("essay-word-count");
  if (wordEl) {
    wordEl.textContent = `${wordCount} kata`;
  }
  const answeredCount = countTotalAnswered(pack, state.progress);
  const countEl = document.getElementById("quiz-answered-count");
  if (countEl) {
    countEl.textContent = `${answeredCount}/${pack.totalQuestions} Terjawab`;
  }
  const barEl = document.getElementById("quiz-progress-fill");
  if (barEl) {
    barEl.style.width = `${(answeredCount / pack.totalQuestions) * 100}%`;
  }
  const pillEl = document.querySelector(`.q-pill[data-num="${questionNumber}"]`);
  if (pillEl && !state.progress.flaggedQuestions.includes(questionNumber)) {
    pillEl.classList.toggle("answered", String(text || "").trim().length > 0);
  }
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
  const pack = getActivePack();
  const target = Math.min(pack.totalQuestions, Math.max(1, num));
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
  const pack = getActivePack();
  const answers = sanitizeAnswers(state.progress.answers, pack.mcqCount);
  const essayAnswers = sanitizeEssayAnswers(state.progress.essayAnswers, pack.essayCount);
  const answeredMcq = countMcqAnswered(answers);
  const essayAnsweredCount = countEssayAnswered(essayAnswers);
  const unansweredCount = Math.max(0, pack.mcqCount - answeredMcq);
  const correctCount = calculateCorrectCount(pack, answers);
  const wrongCount = Math.max(0, pack.mcqCount - correctCount - unansweredCount);
  const score = correctCount * pack.pointsPerMcq;
  const durationSeconds = Math.max(0, pack.durationSeconds - state.progress.remainingSeconds);
  const safeName = (state.identity.studentName || state.progress.studentName || "").trim() || "Siswa";
  const safeNumber = (state.identity.studentNumber || state.progress.studentNumber || "").trim();

  const attempt = {
    id: `att_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    examId: pack.id,
    examTitle: pack.shortLabel,
    mcqCount: pack.mcqCount,
    essayCount: pack.essayCount,
    maxPgScore: pack.maxPgScore,
    studentName: safeName.slice(0, 80),
    studentNumber: safeNumber.slice(0, 30),
    answers,
    essayAnswers,
    essayAnsweredCount,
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
  state.resultShowAllDetail = false;
  state.pdfDownloaded = false;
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
  const pack = getActivePack();
  const answeredCount = countTotalAnswered(pack, state.progress);
  const hasDraft = state.progress.status === "in_progress" && answeredCount > 0;
  const firstName = (state.identity.studentName || "").trim().split(/\s+/)[0];
  const soalSummaryChip =
    pack.essayCount > 0
      ? `📝 ${pack.mcqCount} PG + ${pack.essayCount} Uraian`
      : `📝 ${pack.mcqCount} Pilihan Ganda`;
  const poinChip =
    pack.essayCount > 0
      ? `🎯 PG ${pack.maxPgScore} + Uraian ${pack.maxEssayScore}`
      : `🎯 ${pack.pointsPerMcq} Poin / Soal`;

  return `
    <header class="topbar">
      <div class="topbar-inner">
        <div class="topbar-left">
          <span class="brand-dot" aria-hidden="true">📘</span>
          <div style="min-width:0;">
            <h1 class="topbar-title">UAS Bahasa Inggris</h1>
            <div class="topbar-sub">Semester 1 • Kelas VII, VIII & IX</div>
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
        <span class="hero-kicker">✨ ${escapeHtml(pack.gradeTag)} • SEMESTER 1</span>
        <h2 class="hero-title">${firstName ? `Semangat Ujian, ${escapeHtml(firstName)}! 👋` : "Ujian Akhir Semester Bahasa Inggris"}</h2>
        <p class="hero-sub">SMPIT Bina Salam • Tahun Ajaran 2026/2027 • Pilih paket soal sesuai kelasmu di bawah ini. Progres tersimpan otomatis di browser tanpa perlu login.</p>
        <div class="chip-row">
          <span class="pastel-chip sky">${soalSummaryChip}</span>
          <span class="pastel-chip amber">⏱️ 90 Menit</span>
          <span class="pastel-chip mint">${poinChip}</span>
          <button type="button" class="pastel-chip coral pastel-chip-btn" id="btn-teacher-portal">💾 Simpan Otomatis</button>
        </div>
      </section>

      <section class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;">
          <h3 class="card-title" style="margin:0;">Pilih Paket Soal & Kelas</h3>
          <span style="font-size:11.5px;font-weight:700;color:var(--sky);">4 Pilihan Tersedia</span>
        </div>
        <div class="pack-grid">
          ${EXAM_PACKS.map((p) => {
            const isSelected = p.id === pack.id;
            const pDraft = state.progressByExam[p.id];
            const pCount = pDraft && pDraft.status === "in_progress" ? countTotalAnswered(p, pDraft) : 0;
            return `
              <button type="button" class="pack-card ${p.accent} ${isSelected ? "active" : ""}" data-select-pack="${escapeHtml(p.id)}">
                <div class="pack-head">
                  <span class="pack-badge ${p.accent}">${escapeHtml(p.badge)}</span>
                  <span class="pack-check">${isSelected ? "✓" : p.order}</span>
                </div>
                <div class="pack-title">${escapeHtml(p.title)}</div>
                <div class="pack-sub">${escapeHtml(p.subtitle)}${pCount > 0 ? ` • Progres ${pCount}/${p.totalQuestions}` : ""}</div>
              </button>
            `;
          }).join("")}
        </div>
      </section>

      <section class="card">
        <h3 class="card-title">Identitas Peserta</h3>
        <div class="field-group">
          <label class="field-label" for="input-student-name">Nama Lengkap</label>
          <input class="input" id="input-student-name" type="text" maxlength="80" placeholder="Tulis nama lengkap kamu" value="${escapeHtml(state.identity.studentName)}" />
        </div>
        <div class="field-group">
          <label class="field-label" for="input-student-number">No. Absen / Kelas</label>
          <input class="input" id="input-student-number" type="text" maxlength="30" placeholder="Contoh: 14 / IX-A" value="${escapeHtml(state.identity.studentNumber)}" />
        </div>

        ${
          hasDraft
            ? `
            <div class="progress-box">
              <div style="display:flex;justify-content:space-between;font-size:13px;font-weight:700;">
                <span>Progres (${escapeHtml(pack.shortLabel)})</span>
                <span style="color:${state.progress.remainingSeconds < 0 ? "#dc2626" : "var(--sky)"};">${answeredCount} / ${pack.totalQuestions} Soal • ${formatTimer(state.progress.remainingSeconds)}</span>
              </div>
              <div class="progress-track">
                <div class="progress-fill" style="width:${(answeredCount / pack.totalQuestions) * 100}%"></div>
              </div>
            </div>
          `
            : ""
        }

        <button class="btn btn-primary" id="btn-start-exam">
          ${hasDraft ? `Lanjutkan ${escapeHtml(pack.shortLabel)} (${answeredCount}/${pack.totalQuestions})` : `Mulai Ujian • ${escapeHtml(pack.shortLabel)}`}
        </button>

        ${
          hasDraft
            ? `<button class="btn btn-outline" id="btn-ask-reset" style="margin-top:10px;">Mulai Ulang dari Nomor 1</button>`
            : ""
        }
      </section>

      <section class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;cursor:pointer;" id="btn-toggle-instructions">
          <h3 class="card-title" style="margin:0;">Petunjuk Umum (${escapeHtml(pack.shortLabel)})</h3>
          <span style="font-size:13px;font-weight:700;color:var(--sky);">${state.showInstructions ? "Tutup" : "Buka"}</span>
        </div>
        ${
          state.showInstructions
            ? `
            <div class="instruction-list" style="margin-top:14px;">
              ${pack.generalInstructions
                .map(
                  (item, idx) => `
                <div class="instruction-item">
                  <span class="instruction-num c${(idx % 4) + 1}">${idx + 1}</span>
                  <span>${escapeHtml(item)}</span>
                </div>
              `
                )
                .join("")}
            </div>
          `
            : ""
        }
      </section>

      <section class="card">
        <h3 class="card-title">Riwayat Nilai Kamu</h3>
        ${
          state.attempts.length === 0
            ? `<p style="margin:0;font-size:13.5px;color:var(--ink-muted);line-height:1.5;">Belum ada riwayat ujian. Setelah menyelesaikan soal, skormu akan otomatis tercatat di cache browser.</p>`
            : `
            <div style="display:flex;flex-direction:column;gap:10px;">
              ${state.attempts
                .map((rawAtt) => {
                  const att = sanitizeSubmissionPayload(rawAtt);
                  const aPack = getExamPack(att.examId);
                  const pass = aPack.essayCount > 0 ? att.score >= 28 : att.score >= 70;
                  const dt = new Date(att.completedAtMs || Date.now()).toLocaleString("id-ID", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit"
                  });
                  const scoreDetail =
                    aPack.essayCount > 0
                      ? `PG ${att.correctCount}/${aPack.mcqCount} (${att.score}/${aPack.maxPgScore}) • Uraian ${att.essayAnsweredCount}/${aPack.essayCount}`
                      : `${att.correctCount}/${aPack.mcqCount} Benar • ${formatDurationId(att.durationSeconds)}`;
                  return `
                  <div style="display:flex;align-items:center;gap:8px;">
                    <button class="history-item" data-open-attempt="${escapeHtml(att.id)}">
                      <span class="score-pill ${pass ? "pass" : "warn"}">${att.score}</span>
                      <div style="flex:1;min-width:0;">
                        <div style="font-weight:700;font-size:14.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(att.studentName || "Siswa")} <span style="font-size:11.5px;color:var(--sky);">(${escapeHtml(aPack.shortLabel)})</span></div>
                        <div style="font-size:12.5px;font-weight:700;color:${pass ? "var(--mint)" : "var(--amber)"};">${escapeHtml(scoreDetail)}</div>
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
  const pack = getActivePack();
  const num = Math.min(pack.totalQuestions, Math.max(1, Number(state.progress.currentQuestion) || 1));
  const q = pack.questions[num - 1];
  const passage = q.passageId ? pack.passages[q.passageId] : null;
  const isEssay = q.type === "essay";
  const essayIdx = isEssay ? q.number - pack.mcqCount - 1 : -1;
  const currentEssayVal = isEssay ? state.progress.essayAnswers[essayIdx] || "" : "";
  const selected = !isEssay ? state.progress.answers[num - 1] : "";
  const isFlagged = state.progress.flaggedQuestions.includes(num);
  const answeredCount = countTotalAnswered(pack, state.progress);
  const essayWords = currentEssayVal.trim() ? currentEssayVal.trim().split(/\s+/).length : 0;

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
          <span class="pastel-chip ${pack.accent}" style="padding:4px 9px;font-size:11px;">${escapeHtml(pack.shortLabel)}</span>
        </div>
        <div class="topbar-actions">
          <button class="icon-btn" id="btn-open-map" aria-label="Peta ${pack.totalQuestions} Soal" title="Daftar ${pack.totalQuestions} Soal">⊞</button>
        </div>
      </div>
    </header>

    <div class="quiz-strip-wrap">
      <div class="quiz-strip-inner">
        <div class="quiz-strip-meta">
          <span style="color:var(--sky);">Soal ${num} dari ${pack.totalQuestions}${isEssay ? " (Uraian)" : ""}</span>
          <span style="color:var(--ink-muted);" id="quiz-answered-count">${answeredCount}/${pack.totalQuestions} Terjawab</span>
        </div>
        <div style="padding:0 14px;">
          <div class="progress-track" style="margin-top:0;height:6px;">
            <div class="progress-fill" id="quiz-progress-fill" style="width:${(answeredCount / pack.totalQuestions) * 100}%"></div>
          </div>
        </div>
        <div class="quiz-strip-scroll">
          ${pack.questions
            .map((item) => {
              const ans = isQuestionAnswered(pack, state.progress, item);
              const flg = state.progress.flaggedQuestions.includes(item.number);
              const cls = [
                "q-pill",
                item.number === num ? "active" : flg ? "flagged" : ans ? "answered" : ""
              ].join(" ");
              return `<button class="${cls}" data-num="${item.number}">${item.number}</button>`;
            })
            .join("")}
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
            <span class="pastel-chip ${isEssay ? "indigo" : "sky"}" style="padding:4px 10px;">${isEssay ? `Uraian #${num}` : `Pertanyaan #${num}`}</span>
            ${q.chapter ? `<span class="pastel-chip mint" style="padding:4px 10px;">${escapeHtml(q.chapter)}</span>` : ""}
          </div>
          ${isFlagged ? `<span class="pastel-chip amber" style="padding:4px 10px;">⚑ Ragu-ragu</span>` : ""}
        </div>
        <p class="question-prompt">${num}. ${escapeHtml(q.prompt)}</p>
      </section>

      ${
        isEssay
          ? `
          <section class="essay-card">
            <label class="field-label" for="input-essay-answer">Jawaban Uraian (Bahasa Inggris)</label>
            <textarea
              class="essay-textarea"
              id="input-essay-answer"
              data-essay-num="${num}"
              maxlength="2000"
              placeholder="Write your English answer clearly here..."
            >${escapeHtml(currentEssayVal)}</textarea>
            <div class="essay-meta">
              <span>Tersimpan otomatis di browser</span>
              <span id="essay-word-count">${essayWords} kata</span>
            </div>
          </section>
        `
          : `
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
        `
      }
    </main>

    <footer class="bottom-bar">
      <div class="bottom-bar-inner">
        ${
          answeredCount === pack.totalQuestions
            ? `<button class="ready-banner" id="btn-ready-submit">🎉 Seluruh ${pack.totalQuestions} soal terjawab! Ketuk untuk lihat skor</button>`
            : ""
        }
        <div class="bottom-nav-row">
          <button class="btn btn-outline" id="btn-prev-q" ${num <= 1 ? "disabled" : ""}>← Kembali</button>
          <button class="btn ${isFlagged ? "btn-amber" : "btn-outline"}" id="btn-flag-q" style="width:auto;padding:12px 14px;">⚑ Ragu</button>
          ${
            num < pack.totalQuestions
              ? `<button class="btn btn-primary" id="btn-next-q">Lanjut →</button>`
              : `<button class="btn btn-mint" id="btn-finish-q">✓ Selesai</button>`
          }
        </div>
      </div>
    </footer>
  `;
}

function renderResult() {
  const rawAtt = state.activeResultAttempt;
  if (!rawAtt) {
    state.screen = "cover";
    return renderCover();
  }

  const att = sanitizeSubmissionPayload(rawAtt);
  const pack = getExamPack(att.examId);
  const answeredMcq = countMcqAnswered(att.answers);
  const unansweredMcq = Math.max(0, pack.mcqCount - answeredMcq);
  const wrongMcq = Math.max(0, pack.mcqCount - att.correctCount - unansweredMcq);
  const hasEssay = pack.essayCount > 0;
  const pct = pack.maxPgScore > 0 ? Math.round((att.score / pack.maxPgScore) * 100) : 0;

  const predicate =
    pct >= 90
      ? "Nilai PG: Luar Biasa! (Predikat A)"
      : pct >= 75
        ? "Nilai PG: Bagus Sekali! (Predikat B)"
        : pct >= 60
          ? "Nilai PG: Cukup Baik (Predikat C)"
          : "Nilai PG Selesai • Tetap Semangat!";

  const dt = new Date(att.completedAtMs || Date.now()).toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });

  const essayQuestions = hasEssay ? pack.questions.filter((q) => q.type === "essay") : [];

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
        <span class="ss-exam-tag">SKOR PILIHAN GANDA (OTOMATIS) • ${escapeHtml(pack.badge)}</span>
        <span class="pastel-chip mint">🏆 ${escapeHtml(predicate)}</span>

        <div class="score-circle">
          <span class="score-big">${att.score}</span>
          <span style="font-size:13px;font-weight:700;color:var(--ink-muted);">dari ${pack.maxPgScore} (PG)</span>
        </div>

        ${
          hasEssay
            ? `<div style="margin-bottom:10px;"><span class="pastel-chip indigo">✍️ Nilai PG saja • Uraian (maks ${pack.maxEssayScore}) dinilai guru sendiri</span></div>`
            : ""
        }

        <div class="ss-identity-box">
          <div class="ss-row">
            <span class="ss-label">Paket Soal</span>
            <span class="ss-val">${escapeHtml(pack.shortLabel)}</span>
          </div>
          <div class="ss-row">
            <span class="ss-label">Nama Siswa</span>
            <span class="ss-val">${escapeHtml(att.studentName || "Siswa")}</span>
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
          <div class="stat-box s1"><div class="stat-val">${att.correctCount}</div><div class="stat-lbl">Benar PG</div></div>
          <div class="stat-box s2"><div class="stat-val">${wrongMcq}</div><div class="stat-lbl">Salah PG</div></div>
          <div class="stat-box s3"><div class="stat-val">${unansweredMcq}</div><div class="stat-lbl">Kosong PG</div></div>
          <div class="stat-box s4"><div class="stat-val">${formatTimer(att.durationSeconds)}</div><div class="stat-lbl">Durasi</div></div>
        </div>

        <p class="ss-hint">📸 ${
          hasEssay
            ? "Skor di atas hanya Nilai PG. Download PDF (Benar/Salah PG + Uraian) atau screenshot Uraian di bawah."
            : "Download PDF Bukti Benar/Salah (1–50) di bawah atau screenshot kartu skor ini untuk guru."
        }</p>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
          <button class="btn btn-outline" id="btn-result-cover">Beranda</button>
          <button class="btn btn-primary" id="btn-result-retake">Kerjakan Lagi</button>
        </div>
      </section>

      <section class="essay-proof-card" id="essay-screenshot-card">
        <div class="hero-ribbon"></div>
        ${
          hasEssay
            ? `
            <span class="essay-score-pill" style="margin-top:4px;">✍️ BUKTI PDF (BENAR/SALAH PG + URAIAN 21–25)</span>
            <h3 class="card-title" style="margin-bottom:4px;">Lembar Bukti Jawaban Uraian &amp; PDF</h3>
            <p style="margin:0 0 8px;font-size:12.5px;color:var(--ink-muted);line-height:1.45;">
              Skor di atas hanya Nilai PG (${att.score}/${pack.maxPgScore}). Rincian Benar/Salah PG (1–${pack.mcqCount}) dan jawaban Uraian (21–25) tersedia di PDF agar guru menilai uraianmu secara langsung.
            </p>

            <div class="ss-identity-box" style="margin:8px 0;">
              <div class="ss-row">
                <span class="ss-label">Nama / Absen</span>
                <span class="ss-val">${escapeHtml(att.studentName || "Siswa")}${att.studentNumber ? ` (${escapeHtml(att.studentNumber)})` : ""}</span>
              </div>
              <div class="ss-row">
                <span class="ss-label">Paket &amp; Skor PG</span>
                <span class="ss-val">${escapeHtml(pack.shortLabel)} • PG ${att.score}/${pack.maxPgScore}</span>
              </div>
            </div>

            <div class="essay-proof-list">
              ${essayQuestions
                .map((q) => {
                  const essayIdx = q.number - pack.mcqCount - 1;
                  const essayText = (att.essayAnswers?.[essayIdx] || "").trim();
                  return `
                    <div class="essay-proof-item">
                      <div class="essay-proof-q">${q.number}. ${escapeHtml(q.prompt)}</div>
                      <div class="essay-proof-a ${essayText ? "" : "empty"}">${escapeHtml(essayText || "(Tidak dijawab / Kosong)")}</div>
                    </div>
                  `;
                })
                .join("")}
            </div>

            <div class="essay-proof-actions">
              <button type="button" class="btn btn-outline" id="btn-essay-fullscreen">📸 Layar Penuh SS</button>
              <button type="button" class="btn btn-primary" id="btn-download-essay-pdf">📄 Download PDF Hasil</button>
            </div>
          `
            : `
            <span class="essay-score-pill" style="margin-top:4px;">📄 BUKTI PDF BENAR / SALAH PG (NO. 1–${pack.mcqCount})</span>
            <h3 class="card-title" style="margin-bottom:4px;">Download PDF Rekap Benar &amp; Salah</h3>
            <p style="margin:0 0 12px;font-size:12.5px;color:var(--ink-muted);line-height:1.45;">
              File PDF berisi identitas lengkap, Skor PG (${att.score}/${pack.maxPgScore}), serta rincian status <strong>Benar / Salah / Kosong</strong> untuk soal nomor 1–${pack.mcqCount}.
            </p>
            <button type="button" class="btn btn-primary" id="btn-download-essay-pdf">📄 Download PDF (Benar/Salah 1–${pack.mcqCount})</button>
          `
        }

        <div class="upload-guide-box ${state.pdfDownloaded ? "downloaded" : ""}">
          <h4 class="upload-guide-title">
            ${state.pdfDownloaded ? "✅ PDF Berhasil Diunduh! Lanjutkan Langkah Berikut:" : "📌 Arahan Upload ke Grup Guru & Absen:"}
          </h4>
          <div class="upload-step">
            <span class="upload-step-num">1</span>
            <span>${
              hasEssay
                ? "<strong>Download PDF Hasil</strong> di atas (berisi Benar/Salah PG + Uraian) atau klik <strong>Layar Penuh SS</strong> untuk screenshot jawaban no. 21–25."
                : "<strong>Download PDF Hasil</strong> di atas (berisi Skor PG + Benar/Salah nomor 1–50) atau screenshot kartu Skor PG."
            }</span>
          </div>
          <div class="upload-step">
            <span class="upload-step-num">2</span>
            <span><strong>Upload file PDF</strong> beserta screenshot Skor PG ke <strong>Grup Guru</strong> (WhatsApp/Grup Kelas).</span>
          </div>
          <div class="upload-step">
            <span class="upload-step-num">3</span>
            <span><strong>Isi absen kehadiran</strong> di grup agar ${
              hasEssay ? "guru langsung menilai uraian dan merekap nilai akhirmu." : "nilai segera direkap oleh guru."
            }</span>
          </div>
          <button type="button" class="btn btn-mint" id="btn-copy-attendance" style="margin-top:4px;min-height:42px;font-size:13.5px;">
            📋 Salin Format Absen &amp; Konfirmasi ke Grup
          </button>
        </div>
      </section>


      <section class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
          <div>
            <h3 class="card-title" style="margin-bottom:2px;">Rekap Jawabanmu (1–${pack.totalQuestions})</h3>
            <p style="margin:0;font-size:12.5px;color:var(--ink-muted);">Ringkasan pilihan yang kamu kirim pada ujian ini.</p>
          </div>
          <button type="button" class="btn-mini-view" id="btn-toggle-result-detail">
            ${state.resultShowAllDetail ? `Tutup Detail 1–${pack.totalQuestions}` : `📋 View All Pilihan (1–${pack.totalQuestions})`}
          </button>
        </div>
        <div class="student-recap-grid">
          ${pack.questions
            .map((q) => {
              if (q.type === "essay") {
                const essayIdx = q.number - pack.mcqCount - 1;
                const hasText = Boolean((att.essayAnswers?.[essayIdx] || "").trim());
                return `<div class="recap-cell ${hasText ? "filled" : "empty"}">${q.number}. ${hasText ? "✎" : "—"}</div>`;
              }
              const chosen = att.answers[q.number - 1];
              return `<div class="recap-cell ${chosen ? "filled" : "empty"}">${q.number}. ${chosen ? chosen.toUpperCase() : "—"}</div>`;
            })
            .join("")}
        </div>
        ${
          state.resultShowAllDetail
            ? `
            <div class="recap-detail-list">
              ${pack.questions
                .map((q) => {
                  if (q.type === "essay") {
                    const essayIdx = q.number - pack.mcqCount - 1;
                    const essayText = (att.essayAnswers?.[essayIdx] || "").trim();
                    return `
                      <div class="recap-detail-item">
                        <div class="recap-detail-head">
                          <span style="color:var(--ink);">Uraian #${q.number}</span>
                          <span class="pastel-chip ${essayText ? "indigo" : "amber"}" style="padding:2px 8px;font-size:11px;">${essayText ? "Dijawab" : "Kosong"}</span>
                        </div>
                        <div class="recap-detail-prompt">${escapeHtml(q.prompt)}</div>
                        <div class="recap-detail-choice" style="color:${essayText ? "var(--indigo)" : "var(--ink-muted)"};white-space:pre-wrap;">${escapeHtml(essayText || "Tidak dijawab (Kosong)")}</div>
                      </div>
                    `;
                  }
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
                })
                .join("")}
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
  const pack = getActivePack();

  if (state.modal === "map") {
    const num = Number(state.progress.currentQuestion) || 1;
    const answeredCount = countTotalAnswered(pack, state.progress);
    const list = pack.questions.filter((q) => {
      if (state.mapFilter === "unanswered") return !isQuestionAnswered(pack, state.progress, q);
      if (state.mapFilter === "flagged") return state.progress.flaggedQuestions.includes(q.number);
      return true;
    });

    return `
      <div class="backdrop" id="modal-backdrop">
        <div class="sheet" role="dialog" aria-modal="true" aria-label="Peta ${pack.totalQuestions} Soal">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <div>
              <h3 class="card-title" style="margin:0;">Peta ${pack.totalQuestions} Soal</h3>
              <span style="font-size:12.5px;color:var(--ink-muted);">${answeredCount}/${pack.totalQuestions} Terjawab • ${state.progress.flaggedQuestions.length} Ragu-ragu</span>
            </div>
            <button class="btn btn-mint" id="btn-sheet-submit" style="width:auto;min-height:40px;padding:8px 14px;font-size:13px;">Kumpulkan</button>
          </div>
          <div class="filter-row">
            <button class="filter-chip ${state.mapFilter === "all" ? "active" : ""}" data-mfilter="all">Semua (${pack.totalQuestions})</button>
            <button class="filter-chip ${state.mapFilter === "unanswered" ? "active" : ""}" data-mfilter="unanswered">Belum Dijawab</button>
            <button class="filter-chip ${state.mapFilter === "flagged" ? "active" : ""}" data-mfilter="flagged">Ragu-ragu</button>
          </div>
          <div class="grid-5">
            ${
              list.length === 0
                ? `<div style="grid-column:1/-1;text-align:center;padding:24px;color:var(--ink-muted);font-size:13.5px;">Tidak ada soal pada kategori ini.</div>`
                : list
                    .map((q) => {
                      const ans = isQuestionAnswered(pack, state.progress, q);
                      const flg = state.progress.flaggedQuestions.includes(q.number);
                      const cls = [
                        "map-cell",
                        flg ? "flagged" : ans ? "answered" : "",
                        q.number === num ? "current" : ""
                      ].join(" ");
                      const label =
                        q.type === "essay"
                          ? ans
                            ? `${q.number}.✎`
                            : `${q.number}`
                          : state.progress.answers[q.number - 1]
                            ? `${q.number}.${state.progress.answers[q.number - 1]}`
                            : `${q.number}`;
                      return `<button class="${cls}" data-map-jump="${q.number}">${label}</button>`;
                    })
                    .join("")
            }
          </div>
        </div>
      </div>
    `;
  }

  if (state.modal === "submit") {
    const answeredCount = countTotalAnswered(pack, state.progress);
    const unanswered = pack.totalQuestions - answeredCount;
    const firstEmptyQuestion = pack.questions.find(
      (q) => !isQuestionAnswered(pack, state.progress, q)
    );
    const firstEmptyNum = firstEmptyQuestion ? firstEmptyQuestion.number : null;

    return `
      <div class="backdrop center" id="modal-backdrop">
        <div class="dialog" role="dialog" aria-modal="true">
          <h3 class="card-title" style="margin:0;">
            ${unanswered === 0 ? `Kumpulkan Semua ${pack.totalQuestions} Jawaban?` : `Masih Ada ${unanswered} Soal Kosong`}
          </h3>
          <p style="margin:0;font-size:14px;line-height:1.5;color:var(--ink-muted);">
            ${
              unanswered === 0
                ? `Seluruh ${pack.totalQuestions} soal pada paket ${escapeHtml(pack.shortLabel)} telah dijawab. Skor PG akhirmu akan langsung muncul setelah dikumpulkan.`
                : `Kamu baru menjawab ${answeredCount} dari ${pack.totalQuestions} soal. Sebaiknya lengkapi seluruh soal sebelum mengumpulkan.`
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
            Semua jawaban sementara pada paket ${escapeHtml(pack.shortLabel)} akan dihapus dan waktu direset ke 90 menit.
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
      const sPack = getExamPack(selectedStudent.examId);
      const essayNote =
        sPack.essayCount > 0
          ? ` • Uraian ${selectedStudent.essayAnsweredCount}/${sPack.essayCount}`
          : "";
      return `
        <div class="backdrop" id="modal-backdrop">
          <div class="sheet teacher-sheet" role="dialog" aria-modal="true" aria-label="Detail Recap Jawaban 1-${sPack.totalQuestions}">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
              <div style="display:flex;align-items:center;gap:8px;min-width:0;">
                <button class="icon-btn" id="btn-teacher-back-list" aria-label="Kembali ke Daftar">←</button>
                <div style="min-width:0;">
                  <h3 class="card-title" style="margin:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                    #${selectedStudent.arrivalRank} ${escapeHtml(selectedStudent.studentName)}
                  </h3>
                  <div style="font-size:11.5px;color:var(--ink-muted);">
                    ${escapeHtml(sPack.shortLabel)} • ${selectedStudent.studentNumber ? `${escapeHtml(selectedStudent.studentNumber)} • ` : ""}Skor PG ${selectedStudent.score}/${sPack.maxPgScore} (${selectedStudent.correctCount} B / ${selectedStudent.wrongCount} S / ${selectedStudent.unansweredCount} K${essayNote})
                  </div>
                </div>
              </div>
              <button class="icon-btn" id="btn-close-modal" title="Tutup" aria-label="Tutup">✕</button>
            </div>

            <div class="filter-row" style="flex-shrink:0;">
              <button class="filter-chip ${state.teacherDetailFilter === "all" ? "active" : ""}" data-tdfilter="all">Semua (${sPack.totalQuestions})</button>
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
            <button class="filter-chip ${state.teacherExamFilter === "all" ? "active" : ""}" data-tefilter="all">Semua Paket</button>
            ${EXAM_PACKS.map(
              (p) => `
              <button class="filter-chip ${state.teacherExamFilter === p.id ? "active" : ""}" data-tefilter="${escapeHtml(p.id)}">${escapeHtml(p.shortLabel)}</button>
            `
            ).join("")}
          </div>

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

  if (state.modal === "essay_fs" && state.activeResultAttempt) {
    const att = sanitizeSubmissionPayload(state.activeResultAttempt);
    const aPack = getExamPack(att.examId);
    const essayQs = aPack.questions.filter((q) => q.type === "essay");
    return `
      <div class="backdrop" id="modal-backdrop">
        <div class="sheet essay-fs-sheet" role="dialog" aria-modal="true" aria-label="Bukti Jawaban Uraian Siap Screenshot">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <div style="min-width:0;">
              <h3 class="card-title" style="margin:0;">Bukti Jawaban Uraian (21–25)</h3>
              <div style="font-size:11.5px;color:var(--ink-muted);">
                ${escapeHtml(att.studentName || "Siswa")}${att.studentNumber ? ` (${escapeHtml(att.studentNumber)})` : ""} • ${escapeHtml(aPack.shortLabel)} • PG ${att.score}/${aPack.maxPgScore}
              </div>
            </div>
            <button class="icon-btn" id="btn-close-modal" title="Tutup" aria-label="Tutup">✕</button>
          </div>

          <div class="teacher-scroll">
            <div class="essay-proof-list" style="margin-top:0;">
              ${essayQs
                .map((q) => {
                  const essayIdx = q.number - aPack.mcqCount - 1;
                  const essayText = (att.essayAnswers?.[essayIdx] || "").trim();
                  return `
                    <div class="essay-proof-item">
                      <div class="essay-proof-q">${q.number}. ${escapeHtml(q.prompt)}</div>
                      <div class="essay-proof-a ${essayText ? "" : "empty"}">${escapeHtml(essayText || "(Tidak dijawab / Kosong)")}</div>
                    </div>
                  `;
                })
                .join("")}
            </div>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;flex-shrink:0;">
            <button type="button" class="btn btn-outline" id="btn-close-modal-secondary">Tutup</button>
            <button type="button" class="btn btn-primary" id="btn-download-essay-pdf-modal">📄 Download PDF</button>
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
  const scoped =
    state.teacherExamFilter === "all"
      ? all
      : all.filter((item) => item.examId === state.teacherExamFilter);

  const count = scoped.length;
  const avg = count ? Math.round(scoped.reduce((s, a) => s + a.score, 0) / count) : 0;
  const maxScore = count ? Math.max(...scoped.map((a) => a.score)) : 0;
  const firstSubmitter = count ? scoped[0] : null;
  const firstLabel = firstSubmitter
    ? firstSubmitter.studentNumber
      ? firstSubmitter.studentNumber.split("/")[0].trim()
      : firstSubmitter.studentName.split(/\s+/)[0]
    : "—";

  const query = state.teacherSearch.trim().toLowerCase();
  let filtered = scoped.filter((item) => {
    if (!query) return true;
    return (
      item.studentName.toLowerCase().includes(query) ||
      item.studentNumber.toLowerCase().includes(query) ||
      item.examTitle.toLowerCase().includes(query)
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
            ${count === 0 ? "Belum ada murid yang submit ujian pada kategori ini. Saat murid selesai submit, namanya akan langsung muncul di sini dengan badge #1." : "Tidak ada murid yang cocok dengan pencarian."}
           </div>`
        : filtered
            .map((item) => {
              const sPack = getExamPack(item.examId);
              const pass = sPack.essayCount > 0 ? item.score >= 28 : item.score >= 70;
              const timeExact = new Date(item.completedAtMs).toLocaleTimeString("id-ID", {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit"
              });
              const essayBadge =
                sPack.essayCount > 0
                  ? ` • Uraian ${item.essayAnsweredCount}/${sPack.essayCount}`
                  : "";
              return `
                <div class="teacher-row">
                  <span class="rank-badge ${item.arrivalRank === 1 ? "first" : ""}" title="Urutan submit ke-${item.arrivalRank}">#${item.arrivalRank}</span>
                  <div style="flex:1;min-width:0;">
                    <div style="font-weight:700;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                      ${escapeHtml(item.studentName)}
                      ${item.studentNumber ? `<span style="color:var(--sky);font-size:12.5px;"> (${escapeHtml(item.studentNumber)})</span>` : ""}
                    </div>
                    <div style="font-size:11.5px;color:var(--ink-muted);margin-top:2px;">
                      <strong style="color:var(--indigo);">${escapeHtml(sPack.shortLabel)}</strong> • 🕒 ${escapeHtml(timeExact)} • ${item.correctCount} B / ${item.wrongCount} S / ${item.unansweredCount} K${essayBadge}
                    </div>
                  </div>
                  <button type="button" class="btn-mini-view" data-teacher-recap="${escapeHtml(item.id)}">Lihat 1–${sPack.totalQuestions}</button>
                  <span class="score-pill ${pass ? "pass" : "warn"}" style="width:46px;height:46px;font-size:16px;" title="${sPack.essayCount > 0 ? `Skor PG maks ${sPack.maxPgScore}` : "Skor maks 100"}">${item.score}</span>
                </div>
              `;
            })
            .join("")
    }
  `;
}

function renderTeacherStudentRecapBody(student) {
  const sPack = getExamPack(student.examId);
  const answers = sanitizeAnswers(student.answers, sPack.mcqCount);
  const essayAnswers = sanitizeEssayAnswers(student.essayAnswers, sPack.essayCount);

  const filteredQuestions = sPack.questions.filter((q) => {
    if (q.type === "essay") {
      if (state.teacherDetailFilter === "correct" || state.teacherDetailFilter === "wrong") {
        return false;
      }
      const essayIdx = q.number - sPack.mcqCount - 1;
      const hasText = Boolean((essayAnswers[essayIdx] || "").trim());
      if (state.teacherDetailFilter === "empty") return !hasText;
      return true;
    }
    const chosen = answers[q.number - 1];
    if (state.teacherDetailFilter === "correct") return chosen === q.correct;
    if (state.teacherDetailFilter === "wrong") return Boolean(chosen) && chosen !== q.correct;
    if (state.teacherDetailFilter === "empty") return !chosen;
    return true;
  });

  return `
    <div class="student-recap-grid">
      ${sPack.questions
        .map((q) => {
          if (q.type === "essay") {
            const essayIdx = q.number - sPack.mcqCount - 1;
            const hasText = Boolean((essayAnswers[essayIdx] || "").trim());
            return `<div class="recap-cell ${hasText ? "filled" : "empty"}">${q.number}. ${hasText ? "✎" : "—"}</div>`;
          }
          const chosen = answers[q.number - 1];
          const cls = !chosen ? "empty" : chosen === q.correct ? "correct" : "wrong";
          return `<div class="recap-cell ${cls}">${q.number}. ${chosen ? chosen.toUpperCase() : "—"}</div>`;
        })
        .join("")}
    </div>

    <div class="recap-detail-list">
      ${
        filteredQuestions.length === 0
          ? `<div style="text-align:center;padding:18px;color:var(--ink-muted);font-size:13px;">Tidak ada soal pada filter ini.</div>`
          : filteredQuestions
              .map((q) => {
                if (q.type === "essay") {
                  const essayIdx = q.number - sPack.mcqCount - 1;
                  const essayText = (essayAnswers[essayIdx] || "").trim();
                  return `
                    <div class="recap-detail-item">
                      <div class="recap-detail-head">
                        <span>Uraian #${q.number}</span>
                        <span class="pastel-chip ${essayText ? "indigo" : "amber"}" style="padding:2px 8px;font-size:11px;">${essayText ? "Perlu Nilai Guru (Maks 12)" : "Kosong"}</span>
                      </div>
                      <div class="recap-detail-prompt">${escapeHtml(q.prompt)}</div>
                      <div class="recap-detail-choice" style="color:${essayText ? "var(--ink)" : "var(--ink-muted)"};white-space:pre-wrap;">Jawaban murid: ${escapeHtml(essayText || "Tidak dijawab")}</div>
                      ${q.rubric ? `<div class="teacher-rubric-box">Panduan nilai: ${escapeHtml(q.rubric)}</div>` : ""}
                    </div>
                  `;
                }
                const chosen = answers[q.number - 1];
                const isCorrect = chosen === q.correct;
                const statusBadge = !chosen
                  ? `<span class="pastel-chip amber" style="padding:2px 8px;font-size:11px;">Kosong (Kunci: ${q.correct.toUpperCase()})</span>`
                  : isCorrect
                    ? `<span class="pastel-chip mint" style="padding:2px 8px;font-size:11px;">✓ Benar (${chosen.toUpperCase()})</span>`
                    : `<span class="pastel-chip coral" style="padding:2px 8px;font-size:11px;">✕ Salah (${chosen.toUpperCase()} • Kunci: ${q.correct.toUpperCase()})</span>`;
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
  const all = getMergedTeacherSubmissions();
  const rows =
    state.teacherExamFilter === "all"
      ? all
      : all.filter((r) => r.examId === state.teacherExamFilter);

  if (rows.length === 0) {
    showToast("Belum ada data nilai untuk diexport.");
    return;
  }
  const header = [
    "Urutan",
    "Paket Soal",
    "Waktu Submit",
    "Nama Siswa",
    "No Absen / Kelas",
    "Skor PG",
    "Benar PG",
    "Salah PG",
    "Kosong PG",
    "Uraian Dijawab",
    "Durasi",
    "Uraian 21",
    "Uraian 22",
    "Uraian 23",
    "Uraian 24",
    "Uraian 25"
  ];
  const lines = [
    header.join(","),
    ...rows.map((r) => {
      const dt = new Date(r.completedAtMs).toLocaleString("id-ID");
      const esc = (v) => `"${String(v ?? "").replaceAll('"', '""')}"`;
      const essays = Array.from({ length: 5 }, (_, i) => esc(r.essayAnswers?.[i] || ""));
      return [
        r.arrivalRank,
        esc(r.examTitle),
        esc(dt),
        esc(r.studentName),
        esc(r.studentNumber),
        r.score,
        r.correctCount,
        r.wrongCount,
        r.unansweredCount,
        r.essayAnsweredCount || 0,
        esc(formatDurationId(r.durationSeconds)),
        ...essays
      ].join(",");
    })
  ];
  const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `rekap-uas-inggris-${new Date().toISOString().slice(0, 10)}.csv`;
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

  document.querySelectorAll("[data-select-pack]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-select-pack");
      if (id) selectExamPack(id);
    });
  });

  const nameInput = document.getElementById("input-student-name");
  nameInput?.addEventListener("input", (e) => {
    const val = e.target.value.slice(0, 80);
    state.identity.studentName = val;
    state.progress.studentName = val;
    persistLocalProgress();
  });

  const numInput = document.getElementById("input-student-number");
  numInput?.addEventListener("input", (e) => {
    const val = e.target.value.slice(0, 30);
    state.identity.studentNumber = val;
    state.progress.studentNumber = val;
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
        state.resultShowAllDetail = false;
        state.pdfDownloaded = false;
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

  const essayInput = document.getElementById("input-essay-answer");
  essayInput?.addEventListener("input", (e) => {
    const qNum = Number(e.target.getAttribute("data-essay-num"));
    updateEssayAnswer(qNum, e.target.value);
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
  document.getElementById("btn-result-retake")?.addEventListener("click", () => {
    if (state.activeResultAttempt?.examId) {
      state.selectedExamId = getExamPack(state.activeResultAttempt.examId).id;
    }
    startFreshExam();
  });
  document.getElementById("btn-toggle-result-detail")?.addEventListener("click", () => {
    state.resultShowAllDetail = !state.resultShowAllDetail;
    render();
  });

  document.getElementById("btn-essay-fullscreen")?.addEventListener("click", () => {
    state.modal = "essay_fs";
    render();
  });

  const handleDownloadEssayPdf = () => {
    if (!state.activeResultAttempt) return;
    const att = sanitizeSubmissionPayload(state.activeResultAttempt);
    const aPack = getExamPack(att.examId);
    const bytes = buildEssayPdfBytes({ attempt: att, pack: aPack });
    const blob = new Blob([bytes], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = buildEssayPdfFilename(att, aPack);
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    state.pdfDownloaded = true;
    if (state.modal === "essay_fs") state.modal = null;
    render();
    showToast("PDF Hasil (Benar/Salah) diunduh! Upload ke grup guru & isi absen.");
  };

  document.getElementById("btn-download-essay-pdf")?.addEventListener("click", handleDownloadEssayPdf);
  document.getElementById("btn-download-essay-pdf-modal")?.addEventListener("click", handleDownloadEssayPdf);

  document.getElementById("btn-copy-attendance")?.addEventListener("click", async () => {
    if (!state.activeResultAttempt) return;
    const att = sanitizeSubmissionPayload(state.activeResultAttempt);
    const aPack = getExamPack(att.examId);
    const lines = [
      "Assalamu'alaikum Pak/Bu Guru, saya sudah selesai mengerjakan UAS Bahasa Inggris.",
      `Nama: ${att.studentName || "-"}`,
      `No. Absen / Kelas: ${att.studentNumber || "-"}`,
      `Paket Soal: ${aPack.shortLabel}`,
      `Skor PG: ${att.score}/${aPack.maxPgScore} (${att.correctCount} benar dari ${aPack.mcqCount})`
    ];
    if (aPack.essayCount > 0) {
      lines.push(`Uraian: ${att.essayAnsweredCount}/${aPack.essayCount} soal (PDF Benar/Salah PG & Uraian terlampir)`);
    } else {
      lines.push("Bukti PDF Benar/Salah PG terlampir.");
    }
    const msg = lines.join("\n");
    try {
      await navigator.clipboard.writeText(msg);
      showToast("Format absen tersalin! Silakan tempel di grup guru.");
    } catch {
      window.prompt("Salin teks absen berikut untuk dikirim ke grup guru:", msg);
    }
  });

  // Modal events
  document.getElementById("modal-backdrop")?.addEventListener("click", (e) => {
    if (e.target.id === "modal-backdrop") {
      closeModal();
    }
  });

  document.getElementById("btn-close-modal")?.addEventListener("click", closeModal);
  document.getElementById("btn-close-modal-secondary")?.addEventListener("click", closeModal);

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

  document.querySelectorAll("[data-tefilter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.teacherExamFilter = btn.getAttribute("data-tefilter");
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
