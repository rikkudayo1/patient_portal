"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import { Activity, AlertTriangle, ArrowRight, Check, ChevronRight, Clock3, FileCheck2, FlaskConical, HeartPulse, ListChecks, SlidersHorizontal, Timer, Waves, X } from "lucide-react";
import ResultStatusPill from "@/components/ResultStatusPill";
import MotionReveal from "@/components/MotionReveal";
import { MotionGroup, MotionItem } from "@/components/MotionGroup";
import { formatResultDate, getAppointment, groupResultsByMonth, type MedicalResult } from "@/lib/portal-data";
import { isReleased } from "@/lib/result-status";
import { DateBadge } from "@/components/AppointmentList";

type TestFilter = "all" | "ecg" | "lab";

const filterOptions: Array<{ value: TestFilter; label: string; Icon: typeof Activity }> = [
  { value: "all", label: "All tests", Icon: ListChecks },
  { value: "ecg", label: "ECG", Icon: Activity },
  { value: "lab", label: "Blood test", Icon: FlaskConical },
];

const typeLabel = { ecg: "ECG", lab: "Blood test" } as const;

/** Results overview with a test-type filter. Gets the signed-in patient's results from the server. */
export default function ResultsBrowser({ results }: { results: MedicalResult[] }) {
  const [filter, setFilter] = useState<TestFilter>("all");
  const counts = { all: results.length, ecg: results.filter((r) => r.type === "ecg").length, lab: results.filter((r) => r.type === "lab").length };
  const visible = filter === "all" ? results : results.filter((result) => result.type === filter);
  const [latest, ...earlier] = visible;
  const groups = groupResultsByMonth(earlier);

  const stats = [
    { label: "Reports", value: visible.length, Icon: FileCheck2, tone: "solid" },
    { label: "Reviewed", value: visible.filter((r) => isReleased(r.status) && r.status !== "REFERRED" && r.status !== "NEEDS_RETAKE").length, Icon: Check, tone: "mint" },
    { label: "Needs follow-up", value: visible.filter((r) => r.status === "REFERRED" || r.status === "NEEDS_RETAKE").length, Icon: AlertTriangle, tone: "amber" },
    { label: "Awaiting review", value: visible.filter((r) => r.status === "PENDING_REVIEW").length, Icon: Clock3, tone: "sky" },
  ];

  return (
    <>
      <div className="results-toolbar">
        <p aria-live="polite" className="results-toolbar-count">
          Showing <strong>{visible.length}</strong> {visible.length === 1 ? "report" : "reports"}{filter !== "all" && <> · {typeLabel[filter]}</>}
        </p>
        <div className="results-toolbar-actions">
          {filter !== "all" && (
            <button className="filter-chip" onClick={() => setFilter("all")} type="button">
              {typeLabel[filter]} <X aria-hidden="true" size={14} /><span className="sr-only">, clear filter</span>
            </button>
          )}
          <FilterMenu counts={counts} onChange={setFilter} value={filter} />
        </div>
      </div>

      <div aria-label="Results summary" className="results-stats" role="group">
        {stats.map(({ label, value, Icon, tone }) => (
          <div className={`results-stat results-stat-${tone}`} key={label}>
            <span aria-hidden="true" className="results-stat-icon"><Icon size={17} /></span>
            <strong>{value}</strong>
            <span>{label}</span>
          </div>
        ))}
      </div>

      {latest ? (
        <MotionReveal key={`latest-${filter}`}>
          <section aria-labelledby="latest-result-heading" className="latest-result-section">
            <div className="section-heading"><h2 id="latest-result-heading">Latest result</h2><span className="latest-badge">Most recent</span></div>
            <FeaturedResult result={latest} />
          </section>
        </MotionReveal>
      ) : (
        <div className="empty-results">
          <FileCheck2 aria-hidden="true" size={23} />
          <p>{filter === "all" ? "No test results are available yet." : `No ${typeLabel[filter].toLowerCase()} results yet.`}</p>
        </div>
      )}

      {groups.length > 0 && (
        <section aria-labelledby="result-history-heading" className="result-history">
          <div className="section-heading"><h2 id="result-history-heading">Earlier reports</h2></div>
          {groups.map(({ month, items }) => (
            <section aria-label={month} className="result-month-group" key={`${filter}-${month}`}>
              <h3>{month}</h3>
              <MotionGroup className="result-rows" stagger={0.04}>
                {items.map((result) => <MotionItem className="motion-list-item" key={result.id}><ResultRow result={result} /></MotionItem>)}
              </MotionGroup>
            </section>
          ))}
        </section>
      )}
    </>
  );
}

function FeaturedResult({ result }: { result: MedicalResult }) {
  const Icon = result.type === "ecg" ? Activity : FlaskConical;
  const appointment = result.appointmentId ? getAppointment(result.appointmentId) : undefined;
  const measurement = (label: string) => result.ecg?.measurements.find((row) => row.label === label);
  const heartRate = measurement("Heart rate");
  const qtc = measurement("QTc (corrected QT)");
  const metrics = result.ecg && result.ecg.measurements.length > 0
    ? [
        { label: "Heart rate", value: heartRate?.value != null ? `${heartRate.value} bpm` : "—", Icon: HeartPulse, outside: heartRate?.inRange === false },
        { label: "QTc", value: qtc?.value != null ? `${qtc.value} ms` : "—", Icon: Timer, outside: qtc?.inRange === false },
        { label: "Rhythm", value: result.ecg.rhythm ?? "Not recorded", Icon: Waves, outside: false },
      ]
    : [];

  return (
    <article className={metrics.length > 0 ? "featured-result featured-result-with-metrics" : "featured-result"}>
      <div className="featured-result-main">
        <div className="featured-result-head">
          <span aria-hidden="true" className="featured-result-icon"><Icon size={26} /></span>
          <div>
            <ResultStatusPill status={result.status} />
            <h3>{result.title}</h3>
            <p>{typeLabel[result.type]} · {formatResultDate(result.date)}</p>
          </div>
        </div>
        <p className="featured-result-summary">{result.summary}</p>
        {appointment && <p className="result-appointment">Related visit: <Link href={`/appointments/${appointment.id}`}>{appointment.kind}</Link></p>}
        <Link className="primary-button featured-result-action" href={`/results/${result.id}`}>View full report <ArrowRight aria-hidden="true" size={16} /></Link>
      </div>
      {metrics.length > 0 && (
        <ul aria-label="Key measurements" className="featured-result-metrics">
          {metrics.map(({ label, value, Icon: MetricIcon, outside }) => (
            <li className={outside ? "featured-metric featured-metric-outside" : "featured-metric"} key={label}>
              <span aria-hidden="true" className="featured-metric-icon"><MetricIcon size={17} /></span>
              <span className="featured-metric-copy"><small>{label}</small><strong>{value}</strong></span>
              {outside && <span className="status-pill status-amber">Outside range</span>}
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}

export function ResultRow({ result, showDate = false }: { result: MedicalResult; showDate?: boolean }) {
  const Icon = result.type === "ecg" ? Activity : FlaskConical;
  return (
    <Link className="result-row" href={`/results/${result.id}`}>
      {showDate
        ? <span className="result-row-icon result-row-date"><DateBadge dateISO={result.date} variant="upcoming" /></span>
        : <span aria-hidden="true" className={`result-row-icon result-row-icon-${result.type}`}><Icon size={19} /></span>}
      <span className="result-row-copy">
        <strong>{result.title}</strong>
        <small>{typeLabel[result.type]} · {formatResultDate(result.date)}</small>
        <span className="result-row-summary">{result.summary}</span>
      </span>
      <span className="result-row-status"><ResultStatusPill status={result.status} /></span>
      <ChevronRight aria-hidden="true" className="result-row-chevron" size={18} />
    </Link>
  );
}

function FilterMenu({ value, counts, onChange }: { value: TestFilter; counts: Record<TestFilter, number>; onChange: (value: TestFilter) => void }) {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    if (!open) return;
    itemRefs.current[filterOptions.findIndex((option) => option.value === value)]?.focus();
    function closeOnOutsideClick(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", closeOnOutsideClick);
    return () => document.removeEventListener("pointerdown", closeOnOutsideClick);
  }, [open, value]);

  function choose(next: TestFilter) {
    onChange(next);
    setOpen(false);
    buttonRef.current?.focus();
  }

  function handleMenuKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const index = itemRefs.current.findIndex((item) => item === document.activeElement);
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      itemRefs.current[(index + step + filterOptions.length) % filterOptions.length]?.focus();
    } else if (event.key === "Escape" || event.key === "Tab") {
      setOpen(false);
      if (event.key === "Escape") buttonRef.current?.focus();
    }
  }

  return (
    <div className="filter-menu" ref={rootRef}>
      <button
        aria-controls={open ? menuId : undefined}
        aria-expanded={open}
        aria-haspopup="menu"
        className={value === "all" ? "filter-button" : "filter-button filter-button-active"}
        onClick={() => setOpen((current) => !current)}
        ref={buttonRef}
        type="button"
      >
        <SlidersHorizontal aria-hidden="true" size={16} /> Filter
        {value !== "all" && <span aria-label="1 filter on" className="filter-button-badge">1</span>}
      </button>
      {open && (
        <div aria-label="Filter by test type" className="filter-popover" id={menuId} onKeyDown={handleMenuKeyDown} role="menu">
          <p className="filter-popover-title" role="presentation">Test type</p>
          {filterOptions.map(({ value: optionValue, label, Icon }, index) => (
            <button
              aria-checked={value === optionValue}
              className={value === optionValue ? "filter-option filter-option-selected" : "filter-option"}
              key={optionValue}
              onClick={() => choose(optionValue)}
              ref={(element) => { itemRefs.current[index] = element; }}
              role="menuitemradio"
              tabIndex={-1}
              type="button"
            >
              <span aria-hidden="true" className="filter-option-icon"><Icon size={16} /></span>
              <span className="filter-option-label">{label}</span>
              <span className="filter-option-count">{counts[optionValue]}</span>
              <Check aria-hidden="true" className="filter-option-check" size={16} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
