import { Suspense } from "react";
import { FileCheck2 } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import CardSkeleton from "@/components/CardSkeleton";
import ResultsBrowser from "@/components/ResultsBrowser";
import { getMyResults } from "@/lib/patient-data";
import MotionReveal from "@/components/MotionReveal";

export default function ResultsPage() {
  return (
    <div className="page-stack results-page">
      <PageHeader backHref="/" title="My Results" />
      <MotionReveal><div className="page-intro">
        <span className="intro-icon"><FileCheck2 size={20} /></span>
        <div><p className="eyebrow">YOUR HEALTH RECORD</p><h1>Test results</h1><p>Reports shared by your care team after a doctor reviews them.</p></div>
      </div></MotionReveal>
      <Suspense fallback={<CardSkeleton count={3} />}><MyResults /></Suspense>
    </div>
  );
}

async function MyResults() {
  return <ResultsBrowser results={await getMyResults()} />;
}
