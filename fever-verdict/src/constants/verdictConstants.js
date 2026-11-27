export const VERDICT_STYLES = {
  SUPPORTS: {
    text: "text-green-400",
    border: "border-green-500",
    bar: "from-green-400 to-emerald-500",
    glow: "rgba(74,222,128,0.15)",
    pulse: "shadow-green-500/50",
  },
  REFUTES: {
    text: "text-red-400",
    border: "border-red-500",
    bar: "from-red-400 to-rose-500",
    glow: "rgba(248,113,113,0.15)",
    pulse: "shadow-red-500/50",
  },
  "NOT ENOUGH INFO": {
    text: "text-yellow-400",
    border: "border-yellow-500",
    bar: "from-yellow-400 to-orange-400",
    glow: "rgba(251,191,36,0.15)",
    pulse: "shadow-yellow-500/50",
  },
};

export const DEFAULT_VERDICT_STYLE = VERDICT_STYLES["NOT ENOUGH INFO"];
