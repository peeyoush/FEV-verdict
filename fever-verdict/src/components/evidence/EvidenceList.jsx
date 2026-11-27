import EvidenceCard from "./EvidenceCard";

export default function EvidenceList({
  evidence,
  expandedIndex,
  onToggle,
  visibleCards,
  dark,
  textClass,
  subtextClass,
  keywords,
}) {
  return (
    <div className="flex flex-col gap-3">
      {evidence.map((item, index) => (
        <EvidenceCard
          key={item.doc + "-" + index}
          item={item}
          index={index}
          expanded={expandedIndex === index}
          onToggle={onToggle}
          visible={visibleCards.includes(index)}
          dark={dark}
          textClass={textClass}
          subtextClass={subtextClass}
          keywords={keywords}
        />
      ))}
    </div>
  );
}
