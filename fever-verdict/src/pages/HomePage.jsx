import { useEffect, useRef, useState } from "react";
import { Scale } from "lucide-react";
import ParticleBackground from "../components/background/ParticleBackground";
import ClaimInput from "../components/claim/ClaimInput";
import WelcomeClaimInput from "../components/claim/WelcomeClaimInput";
import ErrorNotice from "../components/common/ErrorNotice";
import Sidebar from "../components/layout/Sidebar";
import LoadingState from "../components/loading/LoadingState";
import ResultCard from "../components/results/ResultCard";
import { INITIAL_VIEW_TRANSITION_MS } from "../constants/appConstants";
import {
  DEFAULT_VERDICT_STYLE,
  VERDICT_STYLES,
} from "../constants/verdictConstants";
import { useClaimVerification } from "../hooks/useClaimVerification";
import { useTheme } from "../hooks/useTheme";
import { buildCopyText } from "../utils/formattingUtils";
import { getClaimKeywords } from "../utils/evidenceUtils";
import { getThemeClasses } from "../utils/themeUtils";

export default function HomePage() {
  const { dark, toggleTheme } = useTheme();
  const {
    result,
    loading,
    thinkingStep,
    showSkeleton,
    error,
    history,
    verifyClaim,
    showSavedResult,
    clearResult,
  } = useClaimVerification();

  const [claim, setClaim] = useState("");
  const [hasSearched, setHasSearched] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [lastSearchedClaim, setLastSearchedClaim] = useState("");
  const [isEditingClaim, setIsEditingClaim] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showHistory, setShowHistory] = useState(false);
  const [expandedEvidenceIndex, setExpandedEvidenceIndex] = useState(null);
  const [keywords, setKeywords] = useState(new Set());
  const [barWidth, setBarWidth] = useState(0);
  const [verdictVisible, setVerdictVisible] = useState(false);
  const [visibleCards, setVisibleCards] = useState([]);
  const [copied, setCopied] = useState(false);
  const textareaRef = useRef(null);
  const transitionTimer = useRef(null);
  const copyTimer = useRef(null);
  const themeClasses = getThemeClasses(dark);

  useEffect(() => {
    if (!result) {
      setBarWidth(0);
      setVerdictVisible(false);
      setVisibleCards([]);
      return undefined;
    }

    setBarWidth(0);
    setVerdictVisible(false);
    setVisibleCards([]);

    const verdictTimer = window.setTimeout(() => {
      setVerdictVisible(true);
    }, 100);
    const confidenceTimer = window.setTimeout(() => {
      setBarWidth(result.confidence * 100);
    }, 300);
    const evidenceTimers = result.evidence.map((item, index) =>
      window.setTimeout(() => {
        setVisibleCards((currentCards) => [...currentCards, index]);
      }, 300 + index * 200),
    );

    return () => {
      window.clearTimeout(verdictTimer);
      window.clearTimeout(confidenceTimer);
      evidenceTimers.forEach((timerId) => window.clearTimeout(timerId));
    };
  }, [result]);

  useEffect(() => {
    return () => {
      window.clearTimeout(transitionTimer.current);
      window.clearTimeout(copyTimer.current);
    };
  }, []);

  function handleVerify() {
    const normalizedClaim = claim.trim();

    if (!normalizedClaim) {
      return;
    }

    const isSameSuccessfulClaim =
      hasSearched &&
      normalizedClaim === lastSearchedClaim.trim() &&
      Boolean(result);

    if (isSameSuccessfulClaim) {
      return;
    }

    setIsEditingClaim(false);
    setLastSearchedClaim(normalizedClaim);
    textareaRef.current?.blur();
    setExpandedEvidenceIndex(null);
    setKeywords(getClaimKeywords(normalizedClaim));

    if (!hasSearched) {
      setIsTransitioning(true);
      window.clearTimeout(transitionTimer.current);
      transitionTimer.current = window.setTimeout(() => {
        setHasSearched(true);
        setIsTransitioning(false);
      }, INITIAL_VIEW_TRANSITION_MS);
    }

    verifyClaim(normalizedClaim);
  }

  function handleReset() {
    window.clearTimeout(transitionTimer.current);
    clearResult();
    setClaim("");
    setHasSearched(false);
    setIsEditingClaim(false);
    setIsTransitioning(false);
    setLastSearchedClaim("");
    setExpandedEvidenceIndex(null);
    setKeywords(new Set());
    setCopied(false);
  }

  function handleSelectHistory(item) {
    window.clearTimeout(transitionTimer.current);
    showSavedResult(item.result);
    setClaim(item.claim);
    setLastSearchedClaim(item.claim);
    setHasSearched(true);
    setIsTransitioning(false);
    setIsEditingClaim(false);
    setExpandedEvidenceIndex(null);
    setKeywords(getClaimKeywords(item.claim));
    setShowHistory(false);
  }

  async function handleCopyResult() {
    if (!result) {
      return;
    }

    try {
      await navigator.clipboard.writeText(buildCopyText(claim, result));
      setCopied(true);
      window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setCopied(false), 2000);
    } catch (copyError) {
      console.error("Could not copy the verification result:", copyError);
    }
  }

  const verdictStyle = result
    ? VERDICT_STYLES[result.label] || DEFAULT_VERDICT_STYLE
    : null;

  return (
    <div
      className={[
        "min-h-screen flex transition-colors duration-300",
        themeClasses.background,
        themeClasses.text,
      ].join(" ")}
    >
      <ParticleBackground dark={dark} />
      {dark && (
        <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-violet-600/10 rounded-full blur-3xl pointer-events-none z-0" />
      )}

      <Sidebar
        dark={dark}
        onToggleTheme={toggleTheme}
        history={history}
        showHistory={showHistory}
        onToggleHistory={(nextValue) => {
          setShowHistory((currentValue) =>
            typeof nextValue === "boolean" ? nextValue : !currentValue,
          );
        }}
        onSelectHistory={handleSelectHistory}
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen((isOpen) => !isOpen)}
        themeClasses={themeClasses}
      />

      <main
        className={[
          "flex-1 flex flex-col transition-all duration-300 relative z-10",
          sidebarOpen ? "ml-64" : "ml-14",
        ].join(" ")}
      >
        {!hasSearched && (
          <div
            className={[
              "transition-all duration-400",
              isTransitioning
                ? "opacity-0 scale-95 -translate-y-4"
                : "opacity-100 scale-100",
            ].join(" ")}
          >
            <WelcomeClaimInput
              claim={claim}
              onClaimChange={setClaim}
              onVerify={handleVerify}
              loading={loading}
              themeClasses={themeClasses}
            />
          </div>
        )}

        {hasSearched && (
          <div className="flex flex-col items-center justify-start px-6 py-6">
            <div className="flex items-center justify-center gap-2 mb-6 w-full max-w-2xl">
              <Scale
                size={20}
                className="text-violet-400"
                aria-hidden="true"
              />
              <h1 className="text-lg font-bold tracking-tight">FEVER Verdict</h1>
            </div>

            <ClaimInput
              claim={claim}
              onClaimChange={setClaim}
              textareaRef={textareaRef}
              isEditing={isEditingClaim}
              onEditingChange={setIsEditingClaim}
              lastSearchedClaim={lastSearchedClaim}
              loading={loading}
              canRetry={Boolean(error)}
              onVerify={handleVerify}
              onReset={handleReset}
              themeClasses={themeClasses}
            />

            {loading && (
              <LoadingState
                dark={dark}
                currentStep={thinkingStep}
                showSkeleton={showSkeleton}
                cardClass={themeClasses.card}
                subtextClass={themeClasses.subtext}
                textClass={themeClasses.text}
                isEditingClaim={isEditingClaim}
              />
            )}

            <ErrorNotice message={error} dark={dark} />

            {result && verdictStyle && (
              <ResultCard
                result={result}
                style={verdictStyle}
                dark={dark}
                textClass={themeClasses.text}
                subtextClass={themeClasses.subtext}
                actionButtonClass={themeClasses.actionButton}
                keywords={keywords}
                barWidth={barWidth}
                verdictVisible={verdictVisible}
                visibleCards={visibleCards}
                expandedEvidenceIndex={expandedEvidenceIndex}
                onToggleEvidence={(index) => {
                  setExpandedEvidenceIndex((currentIndex) =>
                    currentIndex === index ? null : index,
                  );
                }}
                copied={copied}
                onCopy={handleCopyResult}
                onReset={handleReset}
                isEditingClaim={isEditingClaim}
              />
            )}
          </div>
        )}
      </main>
    </div>
  );
}
