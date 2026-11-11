import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Empty, ErrorNote, Loading, PageTitle, Panel } from "@/components/portal/ui";
import { formatDate } from "@/lib/site";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/portal/notifications")({ component: NotificationsPage });

function NotificationsPage() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const q = useQuery({
    queryKey: ["portal", "notifications", user?.id],
    enabled: Boolean(user),
    queryFn: async () => {
      const { data, error } = await supabase.from("notifications").select("*").eq("user_id", user!.id).order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
  async function markAll() {
    if (!user) return;
    await supabase.from("notifications").update({ is_read: true }).eq("user_id", user.id).eq("is_read", false);
    qc.invalidateQueries({ queryKey: ["portal"] });
  }
  async function markOne(id: string) {
    await supabase.from("notifications").update({ is_read: true }).eq("id", id);
    qc.invalidateQueries({ queryKey: ["portal"] });
  }
  return (
    <>
      <PageTitle title="Notifications" description="Updates about your assessments, research, introductions, messages and quotations." actions={<Button variant="outline" onClick={markAll}>Mark all as read</Button>} />
      <Panel>
        {q.isLoading ? <Loading /> : q.error ? <ErrorNote /> : !q.data?.length ? <Empty>You have no notifications.</Empty> : (
          <ul className="divide-y divide-border">
            {q.data.map((n) => (
              <li key={n.id} className={cn("flex flex-wrap items-start justify-between gap-3 py-4", !n.is_read && "border-l-2 border-gold pl-3")}>
                <div>
                  <p className={cn("text-sm text-navy", !n.is_read && "font-bold")}>{n.title}</p>
                  {n.body && <p className="text-sm text-muted-foreground">{n.body}</p>}
                  <p className="mt-1 text-[0.65rem] uppercase tracking-wider text-muted-foreground">{formatDate(n.created_at)}</p>
                </div>
                <div className="flex gap-2">
                  {n.link && <Button asChild size="sm" variant="outline" onClick={() => markOne(n.id)}><Link to={n.link}>View</Link></Button>}
                  {!n.is_read && <Button size="sm" variant="ghost" onClick={() => markOne(n.id)}>Mark read</Button>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </>
  );
}
