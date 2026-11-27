import { Scale, Zap } from "lucide-react";
import { EXAMPLE_CLAIMS } from "../../constants/appConstants";
import RippleButton from "../common/RippleButton";

export default function WelcomeClaimInput({
  claim,
  onClaimChange,
  onVerify,
  loading,
  themeClasses,
}) {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-6">
      <div className="text-center mb-10 w-full max-w-2xl">
        <div className="flex items-center justify-center gap-3 mb-2">
          <Scale size={36} className="text-violet-400" aria-hidden="true" />
          <h1 className="text-4xl font-bold tracking-tight">FEVER Verdict</h1>
        </div>
        <p className={"mt-2 text-sm " + themeClasses.subtext}>
          AI-powered claim verification using hierarchical evidence reasoning
        </p>
      </div>

      <div
        className={[
          "w-full max-w-2xl backdrop-blur-md rounded-2xl p-6 shadow-lg border",
          themeClasses.card,
        ].join(" ")}
      >
        <label
          htmlFor="welcome-claim"
          className={"text-sm mb-2 block " + themeClasses.subtext}
        >
          Enter a claim to verify
        </label>
        <textarea
          id="welcome-claim"
          rows={3}
          value={claim}
          onChange={(event) => onClaimChange(event.target.value)}
          placeholder={'e.g. "The Eiffel Tower is located in Paris."'}
          className={[
            "w-full rounded-xl p-4 text-sm border focus:outline-none",
            "focus:border-blue-500 resize-none transition-all duration-200",
            themeClasses.input,
          ].join(" ")}
        />
        <div className={"text-right text-xs mt-1 " + themeClasses.subtext}>
          {claim.length} characters
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {EXAMPLE_CLAIMS.map((exampleClaim) => (
            <RippleButton
              key={exampleClaim}
              onClick={() => onClaimChange(exampleClaim)}
              className={[
                "text-xs border rounded-full px-3 py-1 transition-all duration-200",
                "hover:scale-105",
                themeClasses.chip,
              ].join(" ")}
              rippleColor="rgba(99,102,241,0.2)"
            >
              {exampleClaim.length > 35
                ? exampleClaim.slice(0, 35) + "..."
                : exampleClaim}
            </RippleButton>
          ))}
        </div>

        <RippleButton
          onClick={onVerify}
          disabled={loading || !claim.trim()}
          className={[
            "mt-4 w-full bg-gradient-to-r from-blue-600 to-violet-600",
            "hover:from-blue-500 hover:to-violet-500 disabled:opacity-40",
            "disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl",
            "transition-all duration-200 active:scale-95 hover:shadow-lg",
            "hover:shadow-blue-500/30",
          ].join(" ")}
          rippleColor="rgba(255,255,255,0.25)"
        >
          <span className="flex items-center justify-center gap-2">
            <Zap size={16} aria-hidden="true" />
            <span>Verify Claim</span>
          </span>
        </RippleButton>
      </div>
    </div>
  );
}
