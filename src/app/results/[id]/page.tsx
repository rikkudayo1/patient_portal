import Link from "next/link";
import { Activity, ArrowLeft, CalendarDays, Check, FlaskConical, MapPin, UserRound } from "lucide-react";
import { notFound } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import { formatResultDate, getAppointment, getResult, results } from "@/lib/portal-data";
import MotionReveal from "@/components/MotionReveal";

export function generateStaticParams() {
  return results.map(({ id }) => ({ id }));
}

export default async function ResultDetailPage({ params }: PageProps<"/results/[id]">) {
  const { id } = await params;
  const result = getResult(id);
  if (!result) notFound();

  const Icon = result.type === "ecg" ? Activity : FlaskConical;
  const appointment = result.appointmentId ? getAppointment(result.appointmentId) : undefined;

  return (
    <div className="page-stack result-detail-page">
      <PageHeader backHref="/results" title="Report Details" />
      <MotionReveal><section className="result-detail-hero">
        <span className="result-detail-icon"><Icon aria-hidden="true" size={31} /></span>
        <span className="status-pill status-green"><Check aria-hidden="true" size={13} /> {result.status}</span>
        <p className="eyebrow">TEST REPORT</p>
        <h1>{result.title}</h1>
        <p className="result-detail-date">{formatResultDate(result.date)}</p>
      </section></MotionReveal>

      <MotionReveal delay={0.06}><section aria-labelledby="report-summary-heading" className="report-content-card">
        <p className="eyebrow">REPORT SUMMARY</p>
        <h2 id="report-summary-heading">{result.summary}</h2>
        <p>{result.detail}</p>
      </section></MotionReveal>

      {appointment && (
        <MotionReveal delay={0.12}><section aria-labelledby="related-visit-heading" className="related-visit-card">
          <div className="section-heading"><h2 id="related-visit-heading">Related appointment</h2></div>
          <div className="related-visit-info">
            <span className="related-visit-icon"><CalendarDays size={19} /></span>
            <div><strong>{appointment.kind}</strong><span>{appointment.date}</span></div>
          </div>
          <div className="related-visit-meta"><span><UserRound size={15} />{appointment.clinician}</span><span><MapPin size={15} />{appointment.location}</span></div>
          <Link className="card-action" href={`/appointments/${appointment.id}`}><ArrowLeft className="related-visit-arrow" size={15} /> View appointment</Link>
        </section></MotionReveal>
      )}
    </div>
  );
}
