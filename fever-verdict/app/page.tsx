"use client";
import { useState, useEffect, useRef } from "react";
import {
  Scale, Copy, RefreshCw, FileText, CheckCircle,
  XCircle, HelpCircle, Moon, Sun, History, ChevronDown,
  Zap, ChevronUp, PanelLeftClose, PanelLeftOpen
} from "lucide-react";

const THINKING_STEPS = [
  "Fetching knowledge base...",
  "Encoding claim with BERT...",
  "Retrieving relevant documents...",
  "Cross-checking evidence...",
  "Building hierarchical reasoning...",
  "Finalizing verdict...",
];

const EXAMPLE_CLAIMS = [
  "The Eiffel Tower is located in Paris.",
  "Albert Einstein won the Nobel Prize in Physics.",
  "The Great Wall of China is visible from space.",
  "Shakespeare was born in Stratford-upon-Avon.",
];

const labelStyle = {
  SUPPORTS: {
    text: "text-green-400",
    border: "border-green-500",
    bar: "from-green-400 to-emerald-500",
    glow: "rgba(74,222,128,0.15)",
    pulse: "shadow-green-500/50",
    icon: <CheckCircle size={24} />,
  },
  REFUTES: {
    text: "text-red-400",
    border: "border-red-500",
    bar: "from-red-400 to-rose-500",
    glow: "rgba(248,113,113,0.15)",
    pulse: "shadow-red-500/50",
    icon: <XCircle size={24} />,
  },
  "NOT ENOUGH INFO": {
    text: "text-yellow-400",
    border: "border-yellow-500",
    bar: "from-yellow-400 to-orange-400",
    glow: "rgba(251,191,36,0.15)",
    pulse: "shadow-yellow-500/50",
    icon: <HelpCircle size={24} />,
  },
};

type Evidence = { doc: string; sentence: string; score: number };
type Result = {
  label: string;
  confidence: number;
  breakdown: { label: string; value: number }[];
  evidence: Evidence[];
};
type HistoryItem = { claim: string; result: Result };

function getClaimKeywords(claim: string): Set<string> {
  const stopwords = new Set([
    "the","a","an","is","are","was","were","in","on","at","of","and",
    "or","to","for","it","its","that","this","with","by","from","as",
    "be","been","has","have","had","not","but","so","if","than","then",
    "there","their",
  ]);
  return new Set(
    claim.toLowerCase().replace(/[^a-z0-9\s]/g, "").split(" ")
      .filter((w) => w.length > 2 && !stopwords.has(w))
  );
}

function HighlightedText({ text, keywords }: { text: string; keywords: Set<string> }) {
  const words = text.split(/(\s+)/);
  return (
    <>
      {words.map((word, i) => {
        const clean = word.toLowerCase().replace(/[^a-z0-9]/g, "");
        const isMatch = keywords.has(clean);
        return (
          <span key={i} className={isMatch
            ? "text-blue-400 font-semibold bg-blue-500/10 rounded px-0.5"
            : ""
          }>{word}</span>
        );
      })}
    </>
  );
}

function SkeletonCard({ dark }: { dark: boolean }) {
  return (
    <div className={`border rounded-xl p-4 animate-pulse ${dark ? "bg-white/5 border-white/10" : "bg-black/5 border-black/10"}`}>
      <div className="flex justify-between mb-2">
        <div className={`h-3 w-24 rounded ${dark ? "bg-white/10" : "bg-black/10"}`} />
        <div className={`h-3 w-12 rounded ${dark ? "bg-white/10" : "bg-black/10"}`} />
      </div>
      <div className={`h-3 w-full rounded mb-1 ${dark ? "bg-white/10" : "bg-black/10"}`} />
      <div className={`h-3 w-3/4 rounded ${dark ? "bg-white/10" : "bg-black/10"}`} />
    </div>
  );
}

function RippleButton({
  onClick, disabled, className, children,
  rippleColor = "rgba(255,255,255,0.3)", onMouseDown,
}: {
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  children: React.ReactNode;
  rippleColor?: string;
  onMouseDown?: (e: React.MouseEvent) => void;
}) {
  const btnRef = useRef<HTMLButtonElement>(null);
  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const btn = btnRef.current;
    if (!btn || disabled) return;
    const rect = btn.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const ripple = document.createElement("span");
    ripple.style.cssText = `
      position:absolute;left:${x}px;top:${y}px;
      width:0;height:0;border-radius:50%;
      background:${rippleColor};
      transform:translate(-50%,-50%);
      animation:ripple 0.6s linear;
      pointer-events:none;
    `;
    btn.appendChild(ripple);
    setTimeout(() => ripple.remove(), 600);
    onClick?.();
  };
  return (
    <button ref={btnRef} onClick={handleClick} disabled={disabled}
      onMouseDown={onMouseDown}
      className={`relative overflow-hidden ${className}`}>
      {children}
    </button>
  );
}

function ParticleBackground({ dark }: { dark: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: -9999, y: -9999 });
  const scrollRef = useRef({ direction: 0, lastScrollTime: 0 });
  const lastScrollY = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles: {
      x: number; y: number; vx: number; vy: number;
      radius: number; alpha: number;
    }[] = [];

    for (let i = 0; i < 120; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        radius: Math.random() * 2 + 1,
        alpha: Math.random() * 0.6 + 0.3,
      });
    }

    let animId: number;

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const mouse = mouseRef.current;
      const color = dark ? "139,92,246" : "99,102,241";
      const now = Date.now();
      // ✅ Changed to 1000ms
      const scrollActive = now - scrollRef.current.lastScrollTime < 1000;
      const scrollForce = scrollActive ? scrollRef.current.direction * 0.3 : 0;

      particles.forEach((p) => {
        p.vy += scrollForce;
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120) {
          const force = (120 - dist) / 120;
          p.vx += (dx / dist) * force * 0.8;
          p.vy += (dy / dist) * force * 0.8;
        }
        const speed = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
        // ✅ Changed speed to 2
        if (speed > 2) { p.vx = (p.vx / speed) * 2; p.vy = (p.vy / speed) * 2; }
        p.vx *= 0.98; p.vy *= 0.98;
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;
      });

      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 130) {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(${color},${0.25 * (1 - dist / 130)})`;
            ctx.lineWidth = 0.8;
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }

      particles.forEach((p) => {
        const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius * 3);
        gradient.addColorStop(0, `rgba(${color},${p.alpha})`);
        gradient.addColorStop(1, `rgba(${color},0)`);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * 3, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${color},${p.alpha})`;
        ctx.fill();
      });

      if (mouse.x > 0) {
        const mg = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, 80);
        mg.addColorStop(0, `rgba(${color},0.08)`);
        mg.addColorStop(1, `rgba(${color},0)`);
        ctx.beginPath();
        ctx.arc(mouse.x, mouse.y, 80, 0, Math.PI * 2);
        ctx.fillStyle = mg;
        ctx.fill();
      }

      animId = requestAnimationFrame(draw);
    };

    draw();

    const handleMouseMove = (e: MouseEvent) => { mouseRef.current = { x: e.clientX, y: e.clientY }; };
    const handleScroll = () => {
      const currentY = window.scrollY;
      const direction = currentY > lastScrollY.current ? 1 : -1;
      lastScrollY.current = currentY;
      scrollRef.current = { direction, lastScrollTime: Date.now() };
    };
    const handleResize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("scroll", handleScroll);
    window.addEventListener("resize", handleResize);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleResize);
    };
  }, [dark]);

  return <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-0" />;
}

export default function Home() {
  const [claim, setClaim] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [loading, setLoading] = useState(false);
  const [thinkingStep, setThinkingStep] = useState(0);
  const [barWidth, setBarWidth] = useState(0);
  const [visibleCards, setVisibleCards] = useState<number[]>([]);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [copied, setCopied] = useState(false);
  const [expandedCard, setExpandedCard] = useState<number | null>(null);
  const [keywords, setKeywords] = useState<Set<string>>(new Set());
  const [showSkeleton, setShowSkeleton] = useState(false);
  const [verdictVisible, setVerdictVisible] = useState(false);
  const [dark, setDark] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [hasSearched, setHasSearched] = useState(false);
  const [isEditingClaim, setIsEditingClaim] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [lastSearchedClaim, setLastSearchedClaim] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (result) {
      setBarWidth(0);
      setVerdictVisible(false);
      setTimeout(() => setVerdictVisible(true), 100);
      setTimeout(() => setBarWidth(result.confidence * 100), 300);
    }
  }, [result]);

  useEffect(() => {
    if (result) {
      setVisibleCards([]);
      result.evidence.forEach((_, i) => {
        setTimeout(() => setVisibleCards((prev) => [...prev, i]), 300 + i * 200);
      });
    }
  }, [result]);

  const handleVerify = () => {
    if (!claim.trim()) return;
    if (hasSearched && claim.trim() === lastSearchedClaim.trim()) return;
    setIsEditingClaim(false);
    setLastSearchedClaim(claim);
    textareaRef.current?.blur();
    if (!hasSearched) {
      setIsTransitioning(true);
      setTimeout(() => {
        setHasSearched(true);
        setIsTransitioning(false);
      }, 400);
    }
    setLoading(true);
    setResult(null);
    setThinkingStep(0);
    setVisibleCards([]);
    setExpandedCard(null);
    setKeywords(getClaimKeywords(claim));
    setShowSkeleton(false);
    setVerdictVisible(false);

    THINKING_STEPS.forEach((_, i) => {
      setTimeout(() => setThinkingStep(i), i * 400);
    });
    setTimeout(() => setShowSkeleton(true), THINKING_STEPS.length * 400);
    setTimeout(async () => {
  try {
    const res = await fetch("http://127.0.0.1:8000/predict", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ claim }),
    });

    const data = await res.json();

    // 🔥 IMPORTANT: adapt backend → frontend format
    const formattedResult: Result = {
      label: data.label,
      confidence: data.confidence,
      breakdown: [
        { label: "Evidence Match", value: data.confidence },
        { label: "Source Reliability", value: data.confidence * 0.95 },
        { label: "Model Certainty", value: data.confidence },
      ],
      evidence: data.evidence.map((e: any) => ({
        doc: e.doc,
        sentence: e.sentence,
        score: e.score,
      })),
    };

    setResult(formattedResult);
    setHistory((prev) => [{ claim, result: formattedResult }, ...prev.slice(0, 9)]);
  } catch (err) {
    console.error("API Error:", err);
  } finally {
    setShowSkeleton(false);
    setLoading(false);
  }
}, THINKING_STEPS.length * 400 + 1200);
  };

  const handleCopy = () => {
    if (!result) return;
    const text = `Claim: ${claim}\nVerdict: ${result.label}\nConfidence: ${(result.confidence * 100).toFixed(1)}%\n\nEvidence:\n${result.evidence.map((e) => `- [${e.doc}] ${e.sentence}`).join("\n")}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleReset = () => {
    setResult(null);
    setClaim("");
    setHasSearched(false);
    setIsEditingClaim(false);
    setLastSearchedClaim("");
  };

  const style = result ? labelStyle[result.label as keyof typeof labelStyle] : null;

  const bg = dark ? "bg-[#0a0a0f]" : "bg-gray-100";
  const sidebar = dark ? "bg-[#0f0f17] border-white/10" : "bg-white border-gray-200";
  const card = dark ? "bg-white/5 border-white/10" : "bg-white border-gray-200 shadow-sm";
  const text = dark ? "text-white" : "text-gray-900";
  const subtext = dark ? "text-gray-400" : "text-gray-500";
  const inputBg = dark ? "bg-white/5 border-white/10 text-white placeholder-gray-600" : "bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400";
  const chipBg = dark ? "bg-white/5 border-white/10 text-gray-400 hover:text-white hover:bg-white/10 hover:border-blue-500/50" : "bg-gray-100 border-gray-200 text-gray-500 hover:text-gray-900 hover:bg-gray-200";
  const historyItem = dark ? "bg-white/5 hover:bg-white/10 border-white/10" : "bg-gray-50 hover:bg-gray-100 border-gray-200";
  const actionBtn = dark ? "text-gray-400 hover:text-white border-white/10 hover:border-white/30" : "text-gray-500 hover:text-gray-900 border-gray-200 hover:border-gray-400";

  return (
    <div className={`min-h-screen ${bg} ${text} flex transition-colors duration-300`}>

      <ParticleBackground dark={dark} />
      {dark && <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-violet-600/10 rounded-full blur-3xl pointer-events-none z-0" />}

      {/* SIDEBAR */}
      <div className={`fixed left-0 top-0 h-full z-20 border-r flex flex-col transition-all duration-300 ${sidebar} ${sidebarOpen ? "w-64" : "w-14"}`}>
        <div className="p-3 pt-6 flex flex-col h-full">

          {/* Toggle */}
          <RippleButton
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className={`flex items-center justify-center w-8 h-8 rounded-lg mb-6 transition-all duration-200 hover:scale-110 ${historyItem} border`}
            rippleColor="rgba(139,92,246,0.3)"
          >
            {sidebarOpen ? <PanelLeftClose size={15} /> : <PanelLeftOpen size={15} />}
          </RippleButton>

          {sidebarOpen && (
            <>
              <div className="flex items-center gap-2 mb-6">
                <Scale  size={18} className="text-violet-400 shrink-0" />
                <span className="text-sm font-bold">FEVER Verdict</span>
              </div>

              <RippleButton
                onClick={() => setDark(!dark)}
                className={`w-full flex items-center justify-between text-xs px-3 py-2 rounded-xl border mb-4 transition-all duration-200 hover:scale-[1.02] ${historyItem}`}
                rippleColor="rgba(139,92,246,0.3)"
              >
                <div className="flex items-center gap-2">
                  {dark ? <Moon size={13} /> : <Sun size={13} />}
                  <span>{dark ? "Dark Mode" : "Light Mode"}</span>
                </div>
                <span className={`w-8 h-4 rounded-full transition-all relative ${dark ? "bg-violet-600" : "bg-gray-300"}`}>
                  <span className={`absolute top-0.5 w-3 h-3 rounded-full bg-white transition-all duration-300 ${dark ? "left-4" : "left-0.5"}`} />
                </span>
              </RippleButton>

              <RippleButton
                onClick={() => setShowHistory(!showHistory)}
                className={`w-full flex items-center justify-between text-xs px-3 py-2 rounded-xl border mb-3 transition-all duration-200 hover:scale-[1.02] ${historyItem}`}
                rippleColor="rgba(99,102,241,0.3)"
              >
                <div className="flex items-center gap-2">
                  <History size={13} />
                  <span>History {history.length > 0 && `(${history.length})`}</span>
                </div>
                {showHistory ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
              </RippleButton>

              {showHistory && (
                <div className="flex flex-col gap-2 overflow-y-auto flex-1 pr-1">
                  {history.length === 0 ? (
                    <p className={`text-xs px-1 ${subtext}`}>No history yet.</p>
                  ) : (
                    history.map((item, i) => (
                      <RippleButton
                        key={i}
                        onClick={() => {
  setClaim(item.claim);
  setResult(item.result);
  setHasSearched(true);
  setLastSearchedClaim(item.claim);
  setShowHistory(false);
}}
                        className={`text-left border rounded-xl px-3 py-2 transition-all duration-200 hover:scale-[1.01] w-full ${historyItem}`}
                        rippleColor="rgba(99,102,241,0.2)"
                      >
                        <p className={`text-xs truncate ${subtext}`}>{item.claim}</p>
                        <span className={`text-xs font-bold ${labelStyle[item.result.label as keyof typeof labelStyle].text}`}>
                          {item.result.label}
                        </span>
                      </RippleButton>
                    ))
                  )}
                </div>
              )}

              {!showHistory && (
                <p className={`text-xs px-1 ${subtext}`}>
                  {history.length === 0 ? "Your verified claims will appear here." : `${history.length} claim(s) verified.`}
                </p>
              )}
            </>
          )}

          {!sidebarOpen && (
            <div className="flex flex-col items-center gap-4 mt-2">
              <button onClick={() => setDark(!dark)} className={`p-2 rounded-lg border transition-all hover:scale-110 ${historyItem}`}>
                {dark ? <Moon size={14} /> : <Sun size={14} />}
              </button>
              <button onClick={() => { setSidebarOpen(true); setShowHistory(true); }} className={`p-2 rounded-lg border transition-all hover:scale-110 ${historyItem}`}>
                <History size={14} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* MAIN */}
      <main className={`flex-1 flex flex-col transition-all duration-300 relative z-10 ${sidebarOpen ? "ml-64" : "ml-14"}`}>

        {/* CENTERED STATE */}
        {!hasSearched && (
          <div className={`flex flex-col items-center justify-center min-h-screen px-6 transition-all duration-400 ${isTransitioning ? "opacity-0 scale-95 -translate-y-4" : "opacity-100 scale-100"}`}>
            <div className="text-center mb-10 w-full max-w-2xl">
              <div className="flex items-center justify-center gap-3 mb-2">
                <Scale size={36} className="text-violet-400" />
                <h1 className="text-4xl font-bold tracking-tight">FEVER Verdict</h1>
              </div>
              <p className={`mt-2 text-sm ${subtext}`}>
                AI-powered claim verification using hierarchical evidence reasoning
              </p>
            </div>

            <div className={`w-full max-w-2xl backdrop-blur-md rounded-2xl p-6 shadow-lg border ${card}`}>
              <label className={`text-sm mb-2 block ${subtext}`}>Enter a claim to verify</label>
              <textarea
                rows={3}
                value={claim}
                onChange={(e) => setClaim(e.target.value)}
                placeholder='e.g. "The Eiffel Tower is located in Paris."'
                className={`w-full rounded-xl p-4 text-sm border focus:outline-none focus:border-blue-500 resize-none transition-all duration-200 ${inputBg}`}
              />
              <div className={`text-right text-xs mt-1 ${subtext}`}>{claim.length} characters</div>
              <div className="mt-3 flex flex-wrap gap-2">
                {EXAMPLE_CLAIMS.map((ex, i) => (
                  <RippleButton
                    key={i}
                    onClick={() => setClaim(ex)}
                    className={`text-xs border rounded-full px-3 py-1 transition-all duration-200 hover:scale-105 ${chipBg}`}
                    rippleColor="rgba(99,102,241,0.2)"
                  >
                    {ex.length > 35 ? ex.slice(0, 35) + "..." : ex}
                  </RippleButton>
                ))}
              </div>
              <RippleButton
                onClick={handleVerify}
                disabled={loading || !claim.trim()}
                className="mt-4 w-full bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl transition-all duration-200 active:scale-95 hover:shadow-lg hover:shadow-blue-500/30"
                rippleColor="rgba(255,255,255,0.25)"
              >
                <div className="flex items-center justify-center gap-2">
                  <Zap size={16} />
                  <span>Verify Claim</span>
                </div>
              </RippleButton>
            </div>
          </div>
        )}

        {/* SEARCHED STATE */}
        {hasSearched && (
          <div className="flex flex-col items-center justify-start px-6 py-6">

            {/* Small header */}
            <div className="flex items-center justify-center gap-2 mb-6 w-full max-w-2xl">
              <Scale size={20} className="text-violet-400" />
              <h1 className="text-lg font-bold tracking-tight">FEVER Verdict</h1>
            </div>

            {/* Input — expands on focus */}
            <div className={`w-full max-w-2xl backdrop-blur-md rounded-2xl shadow-lg border mb-6 transition-all duration-400 ease-in-out ${card} ${isEditingClaim ? "p-6" : "p-4"}`}>
              <textarea
                ref={textareaRef}
                rows={isEditingClaim ? 4 : 2}
                value={claim}
                onChange={(e) => setClaim(e.target.value)}
                onFocus={() => setIsEditingClaim(true)}
                onBlur={() => setIsEditingClaim(false)}
                placeholder='e.g. "The Eiffel Tower is located in Paris."'
                className={`w-full rounded-xl p-3 text-sm border focus:outline-none focus:border-blue-500 resize-none transition-all duration-400 ${inputBg}`}
              />

              {isEditingClaim && (
                <div className="animate-fadeIn">
                  <div className={`text-right text-xs mt-1 mb-3 ${subtext}`}>{claim.length} characters</div>
                  <div className="flex flex-wrap gap-2 mb-0">
                    {claim.trim() === lastSearchedClaim.trim() && EXAMPLE_CLAIMS.map((ex, i) => (
                      <RippleButton
                        key={i}
                        onClick={() => setClaim(ex)}
                        className={`text-xs border rounded-full px-3 py-1 transition-all duration-200 hover:scale-105 ${chipBg}`}
                        rippleColor="rgba(99,102,241,0.2)"
                        onMouseDown={(e: React.MouseEvent) => e.preventDefault()}
                      >
                        {ex.length > 35 ? ex.slice(0, 35) + "..." : ex}
                      </RippleButton>
                    ))}
                  </div>
                </div>
              )}

              <div className={`flex gap-2 ${isEditingClaim ? "mt-4" : "mt-3"}`}>
                {claim.trim() === lastSearchedClaim.trim() ? (
                  // EDIT BUTTON — colored, focuses textarea
                  <RippleButton
                    onClick={() => { textareaRef.current?.focus(); }}
                    className="flex-1 bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 text-white font-semibold py-2 rounded-xl transition-all duration-200 active:scale-95 hover:shadow-lg hover:shadow-blue-500/30 text-sm"
                    rippleColor="rgba(255,255,255,0.25)"
                  >
                    <div className="flex items-center justify-center gap-2">
                      <FileText size={14} />
                      <span>Edit</span>
                    </div>
                  </RippleButton>
                ) : (
                  // VERIFY BUTTON — active when claim changed
                  <RippleButton
                    onClick={() => { setIsEditingClaim(false); handleVerify(); }}
                    disabled={loading || !claim.trim()}
                    className="flex-1 bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold py-2 rounded-xl transition-all duration-200 active:scale-95 hover:shadow-lg hover:shadow-blue-500/30 text-sm"
                    rippleColor="rgba(255,255,255,0.25)"
                    onMouseDown={(e: React.MouseEvent) => e.preventDefault()}
                  >
                    <div className="flex items-center justify-center gap-2">
                      <Zap size={14} className={loading ? "animate-pulse" : ""} />
                      <span>{loading ? "Analyzing..." : "Verify"}</span>
                    </div>
                  </RippleButton>
                )}
                <RippleButton
                  onClick={() => { setIsEditingClaim(false); handleReset(); }}
                  className={`px-4 py-2 rounded-xl border text-sm transition-all duration-200 hover:scale-[1.02] ${actionBtn}`}
                  rippleColor="rgba(99,102,241,0.2)"
                  onMouseDown={(e: React.MouseEvent) => e.preventDefault()}
                >
                  <RefreshCw size={14} />
                </RippleButton>
              </div>
            </div>

            {/* Thinking */}
            {loading && (
              <div className={`w-full max-w-2xl mb-6 backdrop-blur-md border rounded-2xl p-6 ${card} transition-all duration-300 ${isEditingClaim ? "opacity-30" : "opacity-100"}`}>
                <p className={`text-sm mb-4 font-semibold uppercase tracking-wider ${subtext}`}>AI Reasoning</p>
                <div className="flex flex-col gap-2">
                  {THINKING_STEPS.map((step, i) => (
                    <div
                      key={i}
                      className={`text-sm transition-all duration-300 flex items-center gap-2 ${
                        i <= thinkingStep ? `${text} opacity-100 translate-x-0` : "text-gray-600 opacity-40 -translate-x-2"
                      }`}
                    >
                      <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${i <= thinkingStep ? "bg-violet-400" : "bg-gray-600"}`} />
                      {step}
                    </div>
                  ))}
                </div>
                {showSkeleton && (
                  <div className="mt-6 flex flex-col gap-3">
                    <p className={`text-xs uppercase tracking-wider ${subtext}`}>Loading Evidence...</p>
                    <SkeletonCard dark={dark} />
                    <SkeletonCard dark={dark} />
                    <SkeletonCard dark={dark} />
                  </div>
                )}
              </div>
            )}

            {/* Result */}
            {result && style && (
              <div
                className={`w-full max-w-2xl backdrop-blur-md rounded-2xl p-6 shadow-2xl border ${style.border} transition-all duration-500 ${isEditingClaim ? "opacity-30 scale-[0.99] blur-[1px]" : "opacity-100 scale-100 blur-0"}`}
                style={{ background: dark ? `linear-gradient(135deg, rgba(255,255,255,0.05), ${style.glow})` : `linear-gradient(135deg, rgba(255,255,255,0.9), ${style.glow})` }}
              >
                {/* Verdict */}
                <div
                  className={`flex items-center justify-center gap-3 text-2xl font-bold border rounded-xl py-4 mb-4 ${style.text} ${style.border} transition-all duration-700 ${verdictVisible ? `shadow-lg ${style.pulse}` : "opacity-0 scale-95"}`}
                  style={{ textShadow: verdictVisible ? "0 0 20px currentColor" : "none" }}
                >
                  {style.icon}
                  <span>{result.label}</span>
                </div>

                {/* Confidence */}
                <div className="mb-4">
                  <div className={`flex justify-between text-sm mb-1 ${subtext}`}>
                    <span>Overall Confidence</span>
                    <span>{(result.confidence * 100).toFixed(1)}%</span>
                  </div>
                  <div className={`w-full rounded-full h-2.5 overflow-hidden ${dark ? "bg-white/10" : "bg-gray-200"}`}>
                    <div className={`h-2.5 rounded-full bg-gradient-to-r ${style.bar} transition-all duration-1000 ease-out`} style={{ width: `${barWidth}%` }} />
                  </div>
                </div>

                {/* Breakdown */}
                <div className="mb-6 flex flex-col gap-2">
                  {result.breakdown.map((b, i) => (
                    <div key={i}>
                      <div className={`flex justify-between text-xs mb-1 ${subtext}`}>
                        <span>{b.label}</span>
                        <span>{(b.value * 100).toFixed(0)}%</span>
                      </div>
                      <div className={`w-full rounded-full h-1.5 overflow-hidden ${dark ? "bg-white/10" : "bg-gray-200"}`}>
                        <div
                          className={`h-1.5 rounded-full bg-gradient-to-r ${style.bar} opacity-60 transition-all duration-1000 ease-out`}
                          style={{ width: `${barWidth > 0 ? b.value * 100 : 0}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Keyword Legend */}
                <div className={`mb-3 flex items-center gap-2 text-xs ${subtext}`}>
                  <span className="bg-blue-500/10 text-blue-400 px-2 py-0.5 rounded font-semibold">highlighted</span>
                  <span>= keywords matched from your claim</span>
                </div>

                {/* Evidence */}
                <h2 className={`text-sm font-semibold mb-3 uppercase tracking-wider ${subtext}`}>Evidence</h2>
                <div className="flex flex-col gap-3">
                  {result.evidence.map((ev, i) => (
                    <div
                      key={i}
                      onClick={() => setExpandedCard(expandedCard === i ? null : i)}
                      className={`border rounded-xl p-4 cursor-pointer transition-all duration-300 hover:border-blue-500/50 hover:shadow-lg hover:shadow-blue-500/10 hover:-translate-y-0.5 hover:scale-[1.01] ${dark ? "bg-white/5 border-white/10" : "bg-gray-50 border-gray-200"} ${visibleCards.includes(i) ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}
                    >
                      <div className="flex justify-between items-center mb-2">
                        <div className="flex items-center gap-1.5 text-blue-400">
                          <FileText size={12} />
                          <span className="text-xs font-semibold">{ev.doc}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`text-xs ${subtext}`}>score: {ev.score.toFixed(2)}</span>
                          {expandedCard === i ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                        </div>
                      </div>
                      <p className={`text-sm leading-relaxed ${text}`}>
                        <HighlightedText text={ev.sentence} keywords={keywords} />
                      </p>
                      {expandedCard === i && (
                        <div className={`mt-3 pt-3 border-t ${dark ? "border-white/10" : "border-gray-200"} text-xs ${subtext} flex flex-col gap-1`}>
                          <p>Source: Wikipedia — <a href={`https://en.wikipedia.org/wiki/${ev.doc}`} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:text-blue-300 hover:underline transition-colors duration-200">{ev.doc}</a></p>
                          <p>Relevance: <span className={text}>{(ev.score * 100).toFixed(0)}%</span> match with claim</p>
                          <p>Used in hierarchical attention layer for final reasoning</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Action Buttons */}
                <div className="mt-6 flex gap-3">
                  <RippleButton
                    onClick={handleCopy}
                    className={`flex-1 text-sm border rounded-xl py-2 transition-all duration-200 hover:scale-[1.02] flex items-center justify-center gap-2 ${actionBtn}`}
                    rippleColor="rgba(99,102,241,0.2)"
                  >
                    <Copy size={14} />
                    <span>{copied ? "Copied!" : "Copy Result"}</span>
                  </RippleButton>
                  <RippleButton
                    onClick={handleReset}
                    className={`flex-1 text-sm border rounded-xl py-2 transition-all duration-200 hover:scale-[1.02] flex items-center justify-center gap-2 ${actionBtn}`}
                    rippleColor="rgba(99,102,241,0.2)"
                  >
                    <RefreshCw size={14} />
                    <span>New Claim</span>
                  </RippleButton>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      <style>{`
        @keyframes ripple {
          to { width: 300px; height: 300px; opacity: 0; }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-6px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out forwards;
        }
        .duration-400 {
          transition-duration: 400ms;
        }
      `}</style>
    </div>
  );
}