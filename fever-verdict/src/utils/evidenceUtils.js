const STOPWORDS = new Set([
  "the",
  "a",
  "an",
  "is",
  "are",
  "was",
  "were",
  "in",
  "on",
  "at",
  "of",
  "and",
  "or",
  "to",
  "for",
  "it",
  "its",
  "that",
  "this",
  "with",
  "by",
  "from",
  "as",
  "be",
  "been",
  "has",
  "have",
  "had",
  "not",
  "but",
  "so",
  "if",
  "than",
  "then",
  "there",
  "their",
]);

export function getClaimKeywords(claim) {
  const words = claim
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .split(/\s+/);

  return new Set(
    words.filter((word) => word.length > 2 && !STOPWORDS.has(word)),
  );
}
