import SkeletonCard from "./SkeletonCard";
import ProcessingSteps from "./ProcessingSteps";

export default function LoadingState({
  dark,
  currentStep,
  showSkeleton,
  cardClass,
  subtextClass,
  textClass,
  isEditingClaim,
}) {
  return (
    <section
      className={[
        "w-full max-w-2xl mb-6 backdrop-blur-md border rounded-2xl p-6",
        cardClass,
        "transition-all duration-300",
        isEditingClaim ? "opacity-30" : "opacity-100",
      ].join(" ")}
      aria-live="polite"
      aria-label="Claim verification progress"
    >
      <p
        className={[
          "text-sm mb-4 font-semibold uppercase tracking-wider",
          subtextClass,
        ].join(" ")}
      >
        AI Reasoning
      </p>

      <ProcessingSteps currentStep={currentStep} textClass={textClass} />

      {showSkeleton && (
        <div className="mt-6 flex flex-col gap-3">
          <p
            className={[
              "text-xs uppercase tracking-wider",
              subtextClass,
            ].join(" ")}
          >
            Loading Evidence...
          </p>
          <SkeletonCard dark={dark} />
          <SkeletonCard dark={dark} />
          <SkeletonCard dark={dark} />
        </div>
      )}
    </section>
  );
}
