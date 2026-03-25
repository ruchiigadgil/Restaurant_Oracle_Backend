'use client';

import { useState, useEffect, useRef, CSSProperties, FC, ReactNode } from "react";

// ─── Types & Interfaces ───────────────────────────────────────────────────────

interface SentimentPoint {
  day: string;
  score: number;
}

interface Competitor {
  id: number;
  name: string;
  lat: number;
  lng: number;
  status: "good" | "bad";
  rating: number;
  threat: "Low" | "High";
}

interface BcgItem {
  name: string;
  x: number;
  y: number;
  r: number;
  quad: "star" | "cow" | "mark" | "dog";
}

interface Review {
  id: number;
  text: string;
  source: string;
  sentiment: "positive" | "negative" | "neutral";
  confidence: number;
  author: string;
}

interface MetricCard {
  label: string;
  value: string;
  sub: string;
  color: string;
  icon: string;
  snippet: string;
  conf: number;
}

interface NavItem {
  id: string;
  icon: string;
  label: string;
}

type PageId = "ingest" | "health" | "locality" | "strategy" | "action";
type TabId = "menu" | "internal" | "quality" | "swot";
type ImpactLevel = "high" | "medium" | "low";

// ─── Mock Data ────────────────────────────────────────────────────────────────

const MOCK_METRICS = {
  healthScore: 78,
  defectRate: { value: "1.2σ", trend: "+0.3", up: true },
  viralRisk: { value: "Medium", score: 62, trend: "-5%", up: false },
  starItem: { value: "Butter Chicken", trend: "↑ 34 mentions" },
  competitorThreat: { value: "High", score: 81, trend: "+12%", up: false },
};

const SENTIMENT_DATA: SentimentPoint[] = [
  { day: "Jan 1", score: 64 }, { day: "Jan 4", score: 71 }, { day: "Jan 7", score: 68 },
  { day: "Jan 10", score: 75 }, { day: "Jan 13", score: 72 }, { day: "Jan 16", score: 80 },
  { day: "Jan 19", score: 77 }, { day: "Jan 22", score: 83 }, { day: "Jan 25", score: 79 },
  { day: "Jan 28", score: 85 }, { day: "Jan 31", score: 82 },
];

const COMPETITORS: Competitor[] = [
  { id: 1, name: "Spice Garden", lat: 19.0768, lng: 72.8777, status: "good", rating: 4.2, threat: "Low" },
  { id: 2, name: "Curry House", lat: 19.0728, lng: 72.8797, status: "bad", rating: 4.6, threat: "High" },
  { id: 3, name: "Tandoor Palace", lat: 19.0748, lng: 72.8757, status: "bad", rating: 4.5, threat: "High" },
  { id: 4, name: "Masala Magic", lat: 19.0788, lng: 72.8817, status: "good", rating: 3.9, threat: "Low" },
];

const BCG_DATA: BcgItem[] = [
  { name: "Butter Chicken", x: 78, y: 82, r: 18, quad: "star" },
  { name: "Paneer Tikka", x: 65, y: 71, r: 14, quad: "star" },
  { name: "Dal Makhani", x: 45, y: 68, r: 12, quad: "cow" },
  { name: "Samosas", x: 82, y: 38, r: 10, quad: "mark" },
  { name: "Fish Curry", x: 28, y: 35, r: 8, quad: "dog" },
  { name: "Veg Thali", x: 55, y: 55, r: 11, quad: "cow" },
];

const REVIEWS: Review[] = [
  { id: 1, text: "The butter chicken is absolutely divine. Best I've had in Mumbai!", source: "Zomato", sentiment: "positive", confidence: 94, author: "Rahul M." },
  { id: 2, text: "Service was really slow on Friday evening. Waited 40 mins for starters.", source: "Google", sentiment: "negative", confidence: 88, author: "Priya K." },
  { id: 3, text: "Good food but the ambiance could be better. AC wasn't working properly.", source: "Zomato", sentiment: "neutral", confidence: 72, author: "Amit S." },
  { id: 4, text: "Amazing experience! The chef came out and explained every dish. 10/10!", source: "Google", sentiment: "positive", confidence: 97, author: "Sneha R." },
  { id: 5, text: "Prices have gone up 30% since last year with no quality improvement.", source: "Swiggy", sentiment: "negative", confidence: 85, author: "Vikram T." },
];

const TERMINAL_LOGS: string[] = [
  "[00:00:01] Initializing ORACLE neural engine...",
  "[00:00:02] Fetching Zomato listing data...",
  "[00:00:03] Scraping 847 reviews across platforms...",
  "[00:00:04] Analyzing Reddit sentiment threads...",
  "[00:00:05] Running NLP sentiment classification...",
  "[00:00:06] Computing Six Sigma defect rates...",
  "[00:00:07] Mapping BCG matrix positioning...",
  "[00:00:08] Cross-referencing competitor data...",
  "[00:00:09] Performing VRIO framework analysis...",
  "[00:00:10] Building PESTEL impact heatmap...",
  "[00:00:11] Generating viral risk probability...",
  "[00:00:12] Synthesizing strategic recommendations...",
  "[00:00:13] Intelligence report compiled. ✓",
];

const NAV_ITEMS: NavItem[] = [
  { id: "ingest", icon: "⚡", label: "Ingestion" },
  { id: "health", icon: "📊", label: "Health" },
  { id: "locality", icon: "🗺️", label: "Locality" },
  { id: "strategy", icon: "🧩", label: "Strategy" },
  { id: "action", icon: "📬", label: "Action" },
];

// ─── SVG Area Chart ───────────────────────────────────────────────────────────

const AreaChart: FC<{ data: SentimentPoint[] }> = ({ data }) => {
  const w = 520, h = 120;
  const pad = { l: 30, r: 10, t: 10, b: 24 };
  const xs = data.map((_, i) => pad.l + (i / (data.length - 1)) * (w - pad.l - pad.r));
  const ys = data.map(d => pad.t + (1 - (d.score - 60) / 30) * (h - pad.t - pad.b));
  const line = xs.map((x, i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${ys[i].toFixed(1)}`).join(" ");
  const area = `${line} L${xs[xs.length - 1].toFixed(1)},${(h - pad.b).toFixed(1)} L${xs[0].toFixed(1)},${(h - pad.b).toFixed(1)} Z`;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full" style={{ height: 120 }}>
      <defs>
        <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#10b981" stopOpacity={0.35} />
          <stop offset="100%" stopColor="#3b82f6" stopOpacity={0.03} />
        </linearGradient>
        <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#3b82f6" />
          <stop offset="100%" stopColor="#10b981" />
        </linearGradient>
      </defs>
      <path d={area} fill="url(#areaGrad)" />
      <path d={line} fill="none" stroke="url(#lineGrad)" strokeWidth={2} strokeLinecap="round" />
      {xs.map((x, i) => (
        <circle key={i} cx={x} cy={ys[i]} r={2.5} fill="#10b981" opacity={0.8} />
      ))}
      {data.filter((_, i) => i % 3 === 0).map((d, i) => {
        const idx = i * 3;
        return (
          <text key={i} x={xs[idx]} y={h - 4} textAnchor="middle" fontSize={8} fill="#64748b">
            {d.day.slice(4)}
          </text>
        );
      })}
    </svg>
  );
};

// ─── Radar Chart ──────────────────────────────────────────────────────────────

const RadarChart: FC = () => {
  const cx = 100, cy = 100, r = 70;
  const axes = ["Product", "Price", "Place", "Promotion"];
  const angles = axes.map((_, i) => (Math.PI * 2 * i) / axes.length - Math.PI / 2);
  const myVals = [0.82, 0.65, 0.70, 0.58];
  const cmpVals = [0.74, 0.78, 0.55, 0.72];

  const toXY = (val: number, angle: number) => ({
    x: cx + r * val * Math.cos(angle),
    y: cy + r * val * Math.sin(angle),
  });

  const poly = (vals: number[], color: string) => {
    const pts = vals.map((v, i) => {
      const p = toXY(v, angles[i]);
      return `${p.x},${p.y}`;
    }).join(" ");
    return <polygon points={pts} fill={color} fillOpacity={0.15} stroke={color} strokeWidth={1.5} />;
  };

  return (
    <svg viewBox="0 0 200 200" style={{ width: "100%", maxWidth: 200, height: 200 }}>
      {([0.25, 0.5, 0.75, 1] as number[]).map(s => {
        const pts = angles.map(a => { const p = toXY(s, a); return `${p.x},${p.y}`; }).join(" ");
        return <polygon key={s} points={pts} fill="none" stroke="#334155" strokeWidth={0.7} />;
      })}
      {angles.map((a, i) => (
        <line key={i} x1={cx} y1={cy} x2={toXY(1, a).x} y2={toXY(1, a).y} stroke="#334155" strokeWidth={0.7} />
      ))}
      {poly(myVals, "#10b981")}
      {poly(cmpVals, "#f43f5e")}
      {axes.map((label, i) => {
        const p = toXY(1.3, angles[i]);
        return (
          <text key={i} x={p.x} y={p.y} textAnchor="middle" dominantBaseline="middle" fontSize={8} fill="#94a3b8">
            {label}
          </text>
        );
      })}
      <circle cx={cx} cy={cy} r={2} fill="#10b981" />
    </svg>
  );
};

// ─── BCG Bubble Chart ─────────────────────────────────────────────────────────

const BCGChart: FC<{ data: BcgItem[] }> = ({ data }) => {
  const w = 340, h = 260;
  const pad = 40;
  const colors: Record<BcgItem["quad"], string> = {
    star: "#10b981",
    cow: "#3b82f6",
    mark: "#f59e0b",
    dog: "#f43f5e",
  };

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full" style={{ height: 260 }}>
      <line x1={pad + (w - 2 * pad) / 2} y1={pad} x2={pad + (w - 2 * pad) / 2} y2={h - pad} stroke="#334155" strokeWidth={1} strokeDasharray="4,3" />
      <line x1={pad} y1={pad + (h - 2 * pad) / 2} x2={w - pad} y2={pad + (h - 2 * pad) / 2} stroke="#334155" strokeWidth={1} strokeDasharray="4,3" />
      {[
        { label: "Stars ⭐", x: pad + 10, y: pad + 12 },
        { label: "Cash Cows 🐄", x: pad + 10, y: pad + (h - 2 * pad) / 2 + 16 },
        { label: "Question Marks ?", x: pad + (w - 2 * pad) / 2 + 6, y: pad + 12 },
        { label: "Dogs 🐕", x: pad + (w - 2 * pad) / 2 + 6, y: pad + (h - 2 * pad) / 2 + 16 },
      ].map((q, i) => (
        <text key={i} x={q.x} y={q.y} fontSize={7} fill="#475569" fontWeight="600">{q.label}</text>
      ))}
      <text x={w / 2} y={h - 4} textAnchor="middle" fontSize={8} fill="#64748b">Popularity →</text>
      <text x={8} y={h / 2} textAnchor="middle" fontSize={8} fill="#64748b" transform={`rotate(-90, 8, ${h / 2})`}>Profitability →</text>
      {data.map((d, i) => {
        const x = pad + (d.x / 100) * (w - 2 * pad);
        const y = pad + ((100 - d.y) / 100) * (h - 2 * pad);
        const color = colors[d.quad];
        return (
          <g key={i}>
            <circle cx={x} cy={y} r={d.r} fill={color} fillOpacity={0.2} stroke={color} strokeWidth={1.5} />
            <text x={x} y={y + 3} textAnchor="middle" fontSize={6.5} fill={color} fontWeight="700">
              {d.name.split(" ")[0]}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

// ─── Radial Score ─────────────────────────────────────────────────────────────

const RadialScore: FC<{ score: number }> = ({ score }) => {
  const r = 70, cx = 90, cy = 90;
  const circ = 2 * Math.PI * r;
  const dash = (score / 100) * circ;
  const color = score >= 75 ? "#10b981" : score >= 50 ? "#f59e0b" : "#f43f5e";

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
      <svg viewBox="0 0 180 180" style={{ width: 180, height: 180 }}>
        <defs>
          <filter id="glow">
            <feGaussianBlur stdDeviation={3} result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#1e293b" strokeWidth={12} />
        <circle
          cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth={12}
          strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"
          transform={`rotate(-90 ${cx} ${cy})`}
          filter="url(#glow)"
          style={{ transition: "stroke-dasharray 1s ease" }}
        />
        <text x={cx} y={cy - 8} textAnchor="middle" fontSize={28} fontWeight="800" fill={color}>{score}</text>
        <text x={cx} y={cy + 12} textAnchor="middle" fontSize={10} fill="#64748b">/ 100</text>
        <text x={cx} y={cy + 26} textAnchor="middle" fontSize={8} fill="#475569" fontWeight="600">ORACLE SCORE</text>
      </svg>
      <div style={{ display: "flex", gap: 16 }}>
        {[{ label: "Sentiment", val: "79%" }, { label: "Quality", val: "82%" }, { label: "Reach", val: "61%" }].map(m => (
          <div key={m.label} style={{ textAlign: "center" }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: "#e2e8f0" }}>{m.val}</div>
            <div style={{ fontSize: 9, color: "#64748b" }}>{m.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ─── Info Tooltip ─────────────────────────────────────────────────────────────

const InfoTooltip: FC<{ snippet: string; confidence: number }> = ({ snippet, confidence }) => {
  const [show, setShow] = useState(false);
  return (
    <span style={{ position: "relative", display: "inline-flex", marginLeft: 4 }}>
      <span
        onMouseEnter={() => setShow(true)}
        onMouseLeave={() => setShow(false)}
        style={{ cursor: "help", opacity: 0.5, fontSize: 11, color: "#3b82f6" }}
      >
        ⓘ
      </span>
      {show && (
        <div style={{
          position: "absolute", bottom: "120%", left: "50%", transform: "translateX(-50%)",
          background: "#0f172a", border: "1px solid #1e3a5f", borderRadius: 8, padding: "8px 10px",
          width: 180, zIndex: 100, fontSize: 10, lineHeight: 1.5,
        }}>
          <div style={{ color: "#94a3b8", marginBottom: 4 }}>Source snippet:</div>
          <div style={{ color: "#e2e8f0", fontStyle: "italic" }}>"{snippet}"</div>
          <div style={{ marginTop: 6, color: "#10b981", fontWeight: 700 }}>Confidence: {confidence}%</div>
        </div>
      )}
    </span>
  );
};

// ─── Page 1: Ingestion Portal ─────────────────────────────────────────────────

interface IngestionPortalProps {
  onGenerate: () => void;
}

const IngestionPortal: FC<IngestionPortalProps> = ({ onGenerate }) => {
  const [form, setForm] = useState({
    dateFrom: "2024-01-01",
    dateTo: "2024-01-31",
    name: "",
    location: "",
    url: "",
  });
  const [processing, setProcessing] = useState(false);
  const [logLines, setLogLines] = useState<string[]>([]);
  const logRef = useRef<HTMLDivElement>(null);

  const handleGenerate = () => {
    setProcessing(true);
    setLogLines([]);
    TERMINAL_LOGS.forEach((log, i) => {
      setTimeout(() => {
        setLogLines(prev => [...prev, log]);
        if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
        if (i === TERMINAL_LOGS.length - 1) {
          setTimeout(() => { setProcessing(false); onGenerate(); }, 800);
        }
      }, i * 350);
    });
  };

  return (
    <div style={{ minHeight: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "40px 20px", gap: 32, position: "relative" }}>
      {processing && (
        <div style={{
          position: "fixed", inset: 0, background: "rgba(2,6,23,0.97)", zIndex: 200,
          display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 32,
          backdropFilter: "blur(12px)",
        }}>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 13, color: "#10b981", letterSpacing: 6, marginBottom: 12, fontFamily: "monospace" }}>ORACLE ENGINE</div>
            <div className="pulse-loader" />
            <div style={{ marginTop: 20, fontSize: 15, color: "#e2e8f0", fontWeight: 600 }}>Processing Neural Signals...</div>
            <div style={{ fontSize: 11, color: "#475569", marginTop: 4 }}>Synthesizing 3 years of market intelligence</div>
          </div>
          <div ref={logRef} style={{
            background: "#020817", border: "1px solid #10b981", borderRadius: 10, padding: "12px 16px",
            width: 480, maxHeight: 200, overflowY: "auto", fontFamily: "monospace", fontSize: 11,
          }}>
            {logLines.map((l, i) => (
              <div key={i} style={{ color: i === logLines.length - 1 ? "#10b981" : "#475569", marginBottom: 2, animation: "fadeIn 0.3s ease" }}>{l}</div>
            ))}
            <span style={{ color: "#10b981", animation: "blink 1s infinite" }}>█</span>
          </div>
        </div>
      )}

      <div style={{ textAlign: "center", marginBottom: 8 }}>
        <div style={{ fontSize: 11, letterSpacing: 8, color: "#3b82f6", marginBottom: 8, fontFamily: "monospace" }}>ORACLE SYSTEM v2.4.1</div>
        <h1 style={{ fontSize: 36, fontWeight: 900, background: "linear-gradient(135deg, #e2e8f0 0%, #10b981 60%, #3b82f6 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", lineHeight: 1.1, marginBottom: 8 }}>
          Strategic Intelligence
        </h1>
        <p style={{ color: "#475569", fontSize: 13 }}>Feed the system. Receive clarity.</p>
      </div>

      <div style={{ display: "flex", gap: 24, width: "100%", maxWidth: 900 }}>
        <div style={{ flex: 1 }} className="glass-card">
          <div style={{ fontSize: 11, color: "#10b981", letterSpacing: 3, marginBottom: 20, fontFamily: "monospace" }}>INPUT PARAMETERS</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 }}>
            {(["dateFrom", "dateTo"] as const).map(key => (
              <div key={key}>
                <label style={{ fontSize: 9, color: "#475569", letterSpacing: 2, display: "block", marginBottom: 6 }}>
                  {key === "dateFrom" ? "DATE FROM" : "DATE TO"}
                </label>
                <input
                  type="date"
                  value={form[key]}
                  onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))}
                  style={{ width: "100%", background: "#0f1729", border: "1px solid #1e293b", borderRadius: 8, padding: "8px 12px", color: "#e2e8f0", fontSize: 13, outline: "none", boxSizing: "border-box" }}
                />
              </div>
            ))}
          </div>
          {([
            { label: "RESTAURANT NAME", key: "name" as const, placeholder: "e.g. Maharaja's Kitchen" },
            { label: "LOCATION", key: "location" as const, placeholder: "e.g. Bandra, Mumbai" },
            { label: "ZOMATO URL", key: "url" as const, placeholder: "https://zomato.com/..." },
          ]).map(f => (
            <div key={f.key} style={{ marginBottom: 14 }}>
              <label style={{ fontSize: 9, color: "#475569", letterSpacing: 2, display: "block", marginBottom: 6 }}>{f.label}</label>
              <input
                type="text"
                value={form[f.key]}
                onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                placeholder={f.placeholder}
                style={{ width: "100%", background: "#0f1729", border: "1px solid #1e293b", borderRadius: 8, padding: "8px 12px", color: "#e2e8f0", fontSize: 13, outline: "none", boxSizing: "border-box" }}
              />
            </div>
          ))}
          <button
            onClick={handleGenerate}
            style={{
              width: "100%", padding: "13px 0", marginTop: 8, borderRadius: 10, border: "none", cursor: "pointer",
              background: "linear-gradient(135deg, #10b981, #3b82f6)", color: "#fff", fontSize: 14, fontWeight: 700, letterSpacing: 1,
              boxShadow: "0 0 24px rgba(16,185,129,0.25)", transition: "all 0.2s",
            }}
            onMouseEnter={e => (e.currentTarget.style.boxShadow = "0 0 40px rgba(16,185,129,0.5)")}
            onMouseLeave={e => (e.currentTarget.style.boxShadow = "0 0 24px rgba(16,185,129,0.25)")}
          >
            ⚡ Generate Intelligence
          </button>
        </div>

        <div style={{ width: 280 }} className="glass-card">
          <div style={{ fontSize: 11, color: "#10b981", letterSpacing: 3, marginBottom: 16, fontFamily: "monospace" }}>LIVE FEED</div>
          <div style={{ fontFamily: "monospace", fontSize: 10, color: "#334155", lineHeight: 2 }}>
            {TERMINAL_LOGS.slice(0, 7).map((l, i) => (
              <div key={i} style={{ color: i < 3 ? "#10b981" : "#334155" }}>{l}</div>
            ))}
            <span style={{ color: "#10b981" }}>_</span>
          </div>
          <div style={{ marginTop: 20, padding: "10px", background: "#0a0f1e", borderRadius: 8 }}>
            <div style={{ fontSize: 9, color: "#475569", marginBottom: 6 }}>LAST RUN STATUS</div>
            <div style={{ fontSize: 11, color: "#10b981" }}>✓ 847 reviews processed</div>
            <div style={{ fontSize: 11, color: "#10b981" }}>✓ 4 competitors mapped</div>
            <div style={{ fontSize: 11, color: "#f59e0b" }}>⚠ 2 viral risks flagged</div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Page 2: Health Dashboard ─────────────────────────────────────────────────

const HealthDashboard: FC = () => {
  const [loaded, setLoaded] = useState(false);
  useEffect(() => { setTimeout(() => setLoaded(true), 300); }, []);

  const cards: MetricCard[] = [
    { label: "Defect Rate (σ)", value: MOCK_METRICS.defectRate.value, sub: MOCK_METRICS.defectRate.trend, color: "#f59e0b", icon: "⚡", snippet: "Multiple reviews mention wrong orders delivered", conf: 87 },
    { label: "Viral Risk", value: MOCK_METRICS.viralRisk.value, sub: MOCK_METRICS.viralRisk.trend, color: "#f43f5e", icon: "🔥", snippet: "Thread gaining traction: 'avoid this place'", conf: 79 },
    { label: "Star Item", value: MOCK_METRICS.starItem.value, sub: MOCK_METRICS.starItem.trend, color: "#10b981", icon: "⭐", snippet: "Butter chicken is unreal, must try!", conf: 94 },
    { label: "Competitor Threat", value: MOCK_METRICS.competitorThreat.value, sub: MOCK_METRICS.competitorThreat.trend, color: "#f43f5e", icon: "⚔️", snippet: "Curry House just got featured in Times Food", conf: 91 },
  ];

  return (
    <div style={{ padding: "24px", display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <h2 style={{ fontSize: 20, fontWeight: 800, color: "#e2e8f0", margin: 0 }}>Global Health Dashboard</h2>
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginLeft: "auto" }}>
          <div style={{ width: 7, height: 7, borderRadius: "50%", background: "#10b981", boxShadow: "0 0 8px #10b981", animation: "pulse 2s infinite" }} />
          <span style={{ fontSize: 10, color: "#10b981", letterSpacing: 2, fontFamily: "monospace" }}>LIVE</span>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "240px 1fr", gap: 20 }}>
        <div className="glass-card" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
          <RadialScore score={loaded ? MOCK_METRICS.healthScore : 0} />
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          {cards.map((c, i) => (
            <div key={i} className="glass-card metric-card" style={{ borderLeft: `3px solid ${c.color}` }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                  <div style={{ fontSize: 10, color: "#475569", letterSpacing: 1, marginBottom: 6 }}>
                    {c.label.toUpperCase()}
                    <InfoTooltip snippet={c.snippet} confidence={c.conf} />
                  </div>
                  <div style={{ fontSize: 22, fontWeight: 800, color: c.color }}>{c.value}</div>
                  <div style={{ fontSize: 11, color: "#475569", marginTop: 4 }}>{c.sub}</div>
                </div>
                <span style={{ fontSize: 22 }}>{c.icon}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="glass-card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, color: "#e2e8f0" }}>Sentiment Trend</div>
            <div style={{ fontSize: 10, color: "#475569" }}>30-day rolling average</div>
          </div>
          <div style={{ display: "flex", gap: 16, fontSize: 10 }}>
            <span style={{ color: "#10b981" }}>● Your Restaurant</span>
            <span style={{ color: "#3b82f6" }}>● Market Avg</span>
          </div>
        </div>
        {loaded && <AreaChart data={SENTIMENT_DATA} />}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14 }}>
        {[
          { label: "Total Reviews Analyzed", value: "847", icon: "📊", color: "#3b82f6" },
          { label: "Avg Response Time", value: "2.3 hrs", icon: "⏱", color: "#10b981" },
          { label: "NPS Score", value: "+42", icon: "💎", color: "#a78bfa" },
        ].map((m, i) => (
          <div key={i} className="glass-card" style={{ display: "flex", gap: 14, alignItems: "center" }}>
            <div style={{ fontSize: 28 }}>{m.icon}</div>
            <div>
              <div style={{ fontSize: 20, fontWeight: 800, color: m.color }}>{m.value}</div>
              <div style={{ fontSize: 10, color: "#475569" }}>{m.label}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ─── Page 3: Locality Intelligence ───────────────────────────────────────────

const LocalityIntelligence: FC = () => {
  const [selected, setSelected] = useState<Competitor | null>(null);
  const [hoveredComp, setHoveredComp] = useState<number | null>(null);

  const compPositions: CSSProperties[] = [
    { top: "25%", left: "62%" },
    { top: "55%", left: "68%" },
    { top: "30%", left: "30%" },
    { top: "62%", left: "28%" },
  ];

  return (
    <div style={{ padding: "24px", display: "flex", flexDirection: "column", gap: 20 }}>
      <h2 style={{ fontSize: 20, fontWeight: 800, color: "#e2e8f0", margin: 0 }}>Locality Intelligence</h2>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: 20 }}>
        <div className="glass-card" style={{ minHeight: 400, position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(135deg, #0a0f1e 0%, #0d1b2a 50%, #0a1628 100%)" }} />
          <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0.15 }}>
            {Array.from({ length: 12 }).map((_, i) => (
              <line key={`h${i}`} x1="0" y1={`${(i + 1) * 8.3}%`} x2="100%" y2={`${(i + 1) * 8.3}%`} stroke="#3b82f6" strokeWidth={0.5} />
            ))}
            {Array.from({ length: 16 }).map((_, i) => (
              <line key={`v${i}`} x1={`${(i + 1) * 6.25}%`} y1="0" x2={`${(i + 1) * 6.25}%`} y2="100%" stroke="#3b82f6" strokeWidth={0.5} />
            ))}
          </svg>

          <div style={{ position: "relative", padding: 20 }}>
            <div style={{ fontSize: 10, color: "#3b82f6", fontFamily: "monospace", marginBottom: 8 }}>📍 BANDRA, MUMBAI — 19.0758°N 72.8777°E</div>
            <div style={{ position: "absolute", top: "40%", left: "45%", zIndex: 10 }}>
              <div style={{ position: "relative" }}>
                <div style={{ width: 16, height: 16, borderRadius: "50%", background: "#3b82f6", boxShadow: "0 0 20px #3b82f6", zIndex: 2, position: "relative" }} />
                <div style={{ position: "absolute", top: -4, left: -4, width: 24, height: 24, borderRadius: "50%", border: "2px solid #3b82f6", opacity: 0.5, animation: "ping 2s infinite" }} />
              </div>
              <div style={{ background: "#0f172a", border: "1px solid #3b82f6", borderRadius: 6, padding: "3px 8px", fontSize: 9, color: "#3b82f6", marginTop: 4, whiteSpace: "nowrap" }}>📍 YOUR RESTAURANT</div>
            </div>

            {COMPETITORS.map((c, i) => {
              const color = c.status === "good" ? "#10b981" : "#f43f5e";
              return (
                <div
                  key={c.id}
                  style={{ position: "absolute", ...compPositions[i], zIndex: 10, cursor: "pointer" }}
                  onClick={() => setSelected(selected?.id === c.id ? null : c)}
                >
                  <div
                    style={{ width: 12, height: 12, borderRadius: "50%", background: color, boxShadow: `0 0 12px ${color}`, transition: "all 0.2s", transform: hoveredComp === c.id ? "scale(1.5)" : "scale(1)" }}
                    onMouseEnter={() => setHoveredComp(c.id)}
                    onMouseLeave={() => setHoveredComp(null)}
                  />
                  <div style={{ fontSize: 8, color, whiteSpace: "nowrap", marginTop: 2 }}>{c.name}</div>
                </div>
              );
            })}

            <div style={{ position: "absolute", bottom: 16, left: 16, background: "rgba(2,6,23,0.85)", borderRadius: 8, padding: "8px 12px", fontSize: 10 }}>
              <div style={{ color: "#3b82f6", marginBottom: 3 }}>● Your Restaurant</div>
              <div style={{ color: "#10b981", marginBottom: 3 }}>● Low Threat</div>
              <div style={{ color: "#f43f5e" }}>● High Threat</div>
            </div>

            <div style={{ position: "absolute", top: "40%", left: "45%", transform: "translate(-50%,-50%)" }}>
              {[80, 140, 200].map((s, i) => (
                <div key={i} style={{ position: "absolute", width: s, height: s, borderRadius: "50%", border: "1px solid rgba(59,130,246,0.15)", top: "50%", left: "50%", transform: "translate(-50%,-50%)" }} />
              ))}
            </div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {selected ? (
            <>
              <div className="glass-card">
                <div style={{ fontSize: 12, fontWeight: 700, color: "#e2e8f0", marginBottom: 4 }}>{selected.name}</div>
                <div style={{ fontSize: 10, color: "#475569", marginBottom: 12 }}>Competitive Analysis</div>
                <RadarChart />
                <div style={{ display: "flex", gap: 12, marginTop: 8, fontSize: 10 }}>
                  <span style={{ color: "#10b981" }}>● You</span>
                  <span style={{ color: "#f43f5e" }}>● {selected.name}</span>
                </div>
              </div>
              <div className="glass-card">
                <div style={{ fontSize: 10, color: "#10b981", letterSpacing: 2, marginBottom: 8, fontFamily: "monospace" }}>AI STANDOUT STRATEGY</div>
                <p style={{ fontSize: 11, color: "#94a3b8", lineHeight: 1.7 }}>
                  {selected.status === "bad"
                    ? `${selected.name} dominates on Price but lags in Place/Experience. Focus your marketing on ambiance and personalized service to differentiate. Push premium combos to highlight quality.`
                    : `${selected.name} poses low competitive threat. Maintain current positioning and consider capturing their customer base with targeted promotions during their peak hours.`}
                </p>
              </div>
              <div className="glass-card">
                <div style={{ fontSize: 10, color: "#475569", marginBottom: 6 }}>QUICK STATS</div>
                {[
                  { k: "Rating", v: `${selected.rating} ★` },
                  { k: "Threat Level", v: selected.threat },
                  { k: "Distance", v: "0.4 km" },
                ].map(s => (
                  <div key={s.k} style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, fontSize: 11 }}>
                    <span style={{ color: "#475569" }}>{s.k}</span>
                    <span style={{ color: selected.threat === "High" && s.k === "Threat Level" ? "#f43f5e" : "#e2e8f0", fontWeight: 600 }}>{s.v}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="glass-card" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: 200, textAlign: "center" }}>
              <div style={{ fontSize: 28, marginBottom: 12 }}>🗺️</div>
              <div style={{ fontSize: 12, color: "#475569" }}>Click a competitor on the map to view competitive analysis</div>
            </div>
          )}
          <div className="glass-card">
            <div style={{ fontSize: 10, color: "#475569", marginBottom: 10 }}>NEARBY COMPETITORS</div>
            {COMPETITORS.map(c => (
              <div key={c.id} onClick={() => setSelected(c)} style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 0", borderBottom: "1px solid #0f172a", cursor: "pointer" }}>
                <div style={{ width: 8, height: 8, borderRadius: "50%", background: c.status === "good" ? "#10b981" : "#f43f5e", flexShrink: 0 }} />
                <div style={{ flex: 1, fontSize: 11, color: "#e2e8f0" }}>{c.name}</div>
                <div style={{ fontSize: 10, color: "#475569" }}>{c.rating}★</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Page 4: Strategic Deep-Dive ─────────────────────────────────────────────

const StrategicDeepDive: FC = () => {
  const [tab, setTab] = useState<TabId>("menu");

  const tabs: { id: TabId; label: string }[] = [
    { id: "menu", label: "Menu Strategy" },
    { id: "internal", label: "Internal Analysis" },
    { id: "quality", label: "Quality Control" },
    { id: "swot", label: "SWOT Analysis" },
  ];

  const vrioItems = [
    { name: "Proprietary Recipes", v: true, r: true, i: true, o: true, adv: "Sustained" },
    { name: "Location (Bandra)", v: true, r: true, i: false, o: true, adv: "Temporary" },
    { name: "Chef Expertise", v: true, r: false, i: false, o: true, adv: "Competitive Parity" },
    { name: "Brand Reputation", v: true, r: true, i: true, o: false, adv: "Unused Potential" },
  ];

  const pestelItems: { cat: string; items: string[]; impact: ImpactLevel }[] = [
    { cat: "Political", items: ["GST compliance", "FSSAI regulations"], impact: "medium" },
    { cat: "Economic", items: ["Post-pandemic recovery", "Inflation 6.2%"], impact: "high" },
    { cat: "Social", items: ["Health-conscious trend", "Food delivery surge"], impact: "high" },
    { cat: "Tech", items: ["AI menu optimization", "Contactless payments"], impact: "medium" },
    { cat: "Environment", items: ["Eco packaging demand"], impact: "low" },
    { cat: "Legal", items: ["Labor law changes", "Noise ordinance"], impact: "low" },
  ];

  const impactColors: Record<ImpactLevel, string> = {
    high: "#f43f5e",
    medium: "#f59e0b",
    low: "#10b981",
  };

  const defects = [
    { label: "Wrong Orders", count: 28, pct: 34 },
    { label: "Long Wait", count: 22, pct: 27 },
    { label: "Cold Food", count: 17, pct: 21 },
    { label: "Portion Size", count: 10, pct: 12 },
    { label: "Other", count: 5, pct: 6 },
  ];

  const controlData = [80, 72, 85, 91, 78, 68, 75, 82, 88, 95, 79, 73];

  return (
    <div style={{ padding: "24px", display: "flex", flexDirection: "column", gap: 20 }}>
      <h2 style={{ fontSize: 20, fontWeight: 800, color: "#e2e8f0", margin: 0 }}>Strategic Deep-Dive</h2>

      <div style={{ display: "flex", gap: 4 }}>
        {tabs.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            style={{
              padding: "8px 18px", borderRadius: 8, border: "none", cursor: "pointer", fontSize: 12, fontWeight: 600,
              background: tab === t.id ? "linear-gradient(135deg, #10b981, #3b82f6)" : "rgba(255,255,255,0.04)",
              color: tab === t.id ? "#fff" : "#475569", transition: "all 0.2s",
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "menu" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
          <div className="glass-card">
            <div style={{ fontSize: 12, fontWeight: 700, color: "#e2e8f0", marginBottom: 4 }}>BCG Matrix</div>
            <div style={{ fontSize: 10, color: "#475569", marginBottom: 16 }}>Menu item positioning by popularity × profitability</div>
            <BCGChart data={BCG_DATA} />
          </div>
          <div className="glass-card">
            <div style={{ fontSize: 12, fontWeight: 700, color: "#e2e8f0", marginBottom: 4 }}>Ansoff Growth Matrix</div>
            <div style={{ fontSize: 10, color: "#475569", marginBottom: 16 }}>Strategic growth directions</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              {[
                { label: "Market Penetration", desc: "Push Butter Chicken combos during off-peak hours", color: "#10b981" },
                { label: "Product Development", desc: "Launch health-focused variants (keto, vegan)", color: "#3b82f6" },
                { label: "Market Development", desc: "Expand delivery to Juhu, Andheri via Swiggy", color: "#f59e0b" },
                { label: "Diversification", desc: "Meal kits & cooking classes for premium segment", color: "#a78bfa" },
              ].map(a => (
                <div key={a.label} style={{ background: "rgba(255,255,255,0.03)", border: `1px solid ${a.color}33`, borderRadius: 8, padding: "10px" }}>
                  <div style={{ fontSize: 10, fontWeight: 700, color: a.color, marginBottom: 4 }}>{a.label}</div>
                  <div style={{ fontSize: 10, color: "#64748b", lineHeight: 1.5 }}>{a.desc}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === "internal" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
          <div className="glass-card">
            <div style={{ fontSize: 12, fontWeight: 700, color: "#e2e8f0", marginBottom: 16 }}>VRIO Framework</div>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11 }}>
              <thead>
                <tr>
                  {["Resource", "V", "R", "I", "O", "Advantage"].map(h => (
                    <th key={h} style={{ textAlign: "left", color: "#475569", paddingBottom: 8, fontSize: 9 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {vrioItems.map((v, i) => (
                  <tr key={i} style={{ borderTop: "1px solid #0f172a" }}>
                    <td style={{ padding: "8px 0", color: "#e2e8f0" }}>{v.name}</td>
                    {[v.v, v.r, v.i, v.o].map((val, j) => (
                      <td key={j} style={{ color: val ? "#10b981" : "#f43f5e" }}>{val ? "✓" : "✗"}</td>
                    ))}
                    <td style={{ color: v.adv === "Sustained" ? "#10b981" : v.adv === "Temporary" ? "#f59e0b" : "#475569", fontSize: 9 }}>{v.adv}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="glass-card">
            <div style={{ fontSize: 12, fontWeight: 700, color: "#e2e8f0", marginBottom: 16 }}>PESTEL Impact Map</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {pestelItems.map(p => (
                <div key={p.cat} style={{ display: "flex", gap: 12, alignItems: "center" }}>
                  <div style={{ width: 60, fontSize: 9, fontWeight: 700, color: impactColors[p.impact] }}>{p.cat}</div>
                  <div style={{ flex: 1, background: `${impactColors[p.impact]}15`, borderRadius: 6, padding: "6px 10px", borderLeft: `3px solid ${impactColors[p.impact]}` }}>
                    {p.items.map(item => <div key={item} style={{ fontSize: 10, color: "#94a3b8" }}>{item}</div>)}
                  </div>
                  <div style={{ fontSize: 9, color: impactColors[p.impact], fontWeight: 700, width: 40 }}>{p.impact.toUpperCase()}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === "swot" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ fontSize: 11, color: "#475569", lineHeight: 1.6 }}>
              AI-synthesized from 847 reviews, competitor data, and market signals.
              <InfoTooltip snippet="Based on aggregated NLP across Zomato, Google & Swiggy" confidence={91} />
            </div>
            <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 6 }}>
              <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#10b981", animation: "pulse 2s infinite" }} />
              <span style={{ fontSize: 9, color: "#10b981", fontFamily: "monospace" }}>AI GENERATED</span>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            {/* Strengths */}
            <div style={{ background: "rgba(16,185,129,0.06)", border: "1px solid rgba(16,185,129,0.2)", borderRadius: 14, padding: 20 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
                <div style={{ width: 32, height: 32, borderRadius: 8, background: "rgba(16,185,129,0.15)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>💪</div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 800, color: "#10b981" }}>Strengths</div>
                  <div style={{ fontSize: 9, color: "#475569" }}>Internal · Positive</div>
                </div>
                <div style={{ marginLeft: "auto", fontSize: 10, color: "#10b981", background: "rgba(16,185,129,0.1)", padding: "2px 8px", borderRadius: 20 }}>6 factors</div>
              </div>
              {[
                { text: "Signature Butter Chicken drives 34% of repeat visits", conf: 94 },
                { text: "High NPS score of +42 — above industry avg of +28", conf: 89 },
                { text: "Loyal customer base with 61% repeat order rate", conf: 86 },
                { text: "Proprietary recipes with sustained competitive advantage", conf: 91 },
                { text: "Strong social media presence — 12K Instagram followers", conf: 78 },
                { text: "Chef expertise creates unique dining experience", conf: 83 },
              ].map((s, i) => (
                <div key={i} style={{ display: "flex", gap: 8, alignItems: "flex-start", marginBottom: 10, padding: "8px 10px", background: "rgba(16,185,129,0.05)", borderRadius: 8 }}>
                  <span style={{ color: "#10b981", fontSize: 14, flexShrink: 0, marginTop: 1 }}>✓</span>
                  <div style={{ flex: 1, fontSize: 11, color: "#94a3b8", lineHeight: 1.5 }}>{s.text}</div>
                  <InfoTooltip snippet={s.text} confidence={s.conf} />
                </div>
              ))}
            </div>

            {/* Weaknesses */}
            <div style={{ background: "rgba(244,63,94,0.06)", border: "1px solid rgba(244,63,94,0.2)", borderRadius: 14, padding: 20 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
                <div style={{ width: 32, height: 32, borderRadius: 8, background: "rgba(244,63,94,0.15)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>⚠️</div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 800, color: "#f43f5e" }}>Weaknesses</div>
                  <div style={{ fontSize: 9, color: "#475569" }}>Internal · Negative</div>
                </div>
                <div style={{ marginLeft: "auto", fontSize: 10, color: "#f43f5e", background: "rgba(244,63,94,0.1)", padding: "2px 8px", borderRadius: 20 }}>5 factors</div>
              </div>
              {[
                { text: "Wrong order rate at 34% of all defects — highest category", conf: 88 },
                { text: "Service wait time averaging 38 mins on weekends", conf: 85 },
                { text: "Limited vegetarian / vegan menu options vs. competitors", conf: 79 },
                { text: "AC malfunction complaints in 9% of recent reviews", conf: 72 },
                { text: "Pricing increased 30% — customers noticing without quality upgrade", conf: 91 },
              ].map((w, i) => (
                <div key={i} style={{ display: "flex", gap: 8, alignItems: "flex-start", marginBottom: 10, padding: "8px 10px", background: "rgba(244,63,94,0.05)", borderRadius: 8 }}>
                  <span style={{ color: "#f43f5e", fontSize: 14, flexShrink: 0, marginTop: 1 }}>✗</span>
                  <div style={{ flex: 1, fontSize: 11, color: "#94a3b8", lineHeight: 1.5 }}>{w.text}</div>
                  <InfoTooltip snippet={w.text} confidence={w.conf} />
                </div>
              ))}
            </div>

            {/* Opportunities */}
            <div style={{ background: "rgba(59,130,246,0.06)", border: "1px solid rgba(59,130,246,0.2)", borderRadius: 14, padding: 20 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
                <div style={{ width: 32, height: 32, borderRadius: 8, background: "rgba(59,130,246,0.15)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>🚀</div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 800, color: "#3b82f6" }}>Opportunities</div>
                  <div style={{ fontSize: 9, color: "#475569" }}>External · Positive</div>
                </div>
                <div style={{ marginLeft: "auto", fontSize: 10, color: "#3b82f6", background: "rgba(59,130,246,0.1)", padding: "2px 8px", borderRadius: 20 }}>5 factors</div>
              </div>
              {[
                { text: "Curry House has no vegan menu — capture health-conscious segment", conf: 87 },
                { text: "Food delivery volume up 42% in Bandra — expand Swiggy/Zomato coverage", conf: 83 },
                { text: "Corporate lunch market in BKC largely untapped", conf: 76 },
                { text: "Meal kit trend growing — launch DIY Butter Chicken kits", conf: 71 },
                { text: "Influencer food culture in Mumbai — high ROI for creator partnerships", conf: 88 },
              ].map((o, i) => (
                <div key={i} style={{ display: "flex", gap: 8, alignItems: "flex-start", marginBottom: 10, padding: "8px 10px", background: "rgba(59,130,246,0.05)", borderRadius: 8 }}>
                  <span style={{ color: "#3b82f6", fontSize: 14, flexShrink: 0, marginTop: 1 }}>→</span>
                  <div style={{ flex: 1, fontSize: 11, color: "#94a3b8", lineHeight: 1.5 }}>{o.text}</div>
                  <InfoTooltip snippet={o.text} confidence={o.conf} />
                </div>
              ))}
            </div>

            {/* Threats */}
            <div style={{ background: "rgba(245,158,11,0.06)", border: "1px solid rgba(245,158,11,0.2)", borderRadius: 14, padding: 20 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
                <div style={{ width: 32, height: 32, borderRadius: 8, background: "rgba(245,158,11,0.15)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>⚡</div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 800, color: "#f59e0b" }}>Threats</div>
                  <div style={{ fontSize: 9, color: "#475569" }}>External · Negative</div>
                </div>
                <div style={{ marginLeft: "auto", fontSize: 10, color: "#f59e0b", background: "rgba(245,158,11,0.1)", padding: "2px 8px", borderRadius: 20 }}>4 factors</div>
              </div>
              {[
                { text: "Curry House & Tandoor Palace rated 4.5+ — direct threat to market share", conf: 92 },
                { text: "Inflation at 6.2% squeezing margins on premium ingredients", conf: 84 },
                { text: "Negative viral thread gaining traction on Reddit — 2 viral risks flagged", conf: 79 },
                { text: "New cloud kitchen entrants reducing delivery cost advantage", conf: 73 },
              ].map((t, i) => (
                <div key={i} style={{ display: "flex", gap: 8, alignItems: "flex-start", marginBottom: 10, padding: "8px 10px", background: "rgba(245,158,11,0.05)", borderRadius: 8 }}>
                  <span style={{ color: "#f59e0b", fontSize: 14, flexShrink: 0, marginTop: 1 }}>!</span>
                  <div style={{ flex: 1, fontSize: 11, color: "#94a3b8", lineHeight: 1.5 }}>{t.text}</div>
                  <InfoTooltip snippet={t.text} confidence={t.conf} />
                </div>
              ))}
            </div>
          </div>

          {/* SWOT Strategic Synthesis */}
          <div className="glass-card">
            <div style={{ fontSize: 10, color: "#10b981", letterSpacing: 3, marginBottom: 14, fontFamily: "monospace" }}>ORACLE STRATEGIC SYNTHESIS</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              {[
                { label: "SO Strategy (Leverage strengths for opportunities)", color: "#10b981", text: "Deploy signature Butter Chicken brand equity into meal kits + influencer campaigns. Use loyal customer base as seed audience for referral programs targeting BKC corporates." },
                { label: "WO Strategy (Overcome weaknesses via opportunities)", color: "#3b82f6", text: "Fix order accuracy (key weakness) before scaling delivery volume. Launch vegan menu to capture the gap left by Curry House while food delivery volumes peak." },
                { label: "ST Strategy (Use strengths to deflect threats)", color: "#f59e0b", text: "Counter Curry House's high rating with authentic experience marketing. Respond to the viral Reddit thread immediately using ORM system. Protect margins via premium positioning." },
                { label: "WT Strategy (Minimize weaknesses & avoid threats)", color: "#f43f5e", text: "Prioritize operational excellence: fix AC, reduce wait times, and audit pricing strategy. Resolve the Six Sigma defect backlog before cloud kitchen competition intensifies." },
              ].map(s => (
                <div key={s.label} style={{ padding: "12px 14px", background: "rgba(255,255,255,0.03)", borderRadius: 10, borderTop: `3px solid ${s.color}` }}>
                  <div style={{ fontSize: 10, fontWeight: 700, color: s.color, marginBottom: 6 }}>{s.label}</div>
                  <div style={{ fontSize: 11, color: "#64748b", lineHeight: 1.6 }}>{s.text}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === "quality" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
          <div className="glass-card">
            <div style={{ fontSize: 12, fontWeight: 700, color: "#e2e8f0", marginBottom: 16 }}>Defect Breakdown (MECE)</div>
            {defects.map(d => (
              <div key={d.label} style={{ marginBottom: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                  <span style={{ fontSize: 11, color: "#94a3b8" }}>{d.label}</span>
                  <span style={{ fontSize: 11, color: "#e2e8f0", fontWeight: 600 }}>{d.count} ({d.pct}%)</span>
                </div>
                <div style={{ height: 6, background: "#0f172a", borderRadius: 3 }}>
                  <div style={{ height: "100%", width: `${d.pct}%`, background: "linear-gradient(90deg, #f43f5e, #f59e0b)", borderRadius: 3, transition: "width 1s ease" }} />
                </div>
              </div>
            ))}
          </div>
          <div className="glass-card">
            <div style={{ fontSize: 12, fontWeight: 700, color: "#e2e8f0", marginBottom: 16 }}>Six Sigma Control Chart</div>
            <svg viewBox="0 0 300 160" style={{ width: "100%", height: 160 }}>
              <line x1="20" y1="30" x2="280" y2="30" stroke="#f43f5e" strokeWidth={1} strokeDasharray="4,3" />
              <line x1="20" y1="130" x2="280" y2="130" stroke="#f43f5e" strokeWidth={1} strokeDasharray="4,3" />
              <line x1="20" y1="80" x2="280" y2="80" stroke="#10b981" strokeWidth={1} strokeDasharray="6,4" />
              <text x="282" y="33" fontSize={7} fill="#f43f5e">UCL</text>
              <text x="282" y="133" fontSize={7} fill="#f43f5e">LCL</text>
              <text x="282" y="83" fontSize={7} fill="#10b981">CL</text>
              {controlData.map((v, i) => {
                const x = 20 + (i / 11) * 260;
                const y = 30 + ((100 - v) / 100) * 100;
                const isOut = v > 90 || v < 70;
                return (
                  <g key={i}>
                    {i > 0 && (() => {
                      const px = 20 + ((i - 1) / 11) * 260;
                      const pv = controlData[i - 1];
                      const py = 30 + ((100 - pv) / 100) * 100;
                      return <line x1={px} y1={py} x2={x} y2={y} stroke="#3b82f6" strokeWidth={1.5} />;
                    })()}
                    <circle cx={x} cy={y} r={3.5} fill={isOut ? "#f43f5e" : "#3b82f6"} />
                  </g>
                );
              })}
            </svg>
            <div style={{ display: "flex", gap: 16, marginTop: 8, fontSize: 10 }}>
              <span style={{ color: "#10b981" }}>● Within control</span>
              <span style={{ color: "#f43f5e" }}>● Out of control</span>
              <span style={{ color: "#3b82f6" }}>Sigma: 1.2σ</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ─── Page 5: Tactical Action ──────────────────────────────────────────────────

const TacticalAction: FC = () => {
  const [modal, setModal] = useState<Review | null>(null);
  const [replyText, setReplyText] = useState("");

  const openModal = (review: Review) => {
    const drafts: Record<Review["sentiment"], string> = {
      positive: `Dear ${review.author.split(" ")[0]}, Thank you so much for your kind words! We're thrilled to hear you enjoyed ${review.text.includes("butter chicken") ? "our signature Butter Chicken" : "your dining experience"}. Your feedback motivates our entire team. We look forward to welcoming you again soon!`,
      negative: `Dear ${review.author.split(" ")[0]}, We sincerely apologize for the experience you described. This falls short of our standards, and we take your feedback very seriously. We've escalated this to our operations team. Please allow us to make it right — kindly DM us so we can offer you a complimentary meal on your next visit.`,
      neutral: `Dear ${review.author.split(" ")[0]}, Thank you for sharing your experience with us! We appreciate your balanced feedback. We're actively working on ${review.text.includes("AC") ? "our HVAC system" : "improvements"} and hope to deliver a perfect experience on your next visit.`,
    };
    setReplyText(drafts[review.sentiment]);
    setModal(review);
  };

  const sentColors: Record<Review["sentiment"], string> = {
    positive: "#10b981",
    negative: "#f43f5e",
    neutral: "#f59e0b",
  };

  return (
    <div style={{ padding: "24px", display: "flex", flexDirection: "column", gap: 20 }}>
      {modal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(2,6,23,0.92)", zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center", backdropFilter: "blur(8px)" }}>
          <div style={{ background: "#0d1117", border: "1px solid #1e293b", borderRadius: 14, padding: 28, width: 520, maxWidth: "90vw" }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: "#e2e8f0", marginBottom: 4 }}>AI Draft Reply</div>
            <div style={{ fontSize: 10, color: "#475569", marginBottom: 16 }}>Responding to {modal.author} · {modal.source}</div>
            <div style={{ background: "#0a0f1e", borderRadius: 8, padding: "8px 12px", fontSize: 11, color: "#64748b", marginBottom: 12, fontStyle: "italic" }}>"{modal.text}"</div>
            <textarea
              value={replyText}
              onChange={e => setReplyText(e.target.value)}
              style={{ width: "100%", height: 120, background: "#0f172a", border: "1px solid #1e293b", borderRadius: 8, padding: "10px 12px", color: "#e2e8f0", fontSize: 12, outline: "none", resize: "vertical", boxSizing: "border-box", lineHeight: 1.6 }}
            />
            <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
              <button onClick={() => setModal(null)} style={{ flex: 1, padding: "10px", borderRadius: 8, border: "1px solid #1e293b", background: "transparent", color: "#475569", cursor: "pointer", fontSize: 12 }}>Cancel</button>
              <button onClick={() => { navigator.clipboard?.writeText(replyText); setModal(null); }} style={{ flex: 1, padding: "10px", borderRadius: 8, border: "none", background: "#0f172a", color: "#e2e8f0", cursor: "pointer", fontSize: 12 }}>📋 Copy</button>
              <button onClick={() => setModal(null)} style={{ flex: 1, padding: "10px", borderRadius: 8, border: "none", background: "linear-gradient(135deg,#10b981,#3b82f6)", color: "#fff", cursor: "pointer", fontSize: 12, fontWeight: 700 }}>✉ Send</button>
            </div>
          </div>
        </div>
      )}

      <h2 style={{ fontSize: 20, fontWeight: 800, color: "#e2e8f0", margin: 0 }}>Tactical Action Center</h2>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 20 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: "#e2e8f0" }}>Review Inbox (ORM)</div>
          {REVIEWS.map(r => (
            <div key={r.id} className="glass-card metric-card" style={{ borderLeft: `3px solid ${sentColors[r.sentiment]}` }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <div style={{ width: 28, height: 28, borderRadius: "50%", background: `${sentColors[r.sentiment]}22`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12 }}>
                    {r.sentiment === "positive" ? "😊" : r.sentiment === "negative" ? "😞" : "😐"}
                  </div>
                  <div>
                    <div style={{ fontSize: 11, fontWeight: 700, color: "#e2e8f0" }}>{r.author}</div>
                    <div style={{ fontSize: 9, color: "#475569" }}>{r.source}</div>
                  </div>
                </div>
                <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                  <div style={{ fontSize: 9, padding: "2px 8px", borderRadius: 20, background: `${sentColors[r.sentiment]}22`, color: sentColors[r.sentiment] }}>{r.confidence}% conf</div>
                  <button onClick={() => openModal(r)} style={{ padding: "4px 10px", borderRadius: 6, border: "none", background: "rgba(59,130,246,0.15)", color: "#3b82f6", cursor: "pointer", fontSize: 10, fontWeight: 600 }}>AI Draft</button>
                </div>
              </div>
              <p style={{ fontSize: 11, color: "#94a3b8", margin: 0, lineHeight: 1.6 }}>{r.text}</p>
            </div>
          ))}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div className="glass-card">
            <div style={{ fontSize: 10, color: "#10b981", letterSpacing: 3, marginBottom: 14, fontFamily: "monospace" }}>MARKETING SUITE</div>
            <div style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 9, color: "#475569", marginBottom: 6 }}>AI GENERATED SLOGAN</div>
              <div style={{ fontSize: 14, fontWeight: 800, lineHeight: 1.4, background: "linear-gradient(135deg,#10b981,#3b82f6)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                "Where Every Bite Tells a Story"
              </div>
            </div>
            <div style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 9, color: "#475569", marginBottom: 8 }}>AD STRATEGY</div>
              {[
                { channel: "Instagram Reels", focus: "Kitchen behind-the-scenes", priority: "High" },
                { channel: "Google Ads", focus: "Target competitor searches", priority: "High" },
                { channel: "Zomato Ads", focus: "Lunch hour push notifications", priority: "Medium" },
              ].map(a => (
                <div key={a.channel} style={{ marginBottom: 8, padding: "8px 10px", background: "rgba(255,255,255,0.03)", borderRadius: 8 }}>
                  <div style={{ fontSize: 10, fontWeight: 700, color: "#e2e8f0" }}>{a.channel}</div>
                  <div style={{ fontSize: 9, color: "#64748b" }}>{a.focus}</div>
                  <div style={{ fontSize: 9, color: a.priority === "High" ? "#10b981" : "#f59e0b", marginTop: 2 }}>Priority: {a.priority}</div>
                </div>
              ))}
            </div>
            <div>
              <div style={{ fontSize: 9, color: "#475569", marginBottom: 8 }}>TARGET AUDIENCE</div>
              {["Urban professionals 25-40", "Foodies & influencers", "Families on weekends"].map(t => (
                <div key={t} style={{ fontSize: 10, color: "#94a3b8", marginBottom: 4 }}>→ {t}</div>
              ))}
            </div>
          </div>

          <div className="glass-card">
            <div style={{ fontSize: 10, color: "#475569", marginBottom: 10 }}>COMPETITOR WEAKNESS PLAYBOOK</div>
            {[
              { comp: "Curry House", weakness: "Slow delivery speed", action: "Offer 30-min guarantee" },
              { comp: "Tandoor Palace", weakness: "No vegan options", action: "Launch plant-based menu" },
            ].map(p => (
              <div key={p.comp} style={{ marginBottom: 10, padding: "8px 10px", background: "#0a0f1e", borderRadius: 8, borderLeft: "2px solid #10b981" }}>
                <div style={{ fontSize: 10, color: "#f43f5e" }}>⚠ {p.comp}: {p.weakness}</div>
                <div style={{ fontSize: 10, color: "#10b981", marginTop: 3 }}>✓ {p.action}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Main App ─────────────────────────────────────────────────────────────────

export default function App() {
  const [page, setPage] = useState<PageId>("ingest");
  const [ready, setReady] = useState(false);
  const [sidebarHovered, setSidebarHovered] = useState(false);

  const handleGenerate = () => {
    setReady(true);
    setTimeout(() => setPage("health"), 100);
  };

  const renderPage = (): ReactNode => {
    switch (page) {
      case "ingest": return <IngestionPortal onGenerate={handleGenerate} />;
      case "health": return <HealthDashboard />;
      case "locality": return <LocalityIntelligence />;
      case "strategy": return <StrategicDeepDive />;
      case "action": return <TacticalAction />;
      default: return null;
    }
  };

  return (
    <>
      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: 'SF Pro Display', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; }
        .glass-card {
          background: rgba(255,255,255,0.03);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 14px;
          padding: 20px;
          transition: box-shadow 0.25s, transform 0.25s;
        }
        .glass-card:hover {
          box-shadow: 0 0 30px rgba(16,185,129,0.08), 0 8px 30px rgba(0,0,0,0.3);
        }
        .metric-card { cursor: default; }
        .metric-card:hover { transform: translateY(-2px); }
        @keyframes pulse { 0%,100% { opacity:1; transform:scale(1); } 50% { opacity:0.6; transform:scale(1.3); } }
        @keyframes ping { 0% { transform:scale(1); opacity:0.8; } 100% { transform:scale(2.5); opacity:0; } }
        @keyframes blink { 0%,100% { opacity:1; } 50% { opacity:0; } }
        @keyframes fadeIn { from { opacity:0; transform:translateY(4px); } to { opacity:1; transform:translateY(0); } }
        @keyframes spin { to { transform: rotate(360deg); } }
        .pulse-loader {
          width: 64px; height: 64px; border-radius: 50%;
          border: 3px solid transparent;
          border-top-color: #10b981;
          border-right-color: #3b82f6;
          animation: spin 1s linear infinite;
          margin: 0 auto;
          box-shadow: 0 0 30px rgba(16,185,129,0.3);
        }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #1e293b; border-radius: 2px; }
        input[type="date"]::-webkit-calendar-picker-indicator { filter: invert(0.5); }
      `}</style>

      <div style={{ display: "flex", height: "100vh", background: "#020817", color: "#e2e8f0", overflow: "hidden", position: "relative" }}>
        <div style={{
          position: "fixed", inset: 0, pointerEvents: "none", zIndex: 1,
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.04'/%3E%3C/svg%3E")`,
          opacity: 0.4,
        }} />

        {/* Sidebar */}
        <div
          onMouseEnter={() => setSidebarHovered(true)}
          onMouseLeave={() => setSidebarHovered(false)}
          style={{
            width: sidebarHovered ? 200 : 56,
            transition: "width 0.3s cubic-bezier(0.4,0,0.2,1)",
            background: "rgba(255,255,255,0.02)",
            borderRight: "1px solid rgba(255,255,255,0.06)",
            display: "flex", flexDirection: "column", gap: 4,
            padding: "16px 8px", zIndex: 10, overflow: "hidden",
          }}
        >
          <div style={{ padding: "8px 4px 20px", borderBottom: "1px solid rgba(255,255,255,0.06)", marginBottom: 8 }}>
            <div style={{ fontSize: 14, fontWeight: 900, color: "#10b981", letterSpacing: 2, whiteSpace: "nowrap", overflow: "hidden" }}>
              {sidebarHovered ? "ORACLE" : "O"}
            </div>
            {sidebarHovered && <div style={{ fontSize: 8, color: "#334155", letterSpacing: 2, marginTop: 2 }}>STRATEGIC INTELLIGENCE</div>}
          </div>

          {NAV_ITEMS.map(item => {
            const isDisabled = !ready && item.id !== "ingest";
            return (
              <button
                key={item.id}
                onClick={() => !isDisabled && setPage(item.id as PageId)}
                style={{
                  display: "flex", alignItems: "center", gap: 12, padding: "10px 8px", borderRadius: 10,
                  border: "none", cursor: isDisabled ? "not-allowed" : "pointer",
                  background: page === item.id ? "rgba(16,185,129,0.12)" : "transparent",
                  color: page === item.id ? "#10b981" : isDisabled ? "#1e293b" : "#475569",
                  transition: "all 0.2s", textAlign: "left", whiteSpace: "nowrap",
                  boxShadow: page === item.id ? "inset 0 0 0 1px rgba(16,185,129,0.2)" : "none",
                }}
                onMouseEnter={e => { if (!isDisabled && page !== item.id) e.currentTarget.style.background = "rgba(255,255,255,0.04)"; }}
                onMouseLeave={e => { if (page !== item.id) e.currentTarget.style.background = "transparent"; }}
              >
                <span style={{ fontSize: 16, flexShrink: 0 }}>{item.icon}</span>
                {sidebarHovered && <span style={{ fontSize: 12, fontWeight: 600 }}>{item.label}</span>}
              </button>
            );
          })}

          <div style={{ marginTop: "auto", padding: "4px" }}>
            {sidebarHovered && ready && (
              <div style={{ fontSize: 8, color: "#10b981", fontFamily: "monospace", background: "rgba(16,185,129,0.08)", borderRadius: 6, padding: "6px 8px" }}>
                ✓ 847 reviews loaded
              </div>
            )}
          </div>
        </div>

        {/* Main Content */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", zIndex: 2 }}>
          <div style={{ height: 52, display: "flex", alignItems: "center", padding: "0 24px", gap: 14, borderBottom: "1px solid rgba(255,255,255,0.06)", background: "rgba(2,6,23,0.8)", backdropFilter: "blur(20px)", flexShrink: 0 }}>
            <div style={{ flex: 1, position: "relative", maxWidth: 280 }}>
              <span style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", fontSize: 12, color: "#334155" }}>🔍</span>
              <input
                placeholder="Search intelligence..."
                style={{ width: "100%", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 8, padding: "6px 10px 6px 28px", fontSize: 11, color: "#e2e8f0", outline: "none" }}
              />
            </div>
            <div style={{ marginLeft: "auto", display: "flex", gap: 16, alignItems: "center" }}>
              {ready && (
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#10b981", animation: "pulse 2s infinite", boxShadow: "0 0 6px #10b981" }} />
                  <span style={{ fontSize: 10, color: "#10b981", fontFamily: "monospace" }}>LIVE ANALYSIS</span>
                </div>
              )}
              <div style={{ width: 30, height: 30, borderRadius: "50%", background: "linear-gradient(135deg,#10b981,#3b82f6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, color: "#fff" }}>A</div>
            </div>
          </div>

          <div style={{ flex: 1, overflowY: "auto", overflowX: "hidden" }}>
            {renderPage()}
          </div>
        </div>
      </div>
    </>
  );
}
