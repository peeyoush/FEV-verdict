import { THINKING_STEPS } from "../../constants/appConstants";

export default function ProcessingSteps({ currentStep, textClass }) {
  return (
    <div className="flex flex-col gap-2">
      {THINKING_STEPS.map((step, index) => {
        const isActive = index <= currentStep;

        return (
          <div
            key={step}
            className={[
              "text-sm transition-all duration-300 flex items-center gap-2",
              isActive
                ? textClass + " opacity-100 translate-x-0"
                : "text-gray-600 opacity-40 -translate-x-2",
            ].join(" ")}
          >
            <span
              className={[
                "w-1.5 h-1.5 rounded-full shrink-0",
                isActive ? "bg-violet-400" : "bg-gray-600",
              ].join(" ")}
            />
            {step}
          </div>
        );
      })}
    </div>
  );
}
