const REDIS_HASH_KEY = "uas_inggris_ix:submissions";
const MAX_MCQ = 50;
const MAX_ESSAY = 5;

function getRedisConfig() {
  const url = (
    process.env.KV_REST_API_URL ||
    process.env.UPSTASH_REDIS_REST_URL ||
    ""
  )
    .trim()
    .replace(/\/+$/, "");
  const token = (
    process.env.KV_REST_API_TOKEN ||
    process.env.UPSTASH_REDIS_REST_TOKEN ||
    ""
  ).trim();
  if (!url || !token) return null;
  return { url, token };
}

function getMemoryStore() {
  if (!globalThis.__uasInggrisSubmissionsMap) {
    globalThis.__uasInggrisSubmissionsMap = new Map();
  }
  return globalThis.__uasInggrisSubmissionsMap;
}

function sanitizeAnswers(arr, count) {
  const len = Math.max(1, Math.min(MAX_MCQ, Math.trunc(Number(count) || MAX_MCQ)));
  return Array.from({ length: len }, (_, i) => {
    const v = typeof arr?.[i] === "string" ? arr[i].trim().toLowerCase() : "";
    return v === "a" || v === "b" || v === "c" || v === "d" ? v : "";
  });
}

function sanitizeEssayAnswers(arr, count) {
  const len = Math.max(0, Math.min(MAX_ESSAY, Math.trunc(Number(count) || 0)));
  if (len === 0) return [];
  return Array.from({ length: len }, (_, i) =>
    typeof arr?.[i] === "string" ? arr[i].trim().slice(0, 2000) : ""
  );
}

function sanitizePayload(raw) {
  if (!raw || typeof raw !== "object") return null;
  const studentName = String(raw.studentName || "").trim().slice(0, 80);
  if (!studentName) return null;

  const examId = String(raw.examId || "ix_50pg").trim().slice(0, 40) || "ix_50pg";
  const examTitle = String(raw.examTitle || "Kelas IX (50 PG)").trim().slice(0, 60);
  const rawLen = Array.isArray(raw.answers) ? raw.answers.length : MAX_MCQ;
  const mcqCount = Math.max(
    1,
    Math.min(MAX_MCQ, Math.trunc(Number(raw.mcqCount) || rawLen || MAX_MCQ))
  );
  const essayCount = Math.max(
    0,
    Math.min(MAX_ESSAY, Math.trunc(Number(raw.essayCount) || (Array.isArray(raw.essayAnswers) ? raw.essayAnswers.length : 0)))
  );
  const maxPgScore = Math.max(
    1,
    Math.min(100, Math.trunc(Number(raw.maxPgScore) || mcqCount * 2))
  );

  const answers = sanitizeAnswers(raw.answers, mcqCount);
  const essayAnswers = sanitizeEssayAnswers(raw.essayAnswers, essayCount);
  const answeredMcq = answers.filter(Boolean).length;
  const essayAnsweredCount = essayAnswers.filter((t) => t.length > 0).length;

  const unansweredCount =
    typeof raw.unansweredCount === "number"
      ? Math.max(0, Math.min(mcqCount, Math.trunc(raw.unansweredCount)))
      : Math.max(0, mcqCount - answeredMcq);
  const correctCount = Math.max(
    0,
    Math.min(mcqCount, Math.trunc(Number(raw.correctCount) || 0))
  );
  const wrongCount =
    typeof raw.wrongCount === "number"
      ? Math.max(0, Math.min(mcqCount, Math.trunc(raw.wrongCount)))
      : Math.max(0, mcqCount - correctCount - unansweredCount);

  return {
    id: String(raw.id || `att_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`).slice(
      0,
      100
    ),
    examId,
    examTitle,
    mcqCount,
    essayCount,
    maxPgScore,
    studentName,
    studentNumber: String(raw.studentNumber || "").trim().slice(0, 30),
    answers,
    essayAnswers,
    essayAnsweredCount,
    score: Math.max(0, Math.min(100, Math.trunc(Number(raw.score) || 0))),
    correctCount,
    wrongCount,
    unansweredCount,
    durationSeconds: Math.max(0, Math.trunc(Number(raw.durationSeconds) || 0)),
    completedAtMs: Number(raw.completedAtMs) || Date.now()
  };
}

async function runRedisCommand(cfg, commandParts) {
  const res = await fetch(cfg.url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(commandParts)
  });
  if (!res.ok) {
    throw new Error(`Redis HTTP ${res.status}`);
  }
  const data = await res.json();
  if (data.error) {
    throw new Error(data.error);
  }
  return data.result;
}

function parseBody(req) {
  if (!req.body) return null;
  if (typeof req.body === "string") {
    try {
      return JSON.parse(req.body);
    } catch {
      return null;
    }
  }
  return req.body;
}

function setCorsAndNoCache(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
}

module.exports = async function handler(req, res) {
  setCorsAndNoCache(res);

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  const redis = getRedisConfig();
  const memoryStore = getMemoryStore();

  try {
    if (req.method === "GET") {
      let submissions = [];
      let storage = "memory";
      let persistent = false;

      if (redis) {
        const rawList = await runRedisCommand(redis, ["HVALS", REDIS_HASH_KEY]);
        storage = "redis";
        persistent = true;
        if (Array.isArray(rawList)) {
          for (const entry of rawList) {
            try {
              const parsed = typeof entry === "string" ? JSON.parse(entry) : entry;
              const clean = sanitizePayload(parsed);
              if (clean) submissions.push(clean);
            } catch {
              // Skip malformed entry
            }
          }
        }
      } else {
        submissions = [...memoryStore.values()];
      }

      submissions.sort((a, b) => (a.completedAtMs || 0) - (b.completedAtMs || 0));

      return res.status(200).json({
        ok: true,
        storage,
        persistent,
        count: submissions.length,
        submissions
      });
    }

    if (req.method === "POST") {
      const payload = sanitizePayload(parseBody(req));
      if (!payload) {
        return res.status(400).json({
          ok: false,
          error: "Data submit tidak valid (nama siswa wajib diisi)."
        });
      }

      memoryStore.set(payload.id, payload);

      let storage = "memory";
      let persistent = false;
      if (redis) {
        await runRedisCommand(redis, [
          "HSET",
          REDIS_HASH_KEY,
          payload.id,
          JSON.stringify(payload)
        ]);
        storage = "redis";
        persistent = true;
      }

      return res.status(200).json({
        ok: true,
        storage,
        persistent,
        id: payload.id
      });
    }

    return res.status(405).json({ ok: false, error: "Method not allowed" });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      error: err?.message || "Server error"
    });
  }
};
