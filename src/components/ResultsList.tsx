import Link from "next/link";
import { Activity, ArrowRight, Check, FlaskConical } from "lucide-react";
import { formatResultDate, getAppointment, type MedicalResult } from "@/lib/portal-data";
import { MotionGroup, MotionItem } from "@/components/MotionGroup";

export function ResultCard({ result, featured = false, showAppointment = true }: {
  result: MedicalResult;
  featured?: boolean;
  showAppointment?: boolean;
}) {
  const Icon = result.type === "ecg" ? Activity : FlaskConical;
  const appointment = showAppointment && result.appointmentId ? getAppointment(result.appointmentId) : undefined;

  return (
    <article className={`result-card${featured ? " result-card-featured" : ""}`}>
      <div className="result-card-main">
        <div className="result-icon"><Icon aria-hidden="true" size={featured ? 28 : 25} /></div>
        <div className="result-title-wrap">
          <span className="status-pill status-green"><Check aria-hidden="true" size={13} /> {result.status}</span>
          <h2>{result.title}</h2>
          <p>{formatResultDate(result.date)}</p>
        </div>
      </div>
      <p className="result-preview">{result.summary}</p>
      {appointment && <p className="result-appointment">Related visit: <Link href={`/appointments/${appointment.id}`}>{appointment.kind}</Link></p>}
      <Link className="card-action" href={`/results/${result.id}`}>View report <ArrowRight aria-hidden="true" size={16} /></Link>
    </article>
  );
}

export default function ResultsList({ items, showAppointment = false }: {
  items: MedicalResult[];
  showAppointment?: boolean;
}) {
  return (
    <MotionGroup className="results-grid" stagger={0.06}>
      {items.map((result) => <MotionItem className="motion-list-item" key={result.id}><ResultCard result={result} showAppointment={showAppointment} /></MotionItem>)}
    </MotionGroup>
  );
}
