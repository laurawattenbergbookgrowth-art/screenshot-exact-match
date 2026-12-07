import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Empty, ErrorNote, Loading, PageTitle, Panel } from "@/components/portal/ui";
import { StatusBadge } from "@/components/portal/StatusBadge";
import { formatDate } from "@/lib/site";

export const Route = createFileRoute("/_authenticated/portal/assessments/")({ component: AssessmentsList });

function AssessmentsList() {
  const { user } = useAuth();
  const q = useQuery({
    queryKey: ["portal", "assessments", user?.id],
    enabled: Boolean(user),
    queryFn: async () => {
      const { data, error } = await supabase.from("assessment_requests").select("id, book_title, target_name, status, results_shared, created_at").eq("user_id", user!.id).order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
  return (
    <>
      <PageTitle title="Assessments" description="Your submission-readiness assessment requests and results." actions={<Button asChild variant="gold"><Link to="/free-assessment">New assessment</Link></Button>} />
      <Panel>
        {q.isLoading ? <Loading /> : q.error ? <ErrorNote /> : !q.data?.length ? <Empty>You haven't requested an assessment yet.</Empty> : (
          <ul className="divide-y divide-border">
            {q.data.map((a) => (
              <li key={a.id}>
                <Link to="/portal/assessments/$id" params={{ id: a.id }} className="flex flex-wrap items-center justify-between gap-3 py-4 hover:bg-ivory">
                  <div>
                    <p className="font-display text-2xl text-navy">{a.book_title}</p>
                    <p className="text-xs text-muted-foreground">Compared against {a.target_name ?? "Not provided"} · submitted {formatDate(a.created_at)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {a.results_shared && <span className="text-xs font-semibold text-success">Results ready</span>}
                    <StatusBadge status={a.status} />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </>
  );
}
