"use client";

import { useState } from "react";
import Link from "next/link";
import { LineChart } from "lucide-react";

export type TrendPoint = {
  id: string;
  date: string;
  heartRate: number | null;
  qtc: number | null;
  pr: number | null;
};

type MetricKey = "heartRate" | "qtc" | "pr";

const metrics: Record<MetricKey, { tab: string; unit: string; normal: [number, number]; caption: string }> = {
  heartRate: { tab: "Heart rate", unit: "bpm", normal: [60, 100], caption: "Beats per minute at each ECG" },
  qtc: { tab: "QTc", unit: "ms", normal: [350, 450], caption: "Corrected QT interval at each ECG" },
  pr: { tab: "PR interval", unit: "ms", normal: [120, 200], caption: "PR interval at each ECG" },
};

/** Area chart of one ECG measurement across the patient's reviewed reports. */
export default function HeartTrendChart({ points }: { points: TrendPoint[] }) {
  const [metric, setMetric] = useState<MetricKey>("heartRate");
  const [active, setActive] = useState<number | null>(null);
  const { tab, unit, normal, caption } = metrics[metric];
  const series = points.filter((point) => point[metric] !== null).map((point) => ({ ...point, value: point[metric] as number }));

  return (
    <section aria-labelledby="trend-heading" className="dash-card trend-card">
      <div className="trend-header">
        <div aria-label="Measurement" className="trend-tabs" role="tablist">
          {(Object.keys(metrics) as MetricKey[]).map((key) => (
            <button aria-selected={metric === key} className={metric === key ? "trend-tab trend-tab-active" : "trend-tab"} key={key} onClick={() => { setMetric(key); setActive(null); }} role="tab" type="button">
              {metrics[key].tab}
            </button>
          ))}
        </div>
        <Link className="text-link" href="/results">See reports</Link>
      </div>
      <h2 className="sr-only" id="trend-heading">{tab} trend</h2>
      <div className="trend-subheader">
        <p>{caption}</p>
        <span className="trend-legend"><i className="trend-legend-line" />You<i className="trend-legend-band" />Usual range</span>
      </div>

      {series.length < 2 ? (
        <div className="trend-empty">
          <span aria-hidden="true" className="trend-empty-icon"><LineChart size={22} /></span>
          <p>Your trend appears after your second reviewed ECG.</p>
        </div>
      ) : (
        <TrendPlot active={active} normal={normal} series={series} setActive={setActive} unit={unit} />
      )}
    </section>
  );
}

function TrendPlot({ series, normal, unit, active, setActive }: {
  series: Array<TrendPoint & { value: number }>;
  normal: [number, number];
  unit: string;
  active: number | null;
  setActive: (index: number | null) => void;
}) {
  const values = series.map((point) => point.value);
  const rawMin = Math.min(...values, normal[0]);
  const rawMax = Math.max(...values, normal[1]);
  const padding = (rawMax - rawMin) * 0.15 || 10;
  const min = rawMin - padding;
  const max = rawMax + padding;
  const x = (index: number) => (series.length === 1 ? 50 : 4 + (index / (series.length - 1)) * 92);
  const y = (value: number) => 100 - ((value - min) / (max - min)) * 100;
  const coords = series.map((point, index) => [x(index), y(point.value)] as const);
  const line = smoothPath(coords);
  const area = `${line} L ${coords[coords.length - 1][0]} 100 L ${coords[0][0]} 100 Z`;
  const ticks = [max - padding, (min + max) / 2, min + padding].map((value) => Math.round(value));
  const activePoint = active === null ? null : series[active];

  return (
    <div className="trend-plot-wrap">
      <div aria-hidden="true" className="trend-y-axis">{ticks.map((tick) => <span key={tick} style={{ top: `${y(tick)}%` }}>{tick}</span>)}</div>
      <div className="trend-plot" onMouseLeave={() => setActive(null)}>
        <svg aria-hidden="true" className="trend-svg" preserveAspectRatio="none" viewBox="0 0 100 100">
          <defs>
            <linearGradient id="trend-fill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="var(--chart-line)" stopOpacity="0.28" />
              <stop offset="100%" stopColor="var(--chart-line)" stopOpacity="0" />
            </linearGradient>
          </defs>
          {ticks.map((tick) => <line className="trend-grid" key={tick} vectorEffect="non-scaling-stroke" x1="0" x2="100" y1={y(tick)} y2={y(tick)} />)}
          <rect className="trend-band" height={y(normal[0]) - y(normal[1])} width="100" x="0" y={y(normal[1])} />
          <path d={area} fill="url(#trend-fill)" />
          <path className="trend-line" d={line} vectorEffect="non-scaling-stroke" />
        </svg>
        {activePoint && active !== null && (
          <>
            <span aria-hidden="true" className="trend-guide" style={{ left: `${x(active)}%` }} />
            <span aria-hidden="true" className={x(active) > 70 ? "trend-tooltip trend-tooltip-left" : "trend-tooltip"} style={{ left: `${x(active)}%`, top: `${y(activePoint.value)}%` }}>
              <small>{formatShortDate(activePoint.date, true)}</small>
              <strong>{activePoint.value} {unit}</strong>
            </span>
          </>
        )}
        {series.map((point, index) => {
          const outside = point.value < normal[0] || point.value > normal[1];
          return (
            <button
              aria-label={`${formatShortDate(point.date, true)}: ${point.value} ${unit}${outside ? ", outside the usual range" : ""}`}
              className={["trend-point", outside && "trend-point-outside", active === index && "trend-point-active"].filter(Boolean).join(" ")}
              key={point.id}
              onBlur={() => setActive(null)}
              onFocus={() => setActive(index)}
              onMouseEnter={() => setActive(index)}
              style={{ left: `${x(index)}%`, top: `${y(point.value)}%` }}
              type="button"
            />
          );
        })}
      </div>
      <div aria-hidden="true" className="trend-x-axis">
        {series.map((point, index) => <span key={point.id} style={{ left: `${x(index)}%` }}>{formatShortDate(point.date)}</span>)}
      </div>
    </div>
  );
}

/** Catmull-Rom spline through the points, as cubic Bézier segments. */
function smoothPath(points: ReadonlyArray<readonly [number, number]>) {
  if (points.length < 2) return "";
  let path = `M ${points[0][0]} ${points[0][1]}`;
  for (let index = 0; index < points.length - 1; index++) {
    const [x0, y0] = points[index - 1] ?? points[index];
    const [x1, y1] = points[index];
    const [x2, y2] = points[index + 1];
    const [x3, y3] = points[index + 2] ?? points[index + 1];
    const c1x = x1 + (x2 - x0) / 6;
    const c1y = y1 + (y2 - y0) / 6;
    const c2x = x2 - (x3 - x1) / 6;
    const c2y = y2 - (y3 - y1) / 6;
    path += ` C ${c1x} ${c1y}, ${c2x} ${c2y}, ${x2} ${y2}`;
  }
  return path;
}

function formatShortDate(date: string, withYear = false) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", ...(withYear && { year: "numeric" }), timeZone: "UTC" });
}
