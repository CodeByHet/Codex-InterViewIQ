import React from "react";
import { QUESTIONS, TRACK_GAP, FINAL } from "./data";
import { voiceAt, segmentLayout } from "./Ribbon";

// The countdown arc. It is the product's timer, the logo mark and the
// progress indicator, and appears nowhere else.
export function Arc({
  value = 0.75,
  size = 20,
  stroke = 2,
  color = "var(--fg)",
  track = "var(--line-strong)",
  arcRef,
  className = "",
  children,
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <span
      className={`relative inline-grid shrink-0 place-items-center ${className}`}
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <circle
          ref={arcRef}
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - value)}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          data-circ={c}
        />
      </svg>
      {children && <span className="absolute inset-0 grid place-items-center">{children}</span>}
    </span>
  );
}

export function Logo({ onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-2.5 text-[16px] font-medium leading-none"
      aria-label="InterviewIQ.AI home"
    >
      <Arc value={0.75} size={20} stroke={2.5} />
      <span>InterviewIQ.AI</span>
    </button>
  );
}

// A row of five cells sized like the answer track (flex-grow = seconds)
export function SegmentRow({ className = "", style, children, ...rest }) {
  return (
    <div className={`flex ${className}`} style={{ gap: TRACK_GAP, ...style }} {...rest}>
      {QUESTIONS.map((q, i) => (
        <div key={q.n} className="relative min-w-0" style={{ flex: `${q.seconds} 1 0px` }}>
          {children(q, i)}
        </div>
      ))}
    </div>
  );
}

// SVG version of the track, for small screens, reduced motion and no WebGL
export function StaticTrack({ mode = "wave", active = -1, recorded = [0, 1, 2, 3, 4], time = 1.3 }) {
  const W = 1000;
  const H = 100;
  const { start: starts, end: ends } = segmentLayout(W, (TRACK_GAP / 600) * W);
  const paths = QUESTIONS.map((q, i) => {
    const start = starts[i] * W;
    const w = (ends[i] - starts[i]) * W;
    if (mode === "steps") {
      const y = H - (FINAL[i] / 10) * H;
      return { i, d: `M${start},${y} L${start + w},${y}` };
    }
    const on = recorded.includes(i);
    const amp = i === active ? 1 : on ? 0.45 : 0;
    let d = "";
    const n = 80;
    for (let j = 0; j <= n; j++) {
      const u = j / n;
      const x = start + u * w;
      const env = Math.pow(Math.sin(Math.PI * u), 0.9);
      const y = H / 2 - voiceAt(x * 0.6, time, i * 2.31) * amp * env * (H / 2) * 0.9;
      d += `${j ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`;
    }
    return { i, d, faint: !on && i !== active };
  });
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none"
      className="absolute inset-0 h-full w-full overflow-visible"
      aria-hidden
    >
      {paths.map((p) => (
        <path
          key={p.i}
          d={p.d}
          fill="none"
          vectorEffect="non-scaling-stroke"
          strokeWidth={mode === "steps" ? 2.5 : 1.75}
          strokeLinecap="round"
          stroke={p.i === active ? "var(--accent)" : mode === "steps" ? "var(--fg)" : "var(--fg-2)"}
          opacity={p.faint ? 0.35 : 1}
        />
      ))}
    </svg>
  );
}
