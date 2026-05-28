import { notFound } from "next/navigation";
import { getServiceSupabase } from "@/lib/supabase/server";
import { Lock } from "lucide-react";
import ClientReportPage from "./ClientReportPage";

export async function generateMetadata({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const supabase = getServiceSupabase();
  const { data: candidates } = await supabase.from("candidates").select("name, job_applied, extracted_data");
  const candidate = candidates?.find((c: any) => c.extracted_data?._reportShareToken === token);
  if (!candidate) return { title: "Interview Report — KadelLabs" };
  return {
    title: `Candidate Report — ${candidate.job_applied} | KadelLabs`,
    description: `Interview evaluation report for ${candidate.job_applied} position`,
    robots: "noindex, nofollow",
  };
}

export default async function CandidateReportPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const supabase = getServiceSupabase();

  const { data: allCandidates, error } = await supabase.from("candidates").select("*");
  const candidate = allCandidates?.find((c: any) => c.extracted_data?._reportShareToken === token);

  if (error || !candidate) notFound();

  // Check expiry
  const expiresAt = candidate.extracted_data?._reportShareExpiresAt;
  if (expiresAt && new Date(expiresAt) < new Date()) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", backgroundColor: "#f0f4ff", fontFamily: "'Inter', sans-serif" }}>
        <div style={{ textAlign: "center", padding: "3rem", maxWidth: "400px" }}>
          <Lock size={48} color="#94a3b8" style={{ margin: "0 auto 1rem" }} />
          <h2 style={{ color: "#0E2D7B", fontWeight: 800, marginBottom: "0.5rem" }}>Report Link Expired</h2>
          <p style={{ color: "#64748b", fontSize: "0.9rem" }}>This report link has expired. Please contact the hiring team for a new link.</p>
        </div>
      </div>
    );
  }

  // Pass full candidate data to the interactive client component
  return <ClientReportPage candidate={candidate} />;
}
