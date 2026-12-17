"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import { Activity, AlertTriangle, ArrowRight, CalendarDays, Check, ChevronRight, Clock3, FileCheck2, FlaskConical, HeartPulse, ListChecks, SlidersHorizontal, Timer, Waves, X } from "lucide-react";
import ResultStatusPill from "@/components/ResultStatusPill";
import MotionReveal from "@/components/MotionReveal";
import { MotionGroup, MotionItem } from "@/components/MotionGroup";
import { formatResultDate, getAppointment, groupResultsByMonth, type MedicalResult } from "@/lib/portal-data";
import { isReleased } from "@/lib/result-status";
import { DateBadge } from "@/components/AppointmentList";

type TestFilter = "all" | "ecg" | "lab";

const filterOptions: FilterOption<TestFilter>[] = [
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

  const reviewed = visible.filter((r) => isReleased(r.status) && r.status !== "REFERRED" && r.status !== "NEEDS_RETAKE").length;
  const followUp = visible.filter((r) => r.status === "REFERRED" || r.status === "NEEDS_RETAKE").length;
  const awaiting = visible.filter((r) => r.status === "PENDING_REVIEW").length;
  const pct = (n: number) => (visible.length ? (n / visible.length) * 100 : 0);
  const breakdown = [
    { key: "reviewed", label: "Reviewed", value: reviewed, Icon: Check },
    { key: "followup", label: "Needs follow-up", value: followUp, Icon: AlertTriangle },
    { key: "awaiting", label: "Awaiting review", value: awaiting, Icon: Clock3 },
  ];
  const [a, b, c] = [pct(reviewed), pct(reviewed + followUp), pct(reviewed + followUp + awaiting)];
  const ring = `conic-gradient(var(--ring-reviewed) 0 ${a}%, var(--ring-followup) ${a}% ${b}%, var(--ring-awaiting) ${b}% ${c}%, var(--ring-empty) ${c}% 100%)`;

  return (
    <>
      <section aria-labelledby="results-overview-heading" className="results-overview">
        <div className="results-overview-head">
          <div>
            <h2 id="results-overview-heading">Overview</h2>
            <p aria-live="polite" className="results-toolbar-count">
              Showing <strong>{visible.length}</strong> {visible.length === 1 ? "report" : "reports"}{filter !== "all" && <> · {typeLabel[filter]}</>}
            </p>
          </div>
          <div className="results-toolbar-actions">
            {filter !== "all" && (
              <button className="filter-chip" onClick={() => setFilter("all")} type="button">
                {typeLabel[filter]} <X aria-hidden="true" size={14} /><span className="sr-only">, clear filter</span>
              </button>
            )}
            <FilterMenu counts={counts} onChange={setFilter} options={filterOptions} title="Test type" value={filter} />
          </div>
        </div>

        <div className="results-overview-body">
          <div aria-label={`${reviewed} reviewed, ${followUp} need follow-up, ${awaiting} awaiting review`} className="results-ring" role="img" style={{ background: ring }}>
            <span className="results-ring-center"><strong>{visible.length}</strong><small>{visible.length === 1 ? "report" : "reports"}</small></span>
          </div>

          <ul className="results-breakdown">
            {breakdown.map(({ key, label, value, Icon }) => (
              <li className={`results-breakdown-item results-breakdown-${key}`} key={key}>
                <span aria-hidden="true" className="results-breakdown-icon"><Icon size={15} /></span>
                <span className="results-breakdown-label">{label}</span>
                <strong>{value}</strong>
                <span aria-hidden="true" className="results-breakdown-bar"><span style={{ width: `${pct(value)}%` }} /></span>
              </li>
            ))}
          </ul>

          <div className="results-types">
            <p className="results-types-title">By test type</p>
            <div className="results-types-grid">
              {(["ecg", "lab"] as const).map((type) => {
                const TypeIcon = type === "ecg" ? Activity : FlaskConical;
                return (
                  <button aria-pressed={filter === type} className="results-type" key={type} onClick={() => setFilter(filter === type ? "all" : type)} type="button">
                    <span aria-hidden="true" className={`results-type-icon results-type-icon-${type}`}><TypeIcon size={17} /></span>
                    <span className="results-type-copy"><strong>{counts[type]}</strong><small>{typeLabel[type]}</small></span>
                  </button>
                );
              })}
            </div>
            {latest && <p className="results-types-latest"><CalendarDays aria-hidden="true" size={14} /> Last report {formatResultDate(latest.date)}</p>}
          </div>
        </div>
      </section>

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

export type FilterOption<T extends string> = { value: T; label: string; Icon: typeof Activity };

/** Filter button with a menu of single-choice options. The first option means "no filter". */
export function FilterMenu<T extends string>({ value, options, counts, title, onChange }: { value: T; options: FilterOption<T>[]; counts: Record<T, number>; title: string; onChange: (value: T) => void }) {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    if (!open) return;
    itemRefs.current[options.findIndex((option) => option.value === value)]?.focus();
    function closeOnOutsideClick(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", closeOnOutsideClick);
    return () => document.removeEventListener("pointerdown", closeOnOutsideClick);
  }, [open, options, value]);

  function choose(next: T) {
    onChange(next);
    setOpen(false);
    buttonRef.current?.focus();
  }

  function handleMenuKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const index = itemRefs.current.findIndex((item) => item === document.activeElement);
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      itemRefs.current[(index + step + options.length) % options.length]?.focus();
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
        className={value === options[0].value ? "filter-button" : "filter-button filter-button-active"}
        onClick={() => setOpen((current) => !current)}
        ref={buttonRef}
        type="button"
      >
        <SlidersHorizontal aria-hidden="true" size={16} /> Filter
        {value !== options[0].value && <span aria-label="1 filter on" className="filter-button-badge">1</span>}
      </button>
      {open && (
        <div aria-label={`Filter by ${title.toLowerCase()}`} className="filter-popover" id={menuId} onKeyDown={handleMenuKeyDown} role="menu">
          <p className="filter-popover-title" role="presentation">{title}</p>
          {options.map(({ value: optionValue, label, Icon }, index) => (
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
