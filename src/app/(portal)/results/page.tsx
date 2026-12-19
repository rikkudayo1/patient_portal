import { Suspense } from "react";
import type { Metadata } from "next";
import { FileCheck2 } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import CardSkeleton from "@/components/CardSkeleton";
import ResultsBrowser from "@/components/ResultsBrowser";
import { getMyResults } from "@/lib/patient-data";
import PageBanner from "@/components/PageBanner";

export const metadata: Metadata = { title: "Test results" };

export default function ResultsPage() {
  return (
    <div className="page-stack results-page">
      <PageHeader backHref="/" titleAs="p" title="Test results" />
      <PageBanner Icon={FileCheck2} text="Your ECG and blood test reports. ECG findings appear once a doctor has reviewed them." title="Test results" />
      <Suspense fallback={<CardSkeleton count={3} />}><MyResults /></Suspense>
    </div>
  );
}

async function MyResults() {
  return <ResultsBrowser results={await getMyResults()} />;
}
