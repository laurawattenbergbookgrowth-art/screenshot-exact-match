import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { ErrorNote, Loading, PageTitle, Panel, Empty } from "@/components/portal/ui";
import { StatusBadge } from "@/components/portal/StatusBadge";
import { Notice } from "@/components/site/blocks";
import { formatDate } from "@/lib/site";

export const Route = createFileRoute("/_authenticated/admin/")({ component: AdminHome });

function AdminHome() {
  const q = useQuery({
    queryKey: ["admin", "overview"],
    queryFn: async () => {
      const c = (t: "profiles" | "assessment_requests" | "research_requests" | "specialist_requests" | "contact_enquiries" | "author_feedback" | "featured_authors", f?: [string, string]) => {
        let qq = supabase.from(t).select("id", { count: "exact", head: true });
        if (f) qq = qq.eq(f[0], f[1]);
        return qq.then((r) => r.count ?? 0);
      };
      const [clients, newAssess, research, intros, enquiries, feedback, awaiting, recent] = await Promise.all([
        c("profiles"), c("assessment_requests", ["status", "submitted"]), c("research_requests", ["status", "requested"]), c("specialist_requests", ["status", "new"]),
        c("contact_enquiries", ["status", "new"]), c("author_feedback", ["status", "new"]), c("featured_authors", ["verification_status", "awaiting_verification"]),
        supabase.from("assessment_requests").select("id, book_title, full_name, status, created_at").order("created_at", { ascending: false }).limit(6),
      ]);
      return { clients, newAssess, research, intros, enquiries, feedback, awaiting, recent: recent.data ?? [] };
    },
  });
  if (q.isLoading) return <Loading />;
  if (q.error || !q.data) return <ErrorNote />;
  const d = q.data;
  const cards = [
    { label: "Registered clients", v: d.clients, to: "/admin/clients" as const },
    { label: "New assessment requests", v: d.newAssess, to: "/admin/assessments" as const },
    { label: "New research requests", v: d.research, to: "/admin/research" as const },
    { label: "New introduction requests", v: d.intros, to: "/admin/specialists" as const },
    { label: "New contact enquiries", v: d.enquiries, to: "/admin/enquiries" as const },
    { label: "New author feedback", v: d.feedback, to: "/admin/feedback" as const },
  ];
  return (
    <>
      <PageTitle title="Dashboard" description="An overview of client work and website content." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((c) => (
          <Link key={c.label} to={c.to} className="card-lift border border-border bg-card p-5">
            <p className="font-display text-5xl text-navy">{c.v}</p>
            <p className="mt-1 text-xs font-bold uppercase tracking-wider text-muted-foreground">{c.label}</p>
          </Link>
        ))}
      </div>
      {d.awaiting > 0 && (
        <Notice className="mt-6">
          {d.awaiting} featured author record(s) are awaiting verification and are hidden from the website. <Link to="/admin/content/$section" params={{ section: "featured-authors" }} className="font-semibold underline">Review records</Link>
        </Notice>
      )}
      <Panel title="Latest assessment requests" className="mt-6">
        {d.recent.length === 0 ? <Empty>No assessment requests yet.</Empty> : (
          <ul className="divide-y divide-border">
            {d.recent.map((a) => (
              <li key={a.id}><Link to="/admin/assessments/$id" params={{ id: a.id }} className="flex items-center justify-between gap-3 py-3 hover:bg-ivory"><span><span className="font-semibold text-navy">{a.book_title}</span> <span className="text-sm text-muted-foreground">· {a.full_name} · {formatDate(a.created_at)}</span></span><StatusBadge status={a.status} /></Link></li>
            ))}
          </ul>
        )}
      </Panel>
    </>
  );
}
