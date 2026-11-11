import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ClipboardCheck, Search, Users } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Empty, ErrorNote, Loading, PageTitle, Panel } from "@/components/portal/ui";
import { ProgressSteps, StatusBadge } from "@/components/portal/StatusBadge";
import { formatDate } from "@/lib/site";

export const Route = createFileRoute("/_authenticated/portal/")({ component: PortalHome });

function PortalHome() {
  const { user } = useAuth();
  const q = useQuery({
    queryKey: ["portal", "overview", user?.id],
    enabled: Boolean(user),
    queryFn: async () => {
      const uid = user!.id;
      const [profile, assessments, research, intros, notes] = await Promise.all([
        supabase.from("profiles").select("full_name").eq("id", uid).maybeSingle(),
        supabase.from("assessment_requests").select("id, book_title, status, results_shared, created_at").eq("user_id", uid).order("created_at", { ascending: false }),
        supabase.from("research_requests").select("id, book_title, status, created_at").eq("user_id", uid).order("created_at", { ascending: false }),
        supabase.from("specialist_requests").select("id, service, status, created_at").eq("user_id", uid).order("created_at", { ascending: false }),
        supabase.from("notifications").select("id, title, body, link, is_read, created_at").eq("user_id", uid).order("created_at", { ascending: false }).limit(5),
      ]);
      const err = assessments.error ?? research.error ?? intros.error ?? notes.error;
      if (err) throw err;
      return { name: profile.data?.full_name, assessments: assessments.data ?? [], research: research.data ?? [], intros: intros.data ?? [], notes: notes.data ?? [] };
    },
  });
  if (q.isLoading) return <Loading />;
  if (q.error || !q.data) return <ErrorNote />;
  const d = q.data;
  return (
    <>
      <PageTitle title={`Welcome${d.name ? `, ${d.name.split(" ")[0]}` : ""}`} description="Follow your projects, read results and keep everything about your book in one private place." />
      <div className="grid gap-4 md:grid-cols-3">
        {[
          { icon: ClipboardCheck, t: "Free assessment", d: "Check your materials against a guideline.", to: "/free-assessment" as const, cta: "Request assessment" },
          { icon: Search, t: "Agent research", d: "Paid, tailored research shortlist.", to: "/portal/requests" as const, cta: "Request research" },
          { icon: Users, t: "Specialist introduction", d: "Free introduction to an independent specialist.", to: "/portal/requests" as const, cta: "Request introduction" },
        ].map((c) => (
          <div key={c.t} className="border border-border bg-card p-5">
            <c.icon className="size-6 text-gold" strokeWidth={1.5} />
            <h3 className="mt-3 text-2xl text-navy">{c.t}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{c.d}</p>
            <Button asChild size="sm" variant="navy" className="mt-4"><Link to={c.to}>{c.cta}</Link></Button>
          </div>
        ))}
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <Panel title="Project progress">
          {d.assessments.length + d.research.length + d.intros.length === 0 ? (
            <Empty>No projects yet. Start with a free assessment.</Empty>
          ) : (
            <ul className="divide-y divide-border">
              {d.assessments.map((a) => (
                <li key={a.id} className="py-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Link to="/portal/assessments/$id" params={{ id: a.id }} className="font-semibold text-navy hover:underline">Assessment · {a.book_title}</Link>
                    <StatusBadge status={a.status} />
                  </div>
                  <div className="mt-3"><ProgressSteps steps={["submitted", "in_review", "completed"]} current={a.status === "closed" ? "completed" : a.status} /></div>
                </li>
              ))}
              {d.research.map((r) => (
                <li key={r.id} className="py-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Link to="/portal/requests" className="font-semibold text-navy hover:underline">Agent research · {r.book_title}</Link>
                    <StatusBadge status={r.status} />
                  </div>
                  <div className="mt-3"><ProgressSteps steps={["requested", "quoted", "in_progress", "delivered"]} current={r.status === "closed" ? "delivered" : r.status} /></div>
                </li>
              ))}
              {d.intros.map((s) => (
                <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 py-4">
                  <Link to="/portal/requests" className="font-semibold text-navy hover:underline">Introduction · {s.service}</Link>
                  <StatusBadge status={s.status} />
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <Panel title="Recent notifications" actions={<Link to="/portal/notifications" className="text-xs font-semibold text-gold hover:underline">View all</Link>}>
          {d.notes.length === 0 ? <Empty>No notifications yet.</Empty> : (
            <ul className="space-y-4">
              {d.notes.map((n) => (
                <li key={n.id} className="border-l-2 border-gold/60 pl-3">
                  <p className="text-sm font-semibold text-navy">{n.title}</p>
                  {n.body && <p className="text-xs text-muted-foreground">{n.body}</p>}
                  <p className="mt-1 text-[0.65rem] uppercase tracking-wider text-muted-foreground">{formatDate(n.created_at)}</p>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </>
  );
}
