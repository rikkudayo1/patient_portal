import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import Link from "next/link";
import { Activity, ArrowRight, CalendarCheck2, CalendarPlus, ChevronRight, Circle, CircleCheck, FlaskConical, HeartPulse, Stethoscope, Timer, Waves } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import MotionReveal from "@/components/MotionReveal";
import { MotionGroup, MotionItem } from "@/components/MotionGroup";
import ResultStatusPill from "@/components/ResultStatusPill";
import CardSkeleton from "@/components/CardSkeleton";
import HeartTrendChart, { type TrendPoint } from "@/components/HeartTrendChart";
import HomeCalendar from "@/components/HomeCalendar";
import { clinicToday, formatResultDate, splitAppointments, type MeasurementRow, type MedicalResult } from "@/lib/portal-data";
import { getMyResults } from "@/lib/patient-data";
import { getCurrentUser } from "@/lib/session";
import { resultStatusDisplay } from "@/lib/result-status";

export const metadata: Metadata = { title: "Dashboard" };

export default function Home() {
  return (
    <div className="page-stack home-page">
      <PageHeader showBrand showNotification />
      <div className="dashboard">
        <div className="dashboard-main">
          <MotionReveal>
            <section aria-labelledby="hello-heading" className="dashboard-hello">
              <svg aria-hidden="true" className="dashboard-hello-art" preserveAspectRatio="xMaxYMid slice" viewBox="0 0 800 220">
                <circle cx="720" cy="-10" fill="#fff" opacity=".08" r="170" />
                <g fill="none" stroke="#fff" strokeLinecap="round" strokeWidth="1.2" opacity=".32">
                  <path d="M820 150 C 740 156, 700 196, 708 240" />
                  <path d="M820 120 C 720 128, 668 176, 676 240" />
                  <path d="M820 90 C 700 100, 636 156, 644 240" />
                  <path d="M560 -10 C 566 30, 610 52, 650 44 S 720 10, 730 -10" />
                </g>
                <g fill="#fff" opacity=".5">
                  {[0, 1, 2, 3].flatMap((col) => [0, 1, 2].map((row) => <circle cx={760 + col * 12} cy={150 + row * 12} key={`${col}-${row}`} r="1.8" />))}
                </g>
              </svg>
              <div className="dashboard-hello-copy">
                <Suspense fallback={<><p className="dashboard-hello-date">Your health dashboard</p><h1 id="hello-heading">Hello there</h1></>}><HelloDetails /></Suspense>
              </div>
              <Link className="dashboard-hello-action" href="/appointments"><CalendarPlus aria-hidden="true" size={17} /> Book appointment</Link>
            </section>
          </MotionReveal>

          <MotionReveal delay={0.04}>
            <Suspense fallback={<CardSkeleton height={300} />}><HeartTrend /></Suspense>
          </MotionReveal>

          <div className="dashboard-row">
            <section aria-labelledby="health-heading" className="dashboard-health">
              <div className="section-heading"><h2 id="health-heading">Latest ECG</h2><Link className="text-link" href="/results">All results <ArrowRight aria-hidden="true" size={15} /></Link></div>
              <Suspense fallback={<CardSkeleton count={2} height={110} />}><HealthTiles /></Suspense>
            </section>
            <MotionReveal className="dashboard-steps-wrap" delay={0.08}>
              <Suspense fallback={<CardSkeleton height={240} />}><NextSteps /></Suspense>
            </MotionReveal>
          </div>
        </div>

        <aside aria-label="Calendar and upcoming visits" className="dashboard-rail">
          <Suspense fallback={<CardSkeleton count={2} height={200} />}><UpcomingVisits /></Suspense>

          <MotionReveal delay={0.1}>
            <Suspense fallback={<CardSkeleton height={160} />}><LatestResult /></Suspense>
          </MotionReveal>
        </aside>
      </div>
    </div>
  );
}

async function UpcomingVisits() {
  await connection();
  const { upcoming } = splitAppointments(clinicToday());
  return (
    <>
      <MotionReveal><HomeCalendar appointments={upcoming} /></MotionReveal>

      <MotionReveal delay={0.05}>
        <section aria-labelledby="rail-visits-heading" className="rail-section">
          <div className="section-heading"><h2 id="rail-visits-heading">Upcoming visits</h2><Link className="text-link" href="/appointments">See all</Link></div>
          {upcoming.length > 0 ? (
            <div className="rail-visit-list">
              {upcoming.slice(0, 2).map((appointment) => (
                <Link className="rail-visit" href={`/appointments/${appointment.id}`} key={appointment.id}>
                  <span aria-hidden="true" className="rail-visit-icon"><Stethoscope size={19} /></span>
                  <span className="rail-visit-copy">
                    <strong>{appointment.kind}</strong>
                    <span>{shortDate(appointment.date)} · {appointment.time} – {appointment.endTime}</span>
                    <small>{appointment.clinician}</small>
                  </span>
                  <ChevronRight aria-hidden="true" className="rail-visit-chevron" size={18} />
                </Link>
              ))}
            </div>
          ) : (
            <p className="rail-empty">You don’t have an upcoming visit.</p>
          )}
        </section>
      </MotionReveal>
    </>
  );
}

/** "Friday, December 18, 2026" → "December 18" */
function shortDate(longDate: string) {
  return longDate.replace(/^\w+,\s*/, "").replace(/,\s*\d{4}$/, "");
}

async function HelloDetails() {
  const [user, results] = await Promise.all([getCurrentUser(), getMyResults()]);
  const todayISO = clinicToday();
  const [nextVisit] = splitAppointments(todayISO).upcoming;
  const latest = results[0];

  return (
    <>
      <p className="dashboard-hello-date">{new Date(`${todayISO}T00:00:00Z`).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" })}</p>
      <h1 id="hello-heading">Hello, {user.name.split(" ")[0]}</h1>
      <p className="dashboard-hello-text">Here’s how your heart checks are looking.</p>
      <div className="dashboard-hello-chips">
        {nextVisit && (
          <Link className="dashboard-hello-chip" href={`/appointments/${nextVisit.id}`}>
            <CalendarCheck2 aria-hidden="true" size={15} />
            <span>Next visit <strong>{daysUntil(todayISO, nextVisit.dateISO)}</strong> · {nextVisit.time}</span>
          </Link>
        )}
        {latest && (
          <Link className="dashboard-hello-chip" href={`/results/${latest.id}`}>
            <Activity aria-hidden="true" size={15} />
            <span>Latest result <strong>{resultStatusDisplay[latest.status].label}</strong></span>
          </Link>
        )}
      </div>
    </>
  );
}

function daysUntil(fromISO: string, toISO: string) {
  const days = Math.round((Date.parse(toISO) - Date.parse(fromISO)) / 86_400_000);
  if (days === 0) return "today";
  if (days === 1) return "tomorrow";
  return days < 14 ? `in ${days} days` : `in ${Math.round(days / 7)} weeks`;
}

/** ECGs a doctor has signed off with measurements, newest first. */
function reviewedEcgs(results: MedicalResult[]) {
  return results.filter((result) => result.ecg && result.ecg.measurements.length > 0);
}

function measurement(result: MedicalResult, label: string) {
  return result.ecg?.measurements.find((row) => row.label === label);
}

async function HeartTrend() {
  const ecgs = reviewedEcgs(await getMyResults()).reverse();
  const points: TrendPoint[] = ecgs.map((result) => ({
    id: result.id,
    date: result.date,
    heartRate: measurement(result, "Heart rate")?.value ?? null,
    qtc: measurement(result, "QTc (corrected QT)")?.value ?? null,
    pr: measurement(result, "PR interval")?.value ?? null,
  }));
  return <HeartTrendChart points={points} />;
}

async function HealthTiles() {
  const [latest] = reviewedEcgs(await getMyResults());
  if (!latest) {
    return <div className="empty-results"><HeartPulse aria-hidden="true" size={22} /><p>Your measurements appear here after a doctor reviews your first ECG.</p></div>;
  }

  const heartRate = measurement(latest, "Heart rate");
  const qtc = measurement(latest, "QTc (corrected QT)");
  const daysAgo = Math.round((new Date().getTime() - Date.parse(`${latest.date}T12:00:00`)) / 86_400_000);
  const href = `/results/${latest.id}`;

  return (
    <MotionGroup className="vital-cards" stagger={0.05}>
      <MotionItem className="motion-list-item"><MeasureCard accent="rose" href={href} Icon={HeartPulse} label="Heart rate" row={heartRate} /></MotionItem>
      <MotionItem className="motion-list-item">
        <Link className="vital-card" href={href}>
          <span className="vital-head"><span aria-hidden="true" className="vital-icon vital-icon-violet"><Waves size={16} /></span><span className="vital-label">Rhythm</span></span>
          <strong className="vital-value vital-value-text">{latest.ecg?.rhythm ?? "Not recorded"}</strong>
          <span className="vital-foot">Read by your doctor from this ECG</span>
        </Link>
      </MotionItem>
      <MotionItem className="motion-list-item"><MeasureCard accent="teal" href={href} Icon={Timer} label="QTc" row={qtc} /></MotionItem>
      <MotionItem className="motion-list-item">
        <Link className="vital-card" href={href}>
          <span className="vital-head"><span aria-hidden="true" className="vital-icon vital-icon-slate"><CalendarCheck2 size={16} /></span><span className="vital-label">Last ECG</span></span>
          <strong className="vital-value vital-value-text">{formatResultDate(latest.date).replace(/,\s*\d{4}$/, "")}</strong>
          <span className="vital-foot">{daysAgo <= 0 ? "Today" : daysAgo === 1 ? "Yesterday" : `${daysAgo} days ago`} · <span className="vital-link">View report <ArrowRight aria-hidden="true" size={13} /></span></span>
        </Link>
      </MotionItem>
    </MotionGroup>
  );
}

/** A measurement with its value placed on the usual range. */
function MeasureCard({ label, row, Icon, accent, href }: { label: string; row?: MeasurementRow; Icon: typeof HeartPulse; accent: string; href: string }) {
  const value = row?.value ?? null;
  const [low, high] = row?.normal ?? [0, 1];
  const span = high - low;
  const [min, max] = [low - span * 0.6, high + span * 0.6];
  const at = (n: number) => `${Math.min(100, Math.max(0, ((n - min) / (max - min)) * 100))}%`;
  const status = value === null ? null : row?.inRange ? "In range" : value < low ? "Below range" : "Above range";

  return (
    <Link className="vital-card" href={href}>
      <span className="vital-head">
        <span aria-hidden="true" className={`vital-icon vital-icon-${accent}`}><Icon size={16} /></span>
        <span className="vital-label">{label}</span>
      </span>
      <span className="vital-value-row">
        <strong className="vital-value">{value ?? "—"}{value !== null && <small>{row?.unit}</small>}</strong>
        {status && <span className={row?.inRange ? "vital-status" : "vital-status vital-status-warn"}>{status}</span>}
      </span>
      {row && (
        <span aria-hidden="true" className="vital-range">
          <span className="vital-range-band" style={{ left: at(low), right: `calc(100% - ${at(high)})` }} />
          {value !== null && <span className={row.inRange ? "vital-range-dot" : "vital-range-dot vital-range-dot-warn"} style={{ left: at(value) }} />}
        </span>
      )}
      {row && <span className="vital-foot">Usual range {low}–{high} {row.unit}</span>}
    </Link>
  );
}

async function NextSteps() {
  const results = await getMyResults();
  const [latestReviewed] = results.filter((result) => result.ecg?.released);
  const pending = results.filter((result) => result.status === "PENDING_REVIEW");
  const [nextVisit] = splitAppointments(clinicToday()).upcoming;

  const steps: Array<{ text: string; done: boolean; href?: string }> = [];
  if (latestReviewed?.ecg?.reviewedBy) steps.push({ text: `ECG reviewed by ${latestReviewed.ecg.reviewedBy}`, done: true, href: `/results/${latestReviewed.id}` });
  if (latestReviewed?.ecg?.recommendedAction) steps.push({ text: latestReviewed.ecg.recommendedAction, done: false, href: `/results/${latestReviewed.id}` });
  for (const result of pending) steps.push({ text: `${result.title} from ${formatResultDate(result.date)} is awaiting review`, done: false, href: `/results/${result.id}` });
  if (nextVisit) {
    steps.push({ text: `Attend your ${nextVisit.kind.toLowerCase()} on ${shortDate(nextVisit.date)}`, done: false, href: `/appointments/${nextVisit.id}` });
    if (nextVisit.notes) steps.push({ text: nextVisit.notes, done: false });
  }

  return (
    <section aria-labelledby="next-steps-heading" className="dash-card steps-card">
      <h2 id="next-steps-heading">Next steps</h2>
      {steps.length > 0 ? (
        <ul className="steps-list">
          {steps.slice(0, 5).map(({ text, done, href }) => {
            const Icon = done ? CircleCheck : Circle;
            const content = <><Icon aria-hidden="true" className="steps-icon" size={18} /><span>{text}{done && <span className="sr-only"> (done)</span>}</span></>;
            return (
              <li className={done ? "steps-item steps-item-done" : "steps-item"} key={text}>
                {href ? <Link href={href}>{content}</Link> : <div>{content}</div>}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="rail-empty">Nothing to do right now.</p>
      )}
    </section>
  );
}

async function LatestResult() {
  const [latestResult] = await getMyResults();
  if (!latestResult) {
    return <section className="dash-card rail-result"><h2>Latest result</h2><p className="rail-empty">No test results are available yet.</p></section>;
  }
  const ResultIcon = latestResult.type === "ecg" ? Activity : FlaskConical;
  return (
    <section aria-labelledby="rail-result-heading" className="dash-card rail-result">
      <div className="section-heading"><h2 id="rail-result-heading">Latest result</h2><Link className="text-link" href="/results">See all</Link></div>
      <Link className="rail-result-body" href={`/results/${latestResult.id}`}>
        <span aria-hidden="true" className="rail-result-icon"><ResultIcon size={19} /></span>
        <span className="rail-result-copy"><strong>{latestResult.title}</strong><small>{formatResultDate(latestResult.date)}</small></span>
        <ResultStatusPill status={latestResult.status} />
      </Link>
      <p className="rail-result-summary">{latestResult.summary}</p>
    </section>
  );
}
