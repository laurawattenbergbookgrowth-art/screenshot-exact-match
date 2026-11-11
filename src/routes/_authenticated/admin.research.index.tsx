import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Empty, ErrorNote, Loading, PageTitle, Panel } from "@/components/portal/ui";
import { StatusBadge } from "@/components/portal/StatusBadge";
import { formatDate } from "@/lib/site";

export const Route = createFileRoute("/_authenticated/admin/research/")({ component: ResearchList });

function ResearchList() {
  const q = useQuery({
    queryKey: ["admin", "research"],
    queryFn: async () => {
      const { data, error } = await supabase.from("research_requests").select("id, user_id, book_title, genre, word_count, status, created_at").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
  return (
    <>
      <PageTitle title="Literary-agent research" description="Paid research requests: scope, quotations, potential agents and deliverables." />
      <Panel>
        {q.isLoading ? <Loading /> : q.error ? <ErrorNote /> : !q.data?.length ? <Empty>No research requests yet.</Empty> : (
          <ul className="divide-y divide-border">
            {q.data.map((r) => (
              <li key={r.id}><Link to="/admin/research/$id" params={{ id: r.id }} className="flex items-center justify-between gap-3 py-3 hover:bg-ivory"><span><span className="font-semibold text-navy">{r.book_title}</span> <span className="text-sm text-muted-foreground">· {r.genre} · {r.word_count?.toLocaleString()} words · {formatDate(r.created_at)}</span></span><StatusBadge status={r.status} /></Link></li>
            ))}
          </ul>
        )}
      </Panel>
    </>
  );
}
