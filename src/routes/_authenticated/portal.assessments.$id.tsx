import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ExternalLink } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Notice } from "@/components/site/blocks";
import { Empty, ErrorNote, Loading, PageTitle, Panel } from "@/components/portal/ui";
import { ProgressSteps, StatusBadge } from "@/components/portal/StatusBadge";
import { DocumentList, DocumentUploader } from "@/components/portal/DocumentList";
import { formatDate, humanize } from "@/lib/site";

export const Route = createFileRoute("/_authenticated/portal/assessments/$id")({ component: AssessmentDetail });

function AssessmentDetail() {
  const { id } = Route.useParams();
  const { user } = useAuth();
  const q = useQuery({
    queryKey: ["portal", "assessment", id],
    queryFn: async () => {
      const [a, results, docs] = await Promise.all([
        supabase.from("assessment_requests").select("*").eq("id", id).maybeSingle(),
        supabase.from("assessment_results").select("*").eq("assessment_id", id).order("sort_order"),
        supabase.from("documents").select("*").eq("assessment_id", id).order("created_at"),
      ]);
      if (a.error) throw a.error;
      return { a: a.data, results: results.data ?? [], docs: docs.data ?? [] };
    },
  });
  if (q.isLoading) return <Loading />;
  if (q.error) return <ErrorNote />;
  const a = q.data?.a;
  if (!a) return <ErrorNote>This assessment could not be found.</ErrorNote>;
  return (
    <>
      <PageTitle title={a.book_title} description={<>Submitted {formatDate(a.created_at)} · <Link to="/portal/assessments" className="underline">All assessments</Link></>} actions={<StatusBadge status={a.status} />} />
      <div className="mb-6 border border-border bg-card p-5"><ProgressSteps steps={["submitted", "in_review", "completed"]} current={a.status === "closed" ? "completed" : a.status} /></div>
      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <Panel title="Assessment results">
            {!a.results_shared ? (
              <Empty>Your results will appear here once the assessment is complete. You'll receive a notification.</Empty>
            ) : (
              <div className="space-y-5">
                {a.summary && <p className="whitespace-pre-line bg-secondary p-4 text-sm leading-relaxed">{a.summary}</p>}
                {q.data!.results.length === 0 ? <Empty>No individual items recorded.</Empty> : (
                  <ul className="space-y-4">
                    {q.data!.results.map((r) => (
                      <li key={r.id} className="border border-border p-4">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div><p className="font-semibold text-navy">{r.requirement}</p>{r.material && <p className="text-xs text-muted-foreground">Material: {r.material}</p>}</div>
                          <StatusBadge status={r.status} />
                        </div>
                        {r.explanation && <p className="mt-3 text-sm leading-relaxed">{r.explanation}</p>}
                        {r.next_step && <p className="mt-2 text-sm"><span className="font-semibold text-gold">Recommended next step: </span>{r.next_step}</p>}
                      </li>
                    ))}
                  </ul>
                )}
                <Notice>This assessment compares your materials with the requirements you provided. It is not a review, approval or endorsement by any literary agent or publisher.</Notice>
                <div className="flex flex-wrap gap-3 text-sm">
                  <Link to="/portal/requests" className="font-semibold text-navy underline">Request a specialist introduction</Link>
                  <Link to="/portal/requests" className="font-semibold text-navy underline">Request literary-agent research</Link>
                </div>
              </div>
            )}
          </Panel>
          <Panel title="Documents">
            <DocumentList docs={q.data!.docs} canDelete />
            {user && <div className="mt-4"><DocumentUploader userId={user.id} assessmentId={a.id} /></div>}
          </Panel>
        </div>
        <Panel title="Request details">
          <dl className="space-y-3 text-sm">
            {[["Genre", a.genre], ["Category", a.category], ["Word count", a.word_count?.toLocaleString()], ["Manuscript", humanize(a.manuscript_status)], ["Publishing goal", a.publishing_goal], ["Agent / publisher", a.target_name], ["Company", a.target_company]].filter(([, v]) => v).map(([k, v]) => (
              <div key={k}><dt className="text-xs uppercase tracking-wider text-muted-foreground">{k}</dt><dd>{v}</dd></div>
            ))}
            {a.guidelines_url && <div><dt className="text-xs uppercase tracking-wider text-muted-foreground">Guidelines</dt><dd><a href={a.guidelines_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 underline">Open link <ExternalLink className="size-3" /></a></dd></div>}
          </dl>
        </Panel>
      </div>
    </>
  );
}
