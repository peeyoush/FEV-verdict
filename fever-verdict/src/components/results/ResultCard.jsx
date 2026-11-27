import { Copy, RefreshCw } from "lucide-react";
import RippleButton from "../common/RippleButton";
import VerdictCard from "./VerdictCard";
import ConfidenceChart from "./ConfidenceChart";
import EvidenceList from "../evidence/EvidenceList";

export default function ResultCard({
  result,
  style,
  dark,
  textClass,
  subtextClass,
  actionButtonClass,
  keywords,
  barWidth,
  verdictVisible,
  visibleCards,
  expandedEvidenceIndex,
  onToggleEvidence,
  copied,
  onCopy,
  onReset,
  isEditingClaim,
}) {
  const backgroundGradient = dark
    ? "linear-gradient(135deg, rgba(255,255,255,0.05), " + style.glow + ")"
    : "linear-gradient(135deg, rgba(255,255,255,0.9), " + style.glow + ")";

  return (
    <section
      className={[
        "w-full max-w-2xl backdrop-blur-md rounded-2xl p-6 shadow-2xl border",
        style.border,
        "transition-all duration-500",
        isEditingClaim
          ? "opacity-30 scale-[0.99] blur-[1px]"
          : "opacity-100 scale-100 blur-0",
      ].join(" ")}
      style={{ background: backgroundGradient }}
      aria-label="Claim verification result"
    >
      <VerdictCard
        label={result.label}
        style={style}
        visible={verdictVisible}
      />

      <ConfidenceChart
        result={result}
        style={style}
        barWidth={barWidth}
        dark={dark}
        subtextClass={subtextClass}
      />

      <div className={"mb-3 flex items-center gap-2 text-xs " + subtextClass}>
        <span className="bg-blue-500/10 text-blue-400 px-2 py-0.5 rounded font-semibold">
          highlighted
        </span>
        <span>= keywords matched from your claim</span>
      </div>

      <h2
        className={[
          "text-sm font-semibold mb-3 uppercase tracking-wider",
          subtextClass,
        ].join(" ")}
      >
        Evidence
      </h2>

      <EvidenceList
        evidence={result.evidence}
        expandedIndex={expandedEvidenceIndex}
        onToggle={onToggleEvidence}
        visibleCards={visibleCards}
        dark={dark}
        textClass={textClass}
        subtextClass={subtextClass}
        keywords={keywords}
      />

      <div className="mt-6 flex gap-3">
        <RippleButton
          onClick={onCopy}
          className={[
            "flex-1 text-sm border rounded-xl py-2 transition-all duration-200",
            "hover:scale-[1.02] flex items-center justify-center gap-2",
            actionButtonClass,
          ].join(" ")}
          rippleColor="rgba(99,102,241,0.2)"
        >
          <Copy size={14} aria-hidden="true" />
          <span>{copied ? "Copied!" : "Copy Result"}</span>
        </RippleButton>
        <RippleButton
          onClick={onReset}
          className={[
            "flex-1 text-sm border rounded-xl py-2 transition-all duration-200",
            "hover:scale-[1.02] flex items-center justify-center gap-2",
            actionButtonClass,
          ].join(" ")}
          rippleColor="rgba(99,102,241,0.2)"
        >
          <RefreshCw size={14} aria-hidden="true" />
          <span>New Claim</span>
        </RippleButton>
      </div>
    </section>
  );
}
