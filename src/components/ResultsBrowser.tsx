"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Activity, ArrowRight, CalendarDays, Check, ChevronDown, ChevronRight, Clock3, FileCheck2, FlaskConical, HeartPulse, Hospital, ListChecks, SlidersHorizontal, Timer, Waves } from "lucide-react";
import ResultStatusPill from "@/components/ResultStatusPill";
import MotionReveal from "@/components/MotionReveal";
import { formatResultDate, getAppointment, groupResultsByYear, type MedicalResult } from "@/lib/portal-data";
import { isReleased, needsFollowUp } from "@/lib/result-status";
import { DateBadge } from "@/components/AppointmentList";

type TestFilter = "all" | "ecg" | "lab";

const filterOptions: FilterOption<TestFilter>[] = [
  { value: "all", label: "All tests", Icon: ListChecks },
  { value: "ecg", label: "ECG", Icon: Activity },
  { value: "lab", label: "Blood test", Icon: FlaskConical },
];

const typeLabel = { ecg: "ECG", lab: "Blood test" } as const;

/** What each group of statuses means, in the order shown. "Completed" is kept apart: lab reports have no doctor review on record. */
const statusGroups = [
  { key: "reviewed", label: "Reviewed", meaning: "A doctor has checked this report and shared it with you.", match: (r: MedicalResult) => r.status === "APPROVED" },
  { key: "followup", label: "Needs follow-up", meaning: "Referred means your doctor wants a specialist to see you. Repeat test means the test needs to be done again.", match: (r: MedicalResult) => needsFollowUp(r.status) },
  { key: "completed", label: "Completed", meaning: "The test is finished. It doesn’t mean a doctor has reviewed it.", match: (r: MedicalResult) => r.status === "COMPLETED" },
  { key: "awaiting", label: "Awaiting review", meaning: "A doctor hasn’t finished checking this report. Findings stay hidden until then.", match: (r: MedicalResult) => r.status === "PENDING_REVIEW" },
];

/** The signed-in patient's results: what needs action first, then the latest reviewed report, then every report. */
export default function ResultsBrowser({ results }: { results: MedicalResult[] }) {
  const typeParam = useSearchParams().get("type");
  const filter: TestFilter = typeParam === "ecg" || typeParam === "lab" ? typeParam : "all";

  if (results.length === 0) {
    return (
      <div className="empty-results">
        <FileCheck2 aria-hidden="true" size={23} />
        <p>No test results yet. Reports from your clinic will appear here.</p>
      </div>
    );
  }

  const followUps = results.filter((r) => needsFollowUp(r.status));
  const awaiting = results.filter((r) => r.status === "PENDING_REVIEW");
  // A report that needs follow-up already leads the page, so it isn't featured twice.
  const newest = results.find((r) => isReleased(r.status));
  const latest = newest && !needsFollowUp(newest.status) ? newest : undefined;

  const shownAbove = new Set([...followUps, ...awaiting, ...(latest ? [latest] : [])].map((r) => r.id));

  return (
    <>
      {followUps.length > 0 && (
        <section aria-labelledby="follow-up-heading" className="follow-up-section">
          <div className="follow-up-intro">
            <h2 id="follow-up-heading">Needs follow-up</h2>
            <p>Your doctor asked for a next step on {followUps.length === 1 ? "this report" : "these reports"}. Not sure if it’s already done? Ask your clinic.</p>
          </div>
          <ul className="follow-up-list">
            {followUps.map((result) => <li key={result.id}><FollowUpCard result={result} /></li>)}
          </ul>
        </section>
      )}

      {awaiting.length > 0 && (
        <ul aria-label="Reports awaiting review" className="results-pending">
          {awaiting.map((result) => (
            <li key={result.id}>
              <Clock3 aria-hidden="true" size={18} />
              <p><strong>{typeLabel[result.type]} from {formatResultDate(result.date)} is awaiting review.</strong> It will open here once your doctor has checked it.</p>
            </li>
          ))}
        </ul>
      )}

      <ResultsSummary results={results} />

      {latest && (
        <MotionReveal>
          <section aria-labelledby="latest-result-heading" className="latest-result-section">
            <div className="section-heading"><h2 id="latest-result-heading">{latest.status === "APPROVED" ? "Latest reviewed result" : "Latest result"}</h2></div>
            <FeaturedResult result={latest} />
          </section>
        </MotionReveal>
      )}

      <AllReports filter={filter} results={results} shownAbove={shownAbove} />
    </>
  );
}

function ResultsSummary({ results }: { results: MedicalResult[] }) {
  const groups = statusGroups.map((group) => ({ ...group, count: results.filter(group.match).length })).filter((group) => group.count > 0);
  const stops = groups.map(({ key, count }, index) => {
    const before = groups.slice(0, index).reduce((sum, group) => sum + group.count, 0);
    return `var(--ring-${key}) ${(before / results.length) * 100}% ${((before + count) / results.length) * 100}%`;
  });

  return (
    <section aria-label="Summary" className="results-summary">
      <div className="results-summary-main">
        <div aria-hidden="true" className="results-ring" style={{ background: `conic-gradient(${stops.join(", ")})` }}><span className="results-ring-center" /></div>
        <p className="results-summary-total"><strong>{results.length}</strong> {results.length === 1 ? "report" : "reports"}</p>
        <ul className="results-legend">
          {groups.map(({ key, label, count }) => (
            <li key={key}><span aria-hidden="true" className={`results-legend-dot results-legend-${key}`} />{label} <strong>{count}</strong></li>
          ))}
        </ul>
      </div>
      <details className="results-help">
        <summary>What do these mean? <ChevronDown aria-hidden="true" size={16} /></summary>
        <dl>
          {groups.map(({ key, label, meaning }) => <div key={key}><dt>{label}</dt><dd>{meaning}</dd></div>)}
        </dl>
        <p>Questions about a result? Ask your clinic or your doctor at your next visit.</p>
      </details>
    </section>
  );
}

function FollowUpCard({ result }: { result: MedicalResult }) {
  const { doctorNote, recommendedAction, referralAppointmentId, referralDestination, reviewedBy } = result.ecg ?? {};
  const visit = referralAppointmentId ? getAppointment(referralAppointmentId) : undefined;
  return (
    <article className="follow-up-card">
      <div className="follow-up-head">
        <h3>{typeLabel[result.type]}, {formatResultDate(result.date)}</h3>
        <ResultStatusPill status={result.status} />
      </div>
      <p className="follow-up-summary">{result.summary}</p>
      {doctorNote && <p className="follow-up-note"><strong>{reviewedBy ?? "Your doctor"}:</strong> “{doctorNote}”</p>}
      <div className="follow-up-step">
        <p><strong>Next step:</strong> {recommendedAction ?? "Follow your care team’s advice."}</p>
        {referralDestination && <p className="follow-up-place"><Hospital aria-hidden="true" size={16} /> {referralDestination}</p>}
        {visit && <p className="follow-up-place"><CalendarDays aria-hidden="true" size={16} /> <Link href={`/appointments/${visit.id}`}>{visit.date}, {visit.time}</Link></p>}
      </div>
      <Link className="follow-up-link" href={`/results/${result.id}`}>View report<span className="sr-only"> from {formatResultDate(result.date)}</span> <ArrowRight aria-hidden="true" size={16} /></Link>
    </article>
  );
}

function AllReports({ results, filter, shownAbove }: { results: MedicalResult[]; filter: TestFilter; shownAbove: Set<string> }) {
  const visible = filter === "all" ? results : results.filter((result) => result.type === filter);
  const setFilter = (next: TestFilter) => window.history.replaceState(null, "", next === "all" ? window.location.pathname : `?type=${next}`);

  return (
    <section aria-labelledby="all-reports-heading" className="result-history">
      <div className="all-reports-head">
        <h2 id="all-reports-heading">All reports</h2>
        <div aria-label="Test type" className="type-filter" role="group">
          {filterOptions.map(({ value, label }) => (
            <button aria-pressed={filter === value} key={value} onClick={() => setFilter(value)} type="button">
              {label} <span>{value === "all" ? results.length : results.filter((r) => r.type === value).length}</span>
            </button>
          ))}
        </div>
        <p aria-live="polite" className="sr-only">Showing {visible.length} {visible.length === 1 ? "report" : "reports"}</p>
      </div>
      {visible.length === 0 && filter !== "all" && <div className="empty-results"><FileCheck2 aria-hidden="true" size={23} /><p>No {filter === "ecg" ? "ECG" : "blood test"} reports yet.</p></div>}
      {groupResultsByYear(visible).map(({ year, items }) => (
        <section aria-label={year} className="result-year-group" key={year}>
          <h3>{year}</h3>
          <ul className="result-rows">{items.map((result) => <li key={result.id}><ResultRow brief={shownAbove.has(result.id)} result={result} /></li>)}</ul>
        </section>
      ))}
    </section>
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
        { label: "Heart rate", value: heartRate?.value != null ? `${heartRate.value} bpm` : "—", hint: heartRate?.explainer, Icon: HeartPulse, outside: heartRate?.inRange === false },
        { label: "QTc", value: qtc?.value != null ? `${qtc.value} ms` : "—", hint: "Heart signal timing, adjusted for your heart rate.", Icon: Timer, outside: qtc?.inRange === false },
        { label: "Rhythm", value: result.ecg.rhythm ?? "Not recorded", hint: result.ecg.rhythm === "Normal sinus rhythm" ? "The heart’s usual, regular rhythm." : undefined, Icon: Waves, outside: false },
      ]
    : [];

  return (
    <article className={metrics.length > 0 ? "featured-result featured-result-with-metrics" : "featured-result"}>
      <div className="featured-result-main">
        <div className="featured-result-head">
          <span aria-hidden="true" className="featured-result-icon"><Icon size={26} /></span>
          <div>
            <h3>{typeLabel[result.type]}, {formatResultDate(result.date)}</h3>
            <ResultStatusPill status={result.status} />
          </div>
        </div>
        <p className="featured-result-summary">{result.summary}</p>
        {result.ecg?.recommendedAction && <p className="featured-result-step"><strong>Next step:</strong> {result.ecg.recommendedAction}</p>}
        {appointment && <p className="result-appointment">Related visit: <Link href={`/appointments/${appointment.id}`}>{appointment.kind}</Link></p>}
        <Link className="primary-button featured-result-action" href={`/results/${result.id}`}>View full report <ArrowRight aria-hidden="true" size={16} /></Link>
      </div>
      {metrics.length > 0 && (
        <ul aria-label="Key measurements" className="featured-result-metrics">
          {metrics.map(({ label, value, hint, Icon: MetricIcon, outside }) => (
            <li className={outside ? "featured-metric featured-metric-outside" : "featured-metric"} key={label}>
              <span aria-hidden="true" className="featured-metric-icon"><MetricIcon size={17} /></span>
              <span className="featured-metric-copy"><small>{label}</small><strong>{value}</strong>{hint && <small className="featured-metric-hint">{hint}</small>}</span>
              {outside && <span className="status-pill status-amber">Outside range</span>}
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}

/** What the doctor asked for, on reports that need follow-up. */
export function NextStep({ result }: { result: MedicalResult }) {
  if (!needsFollowUp(result.status) || !result.ecg?.recommendedAction) return null;
  return <span className="result-next-step"><strong>Next step:</strong> {result.ecg.recommendedAction}</span>;
}

/**
 * Leads with the date, since reports of one type share a title. With `showDate`, the date badge does that job.
 * `brief` drops the summary for reports already shown in full on the page.
 */
export function ResultRow({ result, showDate = false, brief = false }: { result: MedicalResult; showDate?: boolean; brief?: boolean }) {
  const Icon = result.type === "ecg" ? Activity : FlaskConical;
  const content = (
    <>
      {showDate
        ? <span className="result-row-icon result-row-date"><DateBadge dateISO={result.date} variant="report" /></span>
        : <span aria-hidden="true" className={`result-row-icon result-row-icon-${result.type}`}><Icon size={19} /></span>}
      <span className="result-row-copy">
        <strong>{showDate ? result.title : formatResultDate(result.date)}</strong>
        {showDate ? <span className="sr-only">{formatResultDate(result.date)}</span> : <small>{typeLabel[result.type]}</small>}
        {!brief && <span className="result-row-summary">{result.summary}</span>}
        {showDate && <NextStep result={result} />}
      </span>
      <span className="result-row-status"><ResultStatusPill status={result.status} /></span>
    </>
  );
  // Nothing to open until a doctor has reviewed it.
  if (!isReleased(result.status)) return <div className="result-row result-row-static">{content}</div>;
  return <Link className="result-row" href={`/results/${result.id}`}>{content}<ChevronRight aria-hidden="true" className="result-row-chevron" size={18} /></Link>;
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
