export const THINKING_STEPS = [
  "Fetching knowledge base...",
  "Encoding claim with BERT...",
  "Retrieving relevant documents...",
  "Cross-checking evidence...",
  "Building hierarchical reasoning...",
  "Finalizing verdict...",
];

export const EXAMPLE_CLAIMS = [
  "The Eiffel Tower is located in Paris.",
  "Albert Einstein won the Nobel Prize in Physics.",
  "The Great Wall of China is visible from space.",
  "Shakespeare was born in Stratford-upon-Avon.",
];

export const MAX_HISTORY_ITEMS = 10;
export const PROCESSING_STEP_INTERVAL_MS = 400;
export const SKELETON_DELAY_MS =
  THINKING_STEPS.length * PROCESSING_STEP_INTERVAL_MS;
export const REQUEST_DELAY_MS = SKELETON_DELAY_MS + 1200;
export const INITIAL_VIEW_TRANSITION_MS = 400;
