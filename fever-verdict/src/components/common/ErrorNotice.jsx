export default function ErrorNotice({ message, dark }) {
  if (!message) {
    return null;
  }

  return (
    <div
      role="alert"
      className={[
        "w-full max-w-2xl mb-6 rounded-xl border px-4 py-3 text-sm",
        dark
          ? "border-red-500/40 bg-red-500/10 text-red-200"
          : "border-red-300 bg-red-50 text-red-800",
      ].join(" ")}
    >
      {message}
    </div>
  );
}
