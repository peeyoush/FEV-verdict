import { FileText, RefreshCw, Zap } from "lucide-react";
import { EXAMPLE_CLAIMS } from "../../constants/appConstants";
import RippleButton from "../common/RippleButton";

export default function ClaimInput({
  claim,
  onClaimChange,
  textareaRef,
  isEditing,
  onEditingChange,
  lastSearchedClaim,
  canRetry,
  loading,
  onVerify,
  onReset,
  themeClasses,
}) {
  const claimHasChanged =
    claim.trim() !== lastSearchedClaim.trim();
  const showEditButton = !claimHasChanged && !canRetry;

  return (
    <div
      className={[
        "w-full max-w-2xl backdrop-blur-md rounded-2xl shadow-lg border",
        "mb-6 transition-all duration-400 ease-in-out",
        themeClasses.card,
        isEditing ? "p-6" : "p-4",
      ].join(" ")}
    >
      <textarea
        ref={textareaRef}
        rows={isEditing ? 4 : 2}
        value={claim}
        onChange={(event) => onClaimChange(event.target.value)}
        onFocus={() => onEditingChange(true)}
        onBlur={() => onEditingChange(false)}
        placeholder={'e.g. "The Eiffel Tower is located in Paris."'}
        className={[
          "w-full rounded-xl p-3 text-sm border focus:outline-none",
          "focus:border-blue-500 resize-none transition-all duration-400",
          themeClasses.input,
        ].join(" ")}
      />

      {isEditing && (
        <div className="animate-fadeIn">
          <div
            className={[
              "text-right text-xs mt-1 mb-3",
              themeClasses.subtext,
            ].join(" ")}
          >
            {claim.length} characters
          </div>
          <div className="flex flex-wrap gap-2 mb-0">
            {!claimHasChanged &&
              EXAMPLE_CLAIMS.map((exampleClaim) => (
                <RippleButton
                  key={exampleClaim}
                  onClick={() => onClaimChange(exampleClaim)}
                  className={[
                    "text-xs border rounded-full px-3 py-1",
                    "transition-all duration-200 hover:scale-105",
                    themeClasses.chip,
                  ].join(" ")}
                  rippleColor="rgba(99,102,241,0.2)"
                  onMouseDown={(event) => event.preventDefault()}
                >
                  {exampleClaim.length > 35
                    ? exampleClaim.slice(0, 35) + "..."
                    : exampleClaim}
                </RippleButton>
              ))}
          </div>
        </div>
      )}

      <div className={["flex gap-2", isEditing ? "mt-4" : "mt-3"].join(" ")}>
        {showEditButton ? (
          <RippleButton
            onClick={() => textareaRef.current?.focus()}
            className={[
              "flex-1 bg-gradient-to-r from-blue-600 to-violet-600",
              "hover:from-blue-500 hover:to-violet-500 text-white font-semibold",
              "py-2 rounded-xl transition-all duration-200 active:scale-95",
              "hover:shadow-lg hover:shadow-blue-500/30 text-sm",
            ].join(" ")}
            rippleColor="rgba(255,255,255,0.25)"
          >
            <span className="flex items-center justify-center gap-2">
              <FileText size={14} aria-hidden="true" />
              <span>Edit</span>
            </span>
          </RippleButton>
        ) : (
          <RippleButton
            onClick={() => {
              onEditingChange(false);
              onVerify();
            }}
            disabled={loading || !claim.trim()}
            className={[
              "flex-1 bg-gradient-to-r from-blue-600 to-violet-600",
              "hover:from-blue-500 hover:to-violet-500 disabled:opacity-40",
              "disabled:cursor-not-allowed text-white font-semibold py-2",
              "rounded-xl transition-all duration-200 active:scale-95",
              "hover:shadow-lg hover:shadow-blue-500/30 text-sm",
            ].join(" ")}
            rippleColor="rgba(255,255,255,0.25)"
            onMouseDown={(event) => event.preventDefault()}
          >
            <span className="flex items-center justify-center gap-2">
              <Zap
                size={14}
                className={loading ? "animate-pulse" : ""}
                aria-hidden="true"
              />
              <span>{loading ? "Analyzing..." : "Verify"}</span>
            </span>
          </RippleButton>
        )}
        <RippleButton
          onClick={() => {
            onEditingChange(false);
            onReset();
          }}
          aria-label="Start a new claim"
          className={[
            "px-4 py-2 rounded-xl border text-sm transition-all duration-200",
            "hover:scale-[1.02]",
            themeClasses.actionButton,
          ].join(" ")}
          rippleColor="rgba(99,102,241,0.2)"
          onMouseDown={(event) => event.preventDefault()}
        >
          <RefreshCw size={14} aria-hidden="true" />
        </RippleButton>
      </div>
    </div>
  );
}
