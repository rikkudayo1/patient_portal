import Link from "next/link";
import { ArrowRight, CalendarDays, FileText, MapPin } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import ResultsList from "@/components/ResultsList";
import SectionHeading from "@/components/SectionHeading";
import { appointments, sortAppointmentsByDate, sortResultsNewestFirst } from "@/lib/portal-data";

const pastAppointments = sortAppointmentsByDate(
  appointments.filter((appointment) => appointment.status === "Past"),
  "descending",
);
const medicalResults = sortResultsNewestFirst();

export default function MedicalRecordsPage() {
  return (
    <div className="page-stack">
      <PageHeader backHref="/" title="Medical Records" />
      <div className="page-intro">
        <span className="intro-icon"><FileText aria-hidden="true" size={20} /></span>
        <div><p className="eyebrow">YOUR HEALTH HISTORY</p><h1>Medical records</h1><p>Past visits and test reports in one place.</p></div>
      </div>

      <section aria-label="Test results" className="medical-records-section">
        <SectionHeading title="Test results" action={<Link className="text-link" href="/results">All results <ArrowRight aria-hidden="true" size={15} /></Link>} />
        {medicalResults.length > 0
          ? <ResultsList items={medicalResults} showAppointment />
          : <div className="empty-results"><FileText aria-hidden="true" size={22} /><p>No test results are available yet.</p></div>}
      </section>

      <section aria-label="Past visits" className="medical-records-section">
        <SectionHeading title="Past visits" action={<Link className="text-link" href="/appointments">Appointments <ArrowRight aria-hidden="true" size={15} /></Link>} />
        {pastAppointments.length > 0 ? (
          <div className="medical-record-visits">
            {pastAppointments.map((appointment) => (
              <article className="appointment-card" key={appointment.id}>
                <div className="appointment-card-top">
                  <div className="appointment-date"><CalendarDays aria-hidden="true" size={16} />{appointment.date}</div>
                  <span className="status-pill status-neutral">Past visit</span>
                </div>
                <h2>{appointment.time}</h2>
                <p className="appointment-kind">{appointment.kind}</p>
                <div className="appointment-meta"><span>{appointment.clinician}</span><span><MapPin aria-hidden="true" size={15} />{appointment.location}</span></div>
                <Link className="card-action" href={`/appointments/${appointment.id}`}>View visit details <ArrowRight aria-hidden="true" size={16} /></Link>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-results"><CalendarDays aria-hidden="true" size={22} /><p>There are no past visits yet.</p></div>
        )}
      </section>
    </div>
  );
}
