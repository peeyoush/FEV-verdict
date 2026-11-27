import {
  ChevronDown,
  ChevronUp,
  History,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Scale,
  Sun,
} from "lucide-react";
import { VERDICT_STYLES, DEFAULT_VERDICT_STYLE } from "../../constants/verdictConstants";
import RippleButton from "../common/RippleButton";

export default function Sidebar({
  dark,
  onToggleTheme,
  history,
  showHistory,
  onToggleHistory,
  onSelectHistory,
  sidebarOpen,
  onToggleSidebar,
  themeClasses,
}) {
  return (
    <aside
      className={[
        "fixed left-0 top-0 h-full z-20 border-r flex flex-col",
        "transition-all duration-300",
        themeClasses.sidebar,
        sidebarOpen ? "w-64" : "w-14",
      ].join(" ")}
    >
      <div className="p-3 pt-6 flex flex-col h-full">
        <RippleButton
          onClick={onToggleSidebar}
          aria-label={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
          className={[
            "flex items-center justify-center w-8 h-8 rounded-lg mb-6",
            "transition-all duration-200 hover:scale-110",
            themeClasses.historyItem,
            "border",
          ].join(" ")}
          rippleColor="rgba(139,92,246,0.3)"
        >
          {sidebarOpen ? (
            <PanelLeftClose size={15} aria-hidden="true" />
          ) : (
            <PanelLeftOpen size={15} aria-hidden="true" />
          )}
        </RippleButton>

        {sidebarOpen && (
          <>
            <div className="flex items-center gap-2 mb-6">
              <Scale
                size={18}
                className="text-violet-400 shrink-0"
                aria-hidden="true"
              />
              <span className="text-sm font-bold">FEVER Verdict</span>
            </div>

            <RippleButton
              onClick={onToggleTheme}
              className={[
                "w-full flex items-center justify-between text-xs px-3 py-2",
                "rounded-xl border mb-4 transition-all duration-200 hover:scale-[1.02]",
                themeClasses.historyItem,
              ].join(" ")}
              rippleColor="rgba(139,92,246,0.3)"
            >
              <span className="flex items-center gap-2">
                {dark ? (
                  <Moon size={13} aria-hidden="true" />
                ) : (
                  <Sun size={13} aria-hidden="true" />
                )}
                <span>{dark ? "Dark Mode" : "Light Mode"}</span>
              </span>
              <span
                className={[
                  "w-8 h-4 rounded-full transition-all relative",
                  dark ? "bg-violet-600" : "bg-gray-300",
                ].join(" ")}
                aria-hidden="true"
              >
                <span
                  className={[
                    "absolute top-0.5 w-3 h-3 rounded-full bg-white",
                    "transition-all duration-300",
                    dark ? "left-4" : "left-0.5",
                  ].join(" ")}
                />
              </span>
            </RippleButton>

            <RippleButton
              onClick={onToggleHistory}
              className={[
                "w-full flex items-center justify-between text-xs px-3 py-2",
                "rounded-xl border mb-3 transition-all duration-200 hover:scale-[1.02]",
                themeClasses.historyItem,
              ].join(" ")}
              rippleColor="rgba(99,102,241,0.3)"
            >
              <span className="flex items-center gap-2">
                <History size={13} aria-hidden="true" />
                <span>
                  History {history.length > 0 && "(" + history.length + ")"}
                </span>
              </span>
              {showHistory ? (
                <ChevronUp size={13} aria-hidden="true" />
              ) : (
                <ChevronDown size={13} aria-hidden="true" />
              )}
            </RippleButton>

            {showHistory ? (
              <div className="flex flex-col gap-2 overflow-y-auto flex-1 pr-1">
                {history.length === 0 ? (
                  <p className={"text-xs px-1 " + themeClasses.subtext}>
                    No history yet.
                  </p>
                ) : (
                  history.map((item, index) => {
                    const verdictStyle =
                      VERDICT_STYLES[item.result.label] ||
                      DEFAULT_VERDICT_STYLE;

                    return (
                      <RippleButton
                        key={item.claim + "-" + index}
                        onClick={() => onSelectHistory(item)}
                        className={[
                          "text-left border rounded-xl px-3 py-2",
                          "transition-all duration-200 hover:scale-[1.01] w-full",
                          themeClasses.historyItem,
                        ].join(" ")}
                        rippleColor="rgba(99,102,241,0.2)"
                      >
                        <p
                          className={
                            "text-xs truncate " + themeClasses.subtext
                          }
                        >
                          {item.claim}
                        </p>
                        <span
                          className={"text-xs font-bold " + verdictStyle.text}
                        >
                          {item.result.label}
                        </span>
                      </RippleButton>
                    );
                  })
                )}
              </div>
            ) : (
              <p className={"text-xs px-1 " + themeClasses.subtext}>
                {history.length === 0
                  ? "Your verified claims will appear here."
                  : history.length + " claim(s) verified."}
              </p>
            )}
          </>
        )}

        {!sidebarOpen && (
          <div className="flex flex-col items-center gap-4 mt-2">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
              className={[
                "p-2 rounded-lg border transition-all hover:scale-110",
                themeClasses.historyItem,
              ].join(" ")}
            >
              {dark ? (
                <Moon size={14} aria-hidden="true" />
              ) : (
                <Sun size={14} aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                onToggleSidebar();
                onToggleHistory(true);
              }}
              aria-label="Open claim history"
              className={[
                "p-2 rounded-lg border transition-all hover:scale-110",
                themeClasses.historyItem,
              ].join(" ")}
            >
              <History size={14} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
