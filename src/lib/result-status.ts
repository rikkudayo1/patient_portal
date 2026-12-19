import type { ReportStatus } from "@/lib/api/types";

export type ResultStatus = ReportStatus | "COMPLETED";
export type StatusTone = "green" | "amber" | "blue" | "neutral";

export const resultStatusDisplay: Record<ResultStatus, { label: string; tone: StatusTone }> = {
  APPROVED: { label: "Reviewed", tone: "green" },
  COMPLETED: { label: "Completed", tone: "blue" },
  REFERRED: { label: "Referred", tone: "amber" },
  NEEDS_RETAKE: { label: "Repeat test", tone: "amber" },
  REJECTED: { label: "Repeat test", tone: "amber" },
  PENDING_REVIEW: { label: "Awaiting review", tone: "neutral" },
};

/** The doctor asked for something more: a specialist visit or another test. */
export function needsFollowUp(status: ResultStatus) {
  return resultStatusDisplay[status].tone === "amber";
}

/** Results a doctor has signed off on (or lab results, which have no review step). */
export function isReleased(status: ResultStatus) {
  return status !== "PENDING_REVIEW";
}
