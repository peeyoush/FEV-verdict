import { CheckCircle, HelpCircle, XCircle } from "lucide-react";

const verdictIcons = {
  SUPPORTS: CheckCircle,
  REFUTES: XCircle,
  "NOT ENOUGH INFO": HelpCircle,
};

export default function VerdictCard({
  label,
  style,
  visible,
}) {
  const VerdictIcon = verdictIcons[label] || HelpCircle;

  return (
    <div
      className={[
        "flex items-center justify-center gap-3 text-2xl font-bold",
        "border rounded-xl py-4 mb-4 transition-all duration-700",
        style.text,
        style.border,
        visible ? "shadow-lg " + style.pulse : "opacity-0 scale-95",
      ].join(" ")}
      style={{ textShadow: visible ? "0 0 20px currentColor" : "none" }}
      aria-live="polite"
    >
      <VerdictIcon size={24} aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}
