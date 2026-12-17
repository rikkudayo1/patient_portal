"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowDownRight, ArrowRight, ArrowUpRight, ChartSpline, LineChart, Table2 } from "lucide-react";

export type TrendPoint = {
  id: string;
  date: string;
  heartRate: number | null;
  qtc: number | null;
  pr: number | null;
};

type MetricKey = "heartRate" | "qtc" | "pr";
type SeriesPoint = TrendPoint & { value: number };

const metrics: Record<MetricKey, { tab: string; unit: string; normal: [number, number]; caption: string }> = {
  heartRate: { tab: "Heart rate", unit: "bpm", normal: [60, 100], caption: "Beats per minute at each reviewed ECG" },
  qtc: { tab: "QTc", unit: "ms", normal: [350, 450], caption: "Corrected QT interval at each reviewed ECG" },
  pr: { tab: "PR interval", unit: "ms", normal: [120, 200], caption: "PR interval at each reviewed ECG" },
};

const rangeLabel = (value: number, [low, high]: [number, number]) => (value < low ? "Below usual range" : value > high ? "Above usual range" : "In usual range");

/** Line chart of one ECG measurement across the patient's reviewed reports, with a table view. */
export default function HeartTrendChart({ points }: { points: TrendPoint[] }) {
  const [metric, setMetric] = useState<MetricKey>("heartRate");
  const [active, setActive] = useState<number | null>(null);
  const [view, setView] = useState<"chart" | "table">("chart");
  const { tab, unit, normal, caption } = metrics[metric];
  const series: SeriesPoint[] = points.filter((point) => point[metric] !== null).map((point) => ({ ...point, value: point[metric] as number }));
  const latest = series.at(-1);
  const previous = series.at(-2);
  const change = latest && previous ? latest.value - previous.value : null;
  const latestInRange = latest ? latest.value >= normal[0] && latest.value <= normal[1] : true;

  return (
    <section aria-labelledby="trend-heading" className="dash-card trend-card">
      <div className="trend-header">
        <h2 className="trend-title" id="trend-heading">Heart trend</h2>
        <div className="trend-actions">
          <button aria-pressed={view === "table"} className="trend-view-toggle" onClick={() => setView(view === "chart" ? "table" : "chart")} type="button">
            {view === "chart" ? <><Table2 aria-hidden="true" size={15} /> Table</> : <><ChartSpline aria-hidden="true" size={15} /> Chart</>}
          </button>
          <Link className="text-link" href="/results">See reports <ArrowRight aria-hidden="true" size={14} /></Link>
        </div>
      </div>

      <div aria-label="Measurement" className="trend-tabs" role="tablist">
        {(Object.keys(metrics) as MetricKey[]).map((key) => (
          <button aria-selected={metric === key} className="trend-tab" key={key} onClick={() => { setMetric(key); setActive(null); }} role="tab" type="button">
            {metrics[key].tab}
          </button>
        ))}
      </div>

      {latest && (
        <div className="trend-summary">
          <strong className="trend-summary-value">{latest.value}<small>{unit}</small></strong>
          <span className={latestInRange ? "trend-tag" : "trend-tag trend-tag-warn"}>{rangeLabel(latest.value, normal)}</span>
          {change !== null && previous && (
            <span className="trend-change">
              {change > 0 ? <ArrowUpRight aria-hidden="true" size={14} /> : change < 0 ? <ArrowDownRight aria-hidden="true" size={14} /> : null}
              {change === 0 ? "No change" : `${change > 0 ? "+" : "−"}${Math.abs(change)} ${unit}`} since {formatShortDate(previous.date)}
            </span>
          )}
          <p className="trend-caption">{caption}</p>
        </div>
      )}

      {series.length < 2 ? (
        <div className="trend-empty">
          <span aria-hidden="true" className="trend-empty-icon"><LineChart size={22} /></span>
          <p>Your trend appears after your second reviewed ECG.</p>
        </div>
      ) : view === "table" ? (
        <div className="trend-table-wrap">
          <table className="trend-table">
            <caption className="sr-only">{tab} at each reviewed ECG</caption>
            <thead><tr><th scope="col">Date</th><th scope="col">{tab}</th><th scope="col">Usual range {normal[0]}–{normal[1]}</th></tr></thead>
            <tbody>
              {[...series].reverse().map((point) => (
                <tr key={point.id}>
                  <td><Link href={`/results/${point.id}`}>{formatShortDate(point.date, true)}</Link></td>
                  <td>{point.value} {unit}</td>
                  <td>{rangeLabel(point.value, normal)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <TrendPlot active={active} normal={normal} series={series} setActive={setActive} unit={unit} />
      )}
    </section>
  );
}

function TrendPlot({ series, normal, unit, active, setActive }: {
  series: SeriesPoint[];
  normal: [number, number];
  unit: string;
  active: number | null;
  setActive: (index: number | null) => void;
}) {
  const values = series.map((point) => point.value);
  const span = normal[1] - normal[0];
  const min = Math.min(...values, normal[0]) - span * 0.35;
  const max = Math.max(...values, normal[1]) + span * 0.35;
  const x = (index: number) => 3 + (index / (series.length - 1)) * 92;
  const y = (value: number) => 100 - ((value - min) / (max - min)) * 100;
  const coords = series.map((point, index) => [x(index), y(point.value)] as const);
  const line = smoothPath(coords);
  const area = `${line} L ${coords[coords.length - 1][0]} 100 L ${coords[0][0]} 100 Z`;
  const last = series.length - 1;
  const activePoint = active === null ? null : series[active];
  const activePrevious = active ? series[active - 1] : undefined;

  return (
    <div className="trend-plot-wrap">
      <div aria-hidden="true" className="trend-y-axis">{normal.map((tick) => <span key={tick} style={{ top: `${y(tick)}%` }}>{tick}</span>)}</div>
      <div className="trend-plot" onMouseLeave={() => setActive(null)}>
        <svg aria-hidden="true" className="trend-svg" preserveAspectRatio="none" viewBox="0 0 100 100">
          <defs>
            <linearGradient id="trend-fill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="var(--chart-line)" stopOpacity="0.16" />
              <stop offset="100%" stopColor="var(--chart-line)" stopOpacity="0" />
            </linearGradient>
          </defs>
          <rect className="trend-band" height={y(normal[0]) - y(normal[1])} width="100" x="0" y={y(normal[1])} />
          {normal.map((tick) => <line className="trend-band-edge" key={tick} vectorEffect="non-scaling-stroke" x1="0" x2="100" y1={y(tick)} y2={y(tick)} />)}
          <path d={area} fill="url(#trend-fill)" />
          <path className="trend-line" d={line} vectorEffect="non-scaling-stroke" />
        </svg>
        <span aria-hidden="true" className="trend-band-label" style={{ top: `${y(normal[1])}%` }}>Usual range</span>
        {active === null && <span aria-hidden="true" className="trend-end-label" style={{ left: `${x(last)}%`, top: `${y(series[last].value)}%` }}>{series[last].value}</span>}
        {activePoint && active !== null && (
          <>
            <span aria-hidden="true" className="trend-guide" style={{ left: `${x(active)}%` }} />
            <span aria-hidden="true" className={x(active) > 70 ? "trend-tooltip trend-tooltip-left" : "trend-tooltip"} style={{ left: `${x(active)}%`, top: `${y(activePoint.value)}%` }}>
              <small>{formatShortDate(activePoint.date, true)}</small>
              <strong>{activePoint.value} {unit}</strong>
              <small>{rangeLabel(activePoint.value, normal)}{activePrevious && ` · ${activePoint.value - activePrevious.value >= 0 ? "+" : "−"}${Math.abs(activePoint.value - activePrevious.value)} vs before`}</small>
            </span>
          </>
        )}
        {series.map((point, index) => {
          const outside = point.value < normal[0] || point.value > normal[1];
          return (
            <button
              aria-label={`${formatShortDate(point.date, true)}: ${point.value} ${unit}, ${rangeLabel(point.value, normal).toLowerCase()}`}
              className={["trend-point", outside && "trend-point-outside", index === last && "trend-point-latest", active === index && "trend-point-active"].filter(Boolean).join(" ")}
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
        {series.map((point, index) => <span className={active === index ? "trend-x-active" : undefined} key={point.id} style={{ left: `${x(index)}%` }}>{formatShortDate(point.date)}</span>)}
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
