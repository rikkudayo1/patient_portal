import Link from "next/link";
import { Activity, ArrowRight, CalendarDays, Check, FileCheck2, FileText, FlaskConical, HeartPulse, Lightbulb, MapPin, UserRound } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import MotionReveal from "@/components/MotionReveal";
import { MotionGroup, MotionItem } from "@/components/MotionGroup";
import { appointments, formatResultDate, sortAppointmentsByDate, sortResultsNewestFirst } from "@/lib/portal-data";

const nextAppointment = sortAppointmentsByDate(appointments.filter((appointment) => appointment.status === "Upcoming"))[0];
const latestResult = sortResultsNewestFirst()[0];
const shortcuts = [
  { href: "/appointments", label: "My Appointments", detail: "Manage your visits", Icon: CalendarDays },
  { href: "/results", label: "My Results", detail: "Review test reports", Icon: FileCheck2 },
  { href: "/records", label: "Medical Records", detail: "Your visit history", Icon: FileText },
  { href: "/profile", label: "Profile", detail: "Personal details", Icon: UserRound },
];

export default function Home() {
  const ResultIcon = latestResult?.type === "ecg" ? Activity : FlaskConical;

  return (
    <div className="page-stack home-page">
      <PageHeader showBrand showNotification />
      <MotionReveal className="home-motion-block">
      <section className="welcome-section">
        <div>
          <p className="eyebrow">YOUR PERSONAL HEALTH SPACE</p>
          <h1>Hello,<br />Sarinya <span aria-hidden="true">👋</span></h1>
          <p className="welcome-caption">Your health, our priority.</p>
        </div>
        <div aria-hidden="true" className="welcome-art"><span className="art-orbit art-orbit-one" /><span className="art-orbit art-orbit-two" /><span className="art-heart"><HeartPulse size={68} strokeWidth={1.35} /></span></div>
      </section>
      </MotionReveal>

      <MotionGroup ariaLabel="Your health overview" className="home-overview-grid">
        <MotionItem className="home-motion-item">
        <article className="home-overview-card home-appointment-overview">
          <div className="home-overview-heading"><div><p className="eyebrow">COMING UP</p><h2>Next appointment</h2></div><span className="home-overview-icon"><CalendarDays size={21} /></span></div>
          {nextAppointment ? (
            <>
              <p className="home-appointment-date">{nextAppointment.date}</p>
              <p className="home-appointment-time">{nextAppointment.time}</p>
              <p className="home-appointment-clinic">{nextAppointment.clinic}</p>
              <div className="home-overview-meta"><span><UserRound size={15} />{nextAppointment.clinician}</span><span><MapPin size={15} />{nextAppointment.location}</span></div>
              <Link className="home-overview-action" href={`/appointments/${nextAppointment.id}`}>View appointment <ArrowRight size={16} /></Link>
            </>
          ) : (
            <div className="home-overview-empty"><p>You don’t have an upcoming appointment.</p><Link href="/appointments">See appointment history <ArrowRight size={15} /></Link></div>
          )}
        </article>
        </MotionItem>

        <MotionItem className="home-motion-item">
        <article className="home-overview-card home-result-overview">
          <div className="home-overview-heading"><div><p className="eyebrow">LATEST UPDATE</p><h2>Test result</h2></div><span className="home-overview-icon"><FileCheck2 size={21} /></span></div>
          {latestResult ? (
            <>
              <div className="home-result-status"><span className="status-pill status-green"><Check size={13} />{latestResult.status}</span><span>{formatResultDate(latestResult.date)}</span></div>
              <div className="home-result-title"><ResultIcon aria-hidden="true" size={23} /><h3>{latestResult.title}</h3></div>
              <p className="home-result-summary">{latestResult.summary}</p>
              <Link className="home-overview-action" href={`/results/${latestResult.id}`}>View report <ArrowRight size={16} /></Link>
            </>
          ) : (
            <div className="home-overview-empty"><p>No test results are available yet.</p><Link href="/results">Visit results <ArrowRight size={15} /></Link></div>
          )}
        </article>
        </MotionItem>
      </MotionGroup>

      <MotionGroup className="shortcut-grid" stagger={0.055}>
        {shortcuts.map(({ href, label, detail, Icon }) => (
          <MotionItem className="home-motion-item" key={href}>
            <Link className="shortcut-card" href={href}>
              <span className="shortcut-icon"><Icon aria-hidden="true" size={20} /></span>
              <strong>{label}</strong>
              <span>{detail}</span>
            </Link>
          </MotionItem>
        ))}
      </MotionGroup>

      <MotionReveal className="home-motion-block">
      <section aria-labelledby="health-tip-heading" className="health-tip">
        <span aria-hidden="true" className="tip-icon"><Lightbulb size={19} /></span>
        <div><h2 id="health-tip-heading">Health tip</h2><p>Keep your heart healthy: exercise regularly and manage stress.</p></div>
        <HeartPulse aria-hidden="true" className="tip-decoration" size={54} />
      </section>
      </MotionReveal>
    </div>
  );
}
