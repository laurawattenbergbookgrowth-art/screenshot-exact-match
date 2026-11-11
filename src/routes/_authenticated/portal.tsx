import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Bell, BookOpen, ClipboardCheck, FileText, LayoutDashboard, MessageSquare, Receipt, Send, UserRound } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute("/_authenticated/portal")({
  head: () => ({ meta: [{ title: "Client Portal | Bravonic Coreteam" }, { name: "robots", content: "noindex" }] }),
  component: PortalLayout,
});

const LINKS = [
  { to: "/portal", label: "Overview", icon: LayoutDashboard, exact: true },
  { to: "/portal/assessments", label: "Assessments", icon: ClipboardCheck },
  { to: "/portal/requests", label: "Research & Introductions", icon: Send },
  { to: "/portal/documents", label: "Documents", icon: FileText },
  { to: "/portal/books", label: "My Books", icon: BookOpen },
  { to: "/portal/messages", label: "Messages", icon: MessageSquare },
  { to: "/portal/billing", label: "Quotes & Invoices", icon: Receipt },
  { to: "/portal/notifications", label: "Notifications", icon: Bell },
  { to: "/portal/profile", label: "Profile", icon: UserRound },
] as const;

function PortalLayout() {
  const { user } = useAuth();
  const { data: unread } = useQuery({
    queryKey: ["portal", "unread", user?.id],
    enabled: Boolean(user),
    queryFn: async () => {
      const { count } = await supabase.from("notifications").select("id", { count: "exact", head: true }).eq("user_id", user!.id).eq("is_read", false);
      return count ?? 0;
    },
  });
  return (
    <div className="bg-secondary/50">
      <div className="container-editorial grid gap-8 py-10 lg:grid-cols-[240px_1fr]">
        <aside className="lg:sticky lg:top-36 lg:self-start">
          <p className="eyebrow">Client portal</p>
          <p className="mt-1 truncate text-sm text-muted-foreground">{user?.email}</p>
          <nav className="mt-5 flex gap-1 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible" aria-label="Portal">
            {LINKS.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                activeOptions={{ exact: "exact" in l }}
                activeProps={{ className: "bg-navy text-navy-foreground" }}
                inactiveProps={{ className: "text-foreground/80 hover:bg-card" }}
                className="flex shrink-0 items-center gap-2.5 px-3 py-2.5 text-sm font-medium transition-colors"
              >
                <l.icon className="size-4" /> {l.label}
                {l.to === "/portal/notifications" && unread ? <span className="ml-auto rounded-full bg-gold px-1.5 text-[0.65rem] font-bold text-gold-foreground">{unread}</span> : null}
              </Link>
            ))}
          </nav>
        </aside>
        <div className="min-w-0"><Outlet /></div>
      </div>
    </div>
  );
}
