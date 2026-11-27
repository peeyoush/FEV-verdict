import { postJson } from "./api";

function toNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

export async function verifyClaim(claim, signal) {
  const data = await postJson("/predict", { claim }, signal);

  if (!data || typeof data.label !== "string") {
    throw new Error("The backend returned an unexpected verdict response.");
  }

  const breakdown = Object.entries(data.breakdown || {}).map(
    ([label, value]) => ({
      label,
      value: toNumber(value),
    }),
  );

  const evidence = Array.isArray(data.evidence)
    ? data.evidence.map((item) => ({
        doc: String(item.doc || "Unknown source"),
        sentence: String(item.sentence || ""),
        score: toNumber(item.score),
      }))
    : [];

  return {
    label: data.label,
    confidence: toNumber(data.confidence),
    breakdown,
    evidence,
  };
}
