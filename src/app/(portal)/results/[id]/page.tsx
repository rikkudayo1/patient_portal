import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Activity, ArrowLeft, CalendarDays, Clock3, Download, FlaskConical, HeartPulse, Hospital, MapPin, MessageSquareText, Stethoscope, UserRound } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import MotionReveal from "@/components/MotionReveal";
import ResultStatusPill from "@/components/ResultStatusPill";
import EcgMeasurements from "@/components/EcgMeasurements";
import CardSkeleton from "@/components/CardSkeleton";
import { getMyResult } from "@/lib/patient-data";
import { formatResultDate, getAppointment, type EcgDetail, type MedicalResult } from "@/lib/portal-data";

export const metadata: Metadata = { title: "Test report" };

export default function ResultDetailPage({ params }: PageProps<"/results/[id]">) {
  return (
    <div className="page-stack result-detail-page">
      <PageHeader backHref="/results" title="Report Details" />
      <Suspense fallback={<CardSkeleton count={3} />}><ResultDetail params={params} /></Suspense>
    </div>
  );
}

async function ResultDetail({ params }: Pick<PageProps<"/results/[id]">, "params">) {
  const { id } = await params;
  const result = await getMyResult(id);
  if (!result) notFound();

  const Icon = result.type === "ecg" ? Activity : FlaskConical;
  const appointment = result.appointmentId ? getAppointment(result.appointmentId) : undefined;

  return (
    <>
      <MotionReveal><section className="result-detail-hero">
        <span className="result-detail-icon"><Icon aria-hidden="true" size={31} /></span>
        <ResultStatusPill status={result.status} />
        <p className="eyebrow">TEST REPORT</p>
        <h1>{result.title}</h1>
        <p className="result-detail-date">{formatResultDate(result.date)}</p>
      </section></MotionReveal>

      {result.ecg ? <EcgSections ecg={result.ecg} result={result} /> : (
        <MotionReveal delay={0.06}><section aria-labelledby="report-summary-heading" className="report-content-card">
          <p className="eyebrow">REPORT SUMMARY</p>
          <h2 id="report-summary-heading">{result.summary}</h2>
          <p>{result.detail}</p>
        </section></MotionReveal>
      )}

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
    </>
  );
}

function EcgSections({ ecg, result }: { ecg: EcgDetail; result: MedicalResult }) {
  if (!ecg.released) {
    return (
      <MotionReveal delay={0.06}><section aria-labelledby="awaiting-heading" className="report-content-card awaiting-review-card">
        <span className="awaiting-review-icon"><Clock3 aria-hidden="true" size={22} /></span>
        <div>
          <h2 id="awaiting-heading">Awaiting doctor review</h2>
          <p>Your ECG was recorded and is waiting for a doctor to review it. Your results will appear here once that’s done. We’ll contact you sooner if anything needs attention.</p>
        </div>
      </section></MotionReveal>
    );
  }

  const referralVisit = ecg.referralAppointmentId ? getAppointment(ecg.referralAppointmentId) : undefined;
  const nextStepTone = result.status === "APPROVED" ? "calm" : "attention";

  return (
    <>
      <MotionReveal delay={0.06}><section aria-labelledby="report-summary-heading" className="report-content-card">
        <p className="eyebrow">WHAT THIS MEANS</p>
        <h2 id="report-summary-heading">{result.summary}</h2>
        {ecg.rhythm && <p className="ecg-rhythm"><HeartPulse aria-hidden="true" size={16} /> Heart rhythm: <strong>{ecg.rhythm}</strong></p>}
      </section></MotionReveal>

      {(ecg.recommendedAction || ecg.referralDestination) && (
        <MotionReveal delay={0.08}><section aria-labelledby="next-step-heading" className={`next-step-card next-step-${nextStepTone}`}>
          <p className="eyebrow">NEXT STEP</p>
          <h2 id="next-step-heading">{ecg.recommendedAction ?? "Follow your care team’s advice."}</h2>
          {ecg.referralDestination && <p className="next-step-detail"><Hospital aria-hidden="true" size={16} /> Referred to <strong>{ecg.referralDestination}</strong></p>}
          {referralVisit && <p className="next-step-detail"><CalendarDays aria-hidden="true" size={16} /> Appointment: <Link href={`/appointments/${referralVisit.id}`}>{referralVisit.date}, {referralVisit.time}</Link></p>}
        </section></MotionReveal>
      )}

      {(ecg.doctorNote || ecg.reviewedBy) && (
        <MotionReveal delay={0.1}><section aria-labelledby="doctor-review-heading" className="report-content-card doctor-review-card">
          <p className="eyebrow">DOCTOR’S REVIEW</p>
          {ecg.reviewedBy && (
            <div className="doctor-review-by">
              <span className="related-visit-icon"><Stethoscope aria-hidden="true" size={18} /></span>
              <div><strong id="doctor-review-heading">{ecg.reviewedBy}</strong>{ecg.reviewedAt && <span>Reviewed {formatReviewDate(ecg.reviewedAt)}</span>}</div>
            </div>
          )}
          {ecg.doctorNote && <blockquote className="doctor-note"><MessageSquareText aria-hidden="true" size={16} /><p>{ecg.doctorNote}</p></blockquote>}
        </section></MotionReveal>
      )}

      {ecg.measurements.length > 0 && (
        <MotionReveal delay={0.12}><EcgMeasurements measurements={ecg.measurements} /></MotionReveal>
      )}

      <MotionReveal delay={0.14}><section aria-label="Report file" className="report-download">
        <button aria-describedby="report-download-note" className="card-action" disabled type="button"><Download aria-hidden="true" size={15} /> Download PDF report</button>
        <small id="report-download-note">PDF download will be available once the portal connects to the clinic system.</small>
      </section></MotionReveal>
    </>
  );
}

function formatReviewDate(value: string) {
  return new Date(value).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "Asia/Bangkok" });
}
