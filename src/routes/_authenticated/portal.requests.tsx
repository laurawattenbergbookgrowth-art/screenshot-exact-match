import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ExternalLink } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Empty, ErrorNote, Loading, PageTitle, Panel } from "@/components/portal/ui";
import { ProgressSteps, StatusBadge } from "@/components/portal/StatusBadge";
import { ResearchForm } from "@/routes/agent-research";
import { IntroForm } from "@/routes/specialist-support";
import { Notice } from "@/components/site/blocks";
import { formatDate } from "@/lib/site";

export const Route = createFileRoute("/_authenticated/portal/requests")({ component: RequestsPage });

function RequestsPage() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const q = useQuery({
    queryKey: ["portal", "requests", user?.id],
    enabled: Boolean(user),
    queryFn: async () => {
      const [research, intros, cats] = await Promise.all([
        supabase.from("research_requests").select("*, research_agents(*)").eq("user_id", user!.id).order("created_at", { ascending: false }),
        supabase.from("specialist_requests").select("*").eq("user_id", user!.id).order("created_at", { ascending: false }),
        supabase.from("specialist_categories").select("name").order("sort_order"),
      ]);
      if (research.error) throw research.error;
      return { research: research.data, intros: intros.data ?? [], cats: (cats.data ?? []).map((c) => c.name) };
    },
  });
  const refresh = () => qc.invalidateQueries({ queryKey: ["portal", "requests"] });
  if (q.isLoading) return <Loading />;
  if (q.error || !q.data) return <ErrorNote />;
  return (
    <>
      <PageTitle title="Research & Introductions" description="Request paid literary-agent research or a free independent specialist introduction, and follow progress." />
      <Tabs defaultValue="research">
        <TabsList className="mb-6"><TabsTrigger value="research">Literary-agent research</TabsTrigger><TabsTrigger value="intros">Specialist introductions</TabsTrigger></TabsList>
        <TabsContent value="research" className="space-y-6">
          <Panel title="My research requests">
            {q.data.research.length === 0 ? <Empty>No research requests yet.</Empty> : (
              <ul className="space-y-5">
                {q.data.research.map((r) => (
                  <li key={r.id} className="border border-border p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2"><p className="font-display text-2xl text-navy">{r.book_title}</p><StatusBadge status={r.status} /></div>
                    <p className="text-xs text-muted-foreground">Requested {formatDate(r.created_at)}</p>
                    <div className="mt-4"><ProgressSteps steps={["requested", "quoted", "in_progress", "delivered"]} current={r.status === "closed" ? "delivered" : r.status} /></div>
                    {r.deliverable_summary && <p className="mt-4 whitespace-pre-line bg-secondary p-4 text-sm">{r.deliverable_summary}</p>}
                    {r.research_agents && r.research_agents.length > 0 && (
                      <div className="mt-4">
                        <p className="eyebrow">Researched agents</p>
                        <ul className="mt-2 divide-y divide-border">
                          {r.research_agents.sort((x, y) => x.sort_order - y.sort_order).map((g) => (
                            <li key={g.id} className="py-3 text-sm">
                              <p className="font-semibold text-navy">{g.agent_name}{g.agency && <span className="font-normal text-muted-foreground"> · {g.agency}</span>}</p>
                              {g.fit_notes && <p className="mt-1 text-muted-foreground">{g.fit_notes}</p>}
                              <div className="mt-1 flex gap-4">
                                {g.website_url && <a href={g.website_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 underline">Website <ExternalLink className="size-3" /></a>}
                                {g.guidelines_url && <a href={g.guidelines_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 underline">Guidelines <ExternalLink className="size-3" /></a>}
                              </div>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Panel>
          <Notice>Literary-agent research is a separate paid service. You'll receive a quotation in Quotes & Invoices before any work begins. Payment is never a payment to an agent.</Notice>
          <ResearchForm onDone={refresh} />
        </TabsContent>
        <TabsContent value="intros" className="space-y-6">
          <Panel title="My introduction requests">
            {q.data.intros.length === 0 ? <Empty>No introduction requests yet.</Empty> : (
              <ul className="divide-y divide-border">
                {q.data.intros.map((s) => (
                  <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                    <div><p className="font-semibold text-navy">{s.service}</p><p className="text-xs text-muted-foreground">{s.book_title ?? ""} · {formatDate(s.created_at)}</p></div>
                    <StatusBadge status={s.status} />
                  </li>
                ))}
              </ul>
            )}
          </Panel>
          <Notice>Introductions are free. Specialists are independent, set their own fees and agree any paid work directly with you.</Notice>
          <IntroForm categories={q.data.cats} />
        </TabsContent>
      </Tabs>
    </>
  );
}
