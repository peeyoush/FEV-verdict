import { formatPercent } from "../../utils/formattingUtils";

export default function ConfidenceChart({
  result,
  style,
  barWidth,
  dark,
  subtextClass,
}) {
  const trackClass = dark ? "bg-white/10" : "bg-gray-200";

  return (
    <>
      <div className="mb-4">
        <div className={"flex justify-between text-sm mb-1 " + subtextClass}>
          <span>Overall Confidence</span>
          <span>{formatPercent(result.confidence)}</span>
        </div>
        <div className={"w-full rounded-full h-2.5 overflow-hidden " + trackClass}>
          <div
            className={[
              "h-2.5 rounded-full bg-gradient-to-r",
              style.bar,
              "transition-all duration-1000 ease-out",
            ].join(" ")}
            style={{ width: barWidth + "%" }}
          />
        </div>
      </div>

      <div className="mb-6 flex flex-col gap-2">
        {result.breakdown.map((item) => (
          <div key={item.label}>
            <div
              className={"flex justify-between text-xs mb-1 " + subtextClass}
            >
              <span>{item.label}</span>
              <span>{formatPercent(item.value, 0)}</span>
            </div>
            <div
              className={"w-full rounded-full h-1.5 overflow-hidden " + trackClass}
            >
              <div
                className={[
                  "h-1.5 rounded-full bg-gradient-to-r opacity-60",
                  style.bar,
                  "transition-all duration-1000 ease-out",
                ].join(" ")}
                style={{
                  width: (barWidth > 0 ? item.value * 100 : 0) + "%",
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
