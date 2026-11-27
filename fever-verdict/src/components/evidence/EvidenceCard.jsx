import { ChevronDown, ChevronUp, FileText } from "lucide-react";
import { formatPercent } from "../../utils/formattingUtils";
import HighlightedText from "./HighlightedText";

export default function EvidenceCard({
  item,
  index,
  expanded,
  onToggle,
  visible,
  dark,
  textClass,
  subtextClass,
  keywords,
}) {
  const handleKeyDown = (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onToggle(index);
    }
  };

  const wikiPath = encodeURIComponent(item.doc.replace(/\s+/g, "_"));

  return (
    <article
      role="button"
      tabIndex={0}
      aria-expanded={expanded}
      onClick={() => onToggle(index)}
      onKeyDown={handleKeyDown}
      className={[
        "border rounded-xl p-4 cursor-pointer transition-all duration-300",
        "hover:border-blue-500/50 hover:shadow-lg hover:shadow-blue-500/10",
        "hover:-translate-y-0.5 hover:scale-[1.01]",
        dark ? "bg-white/5 border-white/10" : "bg-gray-50 border-gray-200",
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4",
      ].join(" ")}
    >
      <div className="flex justify-between items-center mb-2">
        <div className="flex items-center gap-1.5 text-blue-400">
          <FileText size={12} aria-hidden="true" />
          <span className="text-xs font-semibold">{item.doc}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className={"text-xs " + subtextClass}>
            score: {Number(item.score).toFixed(2)}
          </span>
          {expanded ? (
            <ChevronUp size={13} aria-hidden="true" />
          ) : (
            <ChevronDown size={13} aria-hidden="true" />
          )}
        </div>
      </div>

      <p className={"text-sm leading-relaxed " + textClass}>
        <HighlightedText text={item.sentence} keywords={keywords} />
      </p>

      {expanded && (
        <div
          className={[
            "mt-3 pt-3 border-t text-xs flex flex-col gap-1",
            dark ? "border-white/10" : "border-gray-200",
            subtextClass,
          ].join(" ")}
        >
          <p>
            Source: Wikipedia —{" "}
            <a
              href={"https://en.wikipedia.org/wiki/" + wikiPath}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(event) => event.stopPropagation()}
              className="text-blue-400 hover:text-blue-300 hover:underline transition-colors duration-200"
            >
              {item.doc}
            </a>
          </p>
          <p>
            Relevance:{" "}
            <span className={textClass}>{formatPercent(item.score, 0)}</span>{" "}
            match with claim
          </p>
          <p>Used in hierarchical attention layer for final reasoning</p>
        </div>
      )}
    </article>
  );
}
