export function formatPercent(value, decimalPlaces = 1) {
  const numericValue = Number(value);

  if (!Number.isFinite(numericValue)) {
    return "0.0%";
  }

  return (numericValue * 100).toFixed(decimalPlaces) + "%";
}

export function buildCopyText(claim, result) {
  const evidenceLines = result.evidence
    .map((item) => "- [" + item.doc + "] " + item.sentence)
    .join("\n");

  return [
    "Claim: " + claim,
    "Verdict: " + result.label,
    "Confidence: " + formatPercent(result.confidence),
    "",
    "Evidence:",
    evidenceLines,
  ].join("\n");
}
