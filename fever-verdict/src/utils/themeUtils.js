export function getThemeClasses(dark) {
  return {
    background: dark ? "bg-[#0a0a0f]" : "bg-gray-100",
    sidebar: dark
      ? "bg-[#0f0f17] border-white/10"
      : "bg-white border-gray-200",
    card: dark
      ? "bg-white/5 border-white/10"
      : "bg-white border-gray-200 shadow-sm",
    text: dark ? "text-white" : "text-gray-900",
    subtext: dark ? "text-gray-400" : "text-gray-500",
    input: dark
      ? "bg-white/5 border-white/10 text-white placeholder-gray-600"
      : "bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400",
    chip: dark
      ? "bg-white/5 border-white/10 text-gray-400 hover:text-white hover:bg-white/10 hover:border-blue-500/50"
      : "bg-gray-100 border-gray-200 text-gray-500 hover:text-gray-900 hover:bg-gray-200",
    historyItem: dark
      ? "bg-white/5 hover:bg-white/10 border-white/10"
      : "bg-gray-50 hover:bg-gray-100 border-gray-200",
    actionButton: dark
      ? "text-gray-400 hover:text-white border-white/10 hover:border-white/30"
      : "text-gray-500 hover:text-gray-900 border-gray-200 hover:border-gray-400",
  };
}
