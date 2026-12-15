import { memo, useMemo } from 'react';
import { formatDuration } from '../lib/format.js';

function LineChartBase({ history, col, id, fmt, label }) {
  const pts = useMemo(() => history.map((p) => [p[0], p[col]]), [history, col]);
  if (pts.length < 2) return <div className="chart-empty muted small">Keep playing for a minute to see this chart.</div>;
  const W = 320;
  const H = 150;
  const P = 8;
  const x0 = pts[0][0];
  const x1 = pts[pts.length - 1][0];
  let ymax = 0;
  for (const p of pts) if (p[1] > ymax) ymax = p[1];
  if (!(ymax > 0)) ymax = 1;
  const sx = (x) => P + ((x - x0) / Math.max(1, x1 - x0)) * (W - 2 * P);
  const sy = (y) => H - P - (y / ymax) * (H - 2 * P - 14);
  let d = '';
  for (let i = 0; i < pts.length; i++) d += (i ? 'L' : 'M') + sx(pts[i][0]).toFixed(1) + ' ' + sy(pts[i][1]).toFixed(1);
  const area = d + 'L' + sx(x1).toFixed(1) + ' ' + (H - P) + 'L' + sx(x0).toFixed(1) + ' ' + (H - P) + 'Z';
  return (
    <svg className="chart" viewBox={'0 0 ' + W + ' ' + H} role="img" aria-label={label}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: 'var(--accent)', stopOpacity: 0.28 }} />
          <stop offset="1" style={{ stopColor: 'var(--accent)', stopOpacity: 0 }} />
        </linearGradient>
      </defs>
      <line className="chart-grid" x1={P} x2={W - P} y1={H - P} y2={H - P} />
      <line className="chart-grid" x1={P} x2={W - P} y1={sy(ymax)} y2={sy(ymax)} />
      <path d={area} fill={'url(#' + id + ')'} />
      <path d={d} className="chart-line draw" pathLength="1" />
      <text className="ax" x={P} y={11}>{fmt(ymax)}</text>
      <text className="ax" x={P} y={H - 1}>{'-' + formatDuration(x1 - x0)}</text>
      <text className="ax" x={W - P} y={H - 1} textAnchor="end">now</text>
    </svg>
  );
}

export const LineChart = memo(LineChartBase);
