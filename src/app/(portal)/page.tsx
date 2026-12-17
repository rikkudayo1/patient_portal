import { Suspense } from "react";
import Link from "next/link";
import { Activity, ArrowRight, CalendarCheck2, CalendarPlus, ChevronRight, Circle, CircleCheck, FlaskConical, HeartPulse, Stethoscope, Timer, Waves } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import MotionReveal from "@/components/MotionReveal";
import { MotionGroup, MotionItem } from "@/components/MotionGroup";
import ResultStatusPill from "@/components/ResultStatusPill";
import CardSkeleton from "@/components/CardSkeleton";
import HeartTrendChart, { type TrendPoint } from "@/components/HeartTrendChart";
import HomeCalendar from "@/components/HomeCalendar";
import { appointments, formatResultDate, sortAppointmentsByDate, type MedicalResult } from "@/lib/portal-data";
import { getMyResults } from "@/lib/patient-data";
import { getCurrentUser } from "@/lib/session";

const upcomingAppointments = sortAppointmentsByDate(appointments.filter((appointment) => appointment.status === "Upcoming"));

export default function Home() {
  return (
    <div className="page-stack home-page">
      <PageHeader showBrand showNotification />
      <div className="dashboard">
        <div className="dashboard-main">
          <MotionReveal>
            <section className="dashboard-hello">
              <div>
                <p className="eyebrow">YOUR HEALTH DASHBOARD</p>
                <h1>Hello, <Suspense fallback="there"><FirstName /></Suspense></h1>
                <p>Here’s how your heart checks are looking.</p>
              </div>
              <Link className="primary-button" href="/appointments"><CalendarPlus aria-hidden="true" size={17} /> Book appointment</Link>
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
          <MotionReveal><HomeCalendar appointments={upcomingAppointments} /></MotionReveal>

          <MotionReveal delay={0.05}>
            <section aria-labelledby="rail-visits-heading" className="rail-section">
              <div className="section-heading"><h2 id="rail-visits-heading">Upcoming visits</h2><Link className="text-link" href="/appointments">See all</Link></div>
              {upcomingAppointments.length > 0 ? (
                <div className="rail-visit-list">
                  {upcomingAppointments.slice(0, 2).map((appointment) => (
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

          <MotionReveal delay={0.1}>
            <Suspense fallback={<CardSkeleton height={160} />}><LatestResult /></Suspense>
          </MotionReveal>
        </aside>
      </div>
    </div>
  );
}

/** "Friday, December 18, 2026" → "December 18" */
function shortDate(longDate: string) {
  return longDate.replace(/^\w+,\s*/, "").replace(/,\s*\d{4}$/, "");
}

async function FirstName() {
  const user = await getCurrentUser();
  return user.name.split(" ")[0];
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
  const tiles = [
    { label: "Heart rate", value: heartRate?.value ?? "—", unit: "bpm", Icon: HeartPulse, tone: "solid" },
    { label: "Rhythm", value: latest.ecg?.rhythm ?? "Not recorded", unit: "", Icon: Waves, tone: "plain" },
    { label: "QTc", value: qtc?.value ?? "—", unit: "ms", Icon: Timer, tone: qtc?.inRange === false ? "amber" : "mint" },
    { label: "Last ECG", value: formatResultDate(latest.date).replace(/,\s*\d{4}$/, ""), unit: "", Icon: CalendarCheck2, tone: "sky" },
  ];

  return (
    <MotionGroup className="stat-tiles" stagger={0.05}>
      {tiles.map(({ label, value, unit, Icon, tone }) => (
        <MotionItem className="motion-list-item" key={label}>
          <Link className={`stat-tile stat-tile-${tone}`} href={`/results/${latest.id}`}>
            <span aria-hidden="true" className="stat-tile-icon"><Icon size={19} /></span>
            <span className="stat-tile-copy">
              <span className="stat-tile-label">{label}</span>
              <strong className={typeof value === "string" && value.length > 10 ? "stat-tile-value stat-tile-value-text" : "stat-tile-value"}>{value}{unit && <small> {unit}</small>}</strong>
            </span>
          </Link>
        </MotionItem>
      ))}
    </MotionGroup>
  );
}

async function NextSteps() {
  const results = await getMyResults();
  const [latestReviewed] = results.filter((result) => result.ecg?.released);
  const pending = results.filter((result) => result.status === "PENDING_REVIEW");
  const nextVisit = upcomingAppointments[0];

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
