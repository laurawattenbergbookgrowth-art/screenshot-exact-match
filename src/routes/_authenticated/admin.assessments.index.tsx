import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Empty, ErrorNote, Loading, PageTitle, Panel } from "@/components/portal/ui";
import { StatusBadge } from "@/components/portal/StatusBadge";
import { SelectField } from "@/components/site/form";
import { formatDate } from "@/lib/site";

export const Route = createFileRoute("/_authenticated/admin/assessments/")({ component: AdminAssessments });

function AdminAssessments() {
  const [status, setStatus] = useState("all");
  const q = useQuery({
    queryKey: ["admin", "assessments", status],
    queryFn: async () => {
      let qq = supabase.from("assessment_requests").select("id, book_title, full_name, email, target_name, status, results_shared, created_at").order("created_at", { ascending: false });
      if (status !== "all") qq = qq.eq("status", status as "submitted");
      const { data, error } = await qq;
      if (error) throw error;
      return data;
    },
  });
  return (
    <>
      <PageTitle title="Assessments" description="Submission-readiness assessment requests." actions={<div className="w-48"><SelectField id="st" value={status} onChange={setStatus} options={[{ value: "all", label: "All statuses" }, { value: "submitted", label: "Submitted" }, { value: "in_review", label: "In review" }, { value: "completed", label: "Completed" }, { value: "closed", label: "Closed" }]} /></div>} />
      <Panel>
        {q.isLoading ? <Loading /> : q.error ? <ErrorNote /> : !q.data?.length ? <Empty>No assessment requests.</Empty> : (
          <table className="w-full text-sm">
            <thead><tr className="border-b border-border text-left text-[0.68rem] uppercase tracking-wider text-muted-foreground"><th className="py-2 pr-3">Book</th><th className="py-2 pr-3">Author</th><th className="py-2 pr-3">Target</th><th className="py-2 pr-3">Submitted</th><th className="py-2 pr-3">Shared</th><th className="py-2">Status</th></tr></thead>
            <tbody className="divide-y divide-border">
              {q.data.map((a) => (
                <tr key={a.id} className="hover:bg-ivory">
                  <td className="py-3 pr-3"><Link to="/admin/assessments/$id" params={{ id: a.id }} className="font-semibold text-navy underline-offset-4 hover:underline">{a.book_title}</Link></td>
                  <td className="py-3 pr-3">{a.full_name}<br /><span className="text-xs text-muted-foreground">{a.email}</span></td>
                  <td className="py-3 pr-3">{a.target_name}</td><td className="py-3 pr-3">{formatDate(a.created_at)}</td><td className="py-3 pr-3">{a.results_shared ? "Yes" : "No"}</td><td className="py-3"><StatusBadge status={a.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Panel>
    </>
  );
}
