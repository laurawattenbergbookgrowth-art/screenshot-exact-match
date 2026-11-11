import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Empty, ErrorNote, Loading, PageTitle, Panel } from "@/components/portal/ui";

export const Route = createFileRoute("/_authenticated/admin/messages")({ component: AdminMessages });

function AdminMessages() {
  const q = useQuery({
    queryKey: ["admin", "messages"],
    queryFn: async () => {
      const [{ data: msgs, error }, { data: profiles }] = await Promise.all([
        supabase.from("messages").select("client_id, body, from_admin, created_at").order("created_at", { ascending: false }).limit(500),
        supabase.from("profiles").select("id, full_name, email"),
      ]);
      if (error) throw error;
      const seen = new Map<string, { client_id: string; body: string; from_admin: boolean; created_at: string }>();
      for (const m of msgs ?? []) if (!seen.has(m.client_id)) seen.set(m.client_id, m);
      return [...seen.values()].map((m) => ({ ...m, profile: profiles?.find((p) => p.id === m.client_id) }));
    },
  });
  return (
    <>
      <PageTitle title="Messages" description="Latest conversation with each client. Open a client to reply." />
      <Panel>
        {q.isLoading ? <Loading /> : q.error ? <ErrorNote /> : !q.data?.length ? <Empty>No messages yet.</Empty> : (
          <ul className="divide-y divide-border">
            {q.data.map((t) => (
              <li key={t.client_id}>
                <Link to="/admin/clients/$id" params={{ id: t.client_id }} className="flex items-start justify-between gap-4 py-3 hover:bg-ivory">
                  <div className="min-w-0"><p className="font-semibold text-navy">{t.profile?.full_name || t.profile?.email || "Client"}</p><p className="truncate text-sm text-muted-foreground">{t.from_admin ? "You: " : ""}{t.body}</p></div>
                  <span className="shrink-0 text-xs text-muted-foreground">{new Date(t.created_at).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}{!t.from_admin && <span className="ml-2 font-bold text-gold">Awaiting reply</span>}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </>
  );
}
