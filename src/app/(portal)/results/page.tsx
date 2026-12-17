import { Suspense } from "react";
import { FileCheck2 } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import CardSkeleton from "@/components/CardSkeleton";
import ResultsBrowser from "@/components/ResultsBrowser";
import { getMyResults } from "@/lib/patient-data";
import PageBanner from "@/components/PageBanner";

export default function ResultsPage() {
  return (
    <div className="page-stack results-page">
      <PageHeader backHref="/" title="My Results" />
      <PageBanner eyebrow="Your health record" Icon={FileCheck2} text="ECG and blood test reports, shared after a doctor reviews them." title="Test results" tone="mint" />
      <Suspense fallback={<CardSkeleton count={3} />}><MyResults /></Suspense>
    </div>
  );
}

async function MyResults() {
  return <ResultsBrowser results={await getMyResults()} />;
}
