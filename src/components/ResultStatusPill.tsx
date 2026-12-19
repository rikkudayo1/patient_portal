import { AlertTriangle, Check, Clock3, FileCheck2 } from "lucide-react";
import { resultStatusDisplay, type ResultStatus } from "@/lib/result-status";

const icons = { green: Check, amber: AlertTriangle, blue: FileCheck2, neutral: Clock3 };

export default function ResultStatusPill({ status }: { status: ResultStatus }) {
  const { label, tone } = resultStatusDisplay[status];
  const Icon = icons[tone];
  return <span className={`status-pill status-${tone}`}><Icon aria-hidden="true" size={13} /> {label}</span>;
}
