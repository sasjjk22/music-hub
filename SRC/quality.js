export const QUALITY_LEVELS = ["super", "high", "standard", "low"];

export const QUALITY_RULES = {
  super: {
    id: "super",
    label: "无损优先",
    gdBrs: ["999", "740", "320", "192"],
    kuwoBrs: ["2000kflac", "320kmp3", "192kmp3", "128kmp3"],
    miguRanks: { ZQ: 5, SQ: 4, HQ: 3, PQ: 2, LQ: 1 },
    vkeysQs: [4, 3, 2],
    kugouBrs: ["999", "320"],
    biliPick: "best",
    minBitrateKbps: 44,
  },
  high: {
    id: "high",
    label: "高清 320k",
    gdBrs: ["320", "192", "128"],
    kuwoBrs: ["320kmp3", "192kmp3", "128kmp3"],
    miguRanks: { HQ: 3, PQ: 2, LQ: 1 },
    vkeysQs: [3, 2],
    kugouBrs: ["320"],
    biliPick: "best",
    minBitrateKbps: 44,
  },
  standard: {
    id: "standard",
    label: "标准 192k",
    gdBrs: ["192", "128"],
    kuwoBrs: ["192kmp3", "128kmp3"],
    miguRanks: { PQ: 3, HQ: 2, LQ: 1 },
    vkeysQs: [2, 1],
    kugouBrs: ["192", "128"],
    biliPick: "mid",
    minBitrateKbps: 44,
  },
  low: {
    id: "low",
    label: "流畅 128k",
    gdBrs: ["128"],
    kuwoBrs: ["128kmp3"],
    miguRanks: { LQ: 3, PQ: 2 },
    vkeysQs: [1],
    kugouBrs: ["128"],
    biliPick: "low",
    minBitrateKbps: 40,
  },
};

export function normalizeQuality(q) {
  const raw = String(q || "high").trim().toLowerCase();
  if (["super", "flac", "flac24bit", "lossless", "sq", "zq", "999", "740"].includes(raw)) return "super";
  if (["high", "hq", "320", "320k"].includes(raw)) return "high";
  if (["standard", "std", "192", "192k"].includes(raw)) return "standard";
  if (["low", "lq", "128", "128k"].includes(raw)) return "low";
  return "high";
}

export function getQualityRule(q) {
  return QUALITY_RULES[normalizeQuality(q)] || QUALITY_RULES.high;
}

export function pickBiliAudioStream(audios, q) {
  if (!Array.isArray(audios) || !audios.length) return null;
  const sorted = [...audios].sort((a, b) => (b.bandwidth || 0) - (a.bandwidth || 0));
  const mode = getQualityRule(q).biliPick;
  if (mode === "low") return sorted[sorted.length - 1];
  if (mode === "mid") return sorted[Math.min(1, sorted.length - 1)];
  return sorted[0];
}

export function getMinSizeKb(durationSec, q) {
  const rule = getQualityRule(q);
  if (durationSec >= 90) return Math.max(320, Math.round(durationSec * (rule.minBitrateKbps / 8)));
  return durationSec === 0 ? 320 : 0;
}
