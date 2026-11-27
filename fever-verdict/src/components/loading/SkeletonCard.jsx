export default function SkeletonCard({ dark }) {
  const placeholderClass = dark ? "bg-white/10" : "bg-black/10";

  return (
    <div
      className={[
        "border rounded-xl p-4 animate-pulse",
        dark ? "bg-white/5 border-white/10" : "bg-black/5 border-black/10",
      ].join(" ")}
      aria-hidden="true"
    >
      <div className="flex justify-between mb-2">
        <div className={"h-3 w-24 rounded " + placeholderClass} />
        <div className={"h-3 w-12 rounded " + placeholderClass} />
      </div>
      <div className={"h-3 w-full rounded mb-1 " + placeholderClass} />
      <div className={"h-3 w-3/4 rounded " + placeholderClass} />
    </div>
  );
}
