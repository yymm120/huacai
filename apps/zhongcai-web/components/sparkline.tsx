/** 迷你销量趋势图（纯 SVG polyline）。 */
export function Sparkline({ data }: { data: number[] }) {
  if (data.length < 2) return <span className="text-neutral-300">—</span>;
  const w = 96;
  const h = 26;
  const pad = 2;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const span = max - min || 1;
  const step = (w - pad * 2) / (data.length - 1);
  const pts = data.map(
    (v, i) =>
      `${(pad + i * step).toFixed(1)},${(h - pad - ((v - min) / span) * (h - pad * 2)).toFixed(1)}`,
  );
  return (
    <svg
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      aria-hidden
      className="inline-block"
    >
      <polyline
        points={pts.join(" ")}
        fill="none"
        stroke="url(#spark-gradient)"
        strokeWidth={1.5}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <defs>
        <linearGradient id="spark-gradient" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#3b82f6" />
          <stop offset="100%" stopColor="#ec4899" />
        </linearGradient>
      </defs>
      {(() => {
        const last = pts[pts.length - 1]?.split(",");
        const cx = last?.[0] ? parseFloat(last[0]) : w;
        const cy = last?.[1] ? parseFloat(last[1]) : h;
        return <circle cx={cx} cy={cy} r={2} fill="#ec4899" />;
      })()}
    </svg>
  );
}
