import { createFileRoute, Link, Outlet, redirect, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { BookMarked, Eye, BookOpen, Building2, ClipboardCheck, FileText, Gauge, Image, Inbox, LogOut, MessageSquare, MessagesSquare, Newspaper, Receipt, Search, Settings, Star, Tags, UserSquare, Users, UsersRound } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Logo } from "@/components/site/Logo";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({ meta: [{ title: "Admin Dashboard | Bravonic Coreteam" }, { name: "robots", content: "noindex" }] }),
  beforeLoad: async ({ context }) => {
    const { data } = await supabase.rpc("has_role", { _user_id: context.user.id, _role: "admin" });
    if (!data) throw redirect({ to: "/portal" });
  },
  component: AdminLayout,
});

const GROUPS = [
  { label: "Overview", links: [{ to: "/admin", label: "Dashboard", icon: Gauge, exact: true }] },
  { label: "Clients & work", links: [
    { to: "/admin/clients", label: "Clients", icon: Users },
    { to: "/admin/assessments", label: "Assessments", icon: ClipboardCheck },
    { to: "/admin/research", label: "Agent research", icon: Search },
    { to: "/admin/specialists", label: "Specialist intros", icon: UsersRound },
    { to: "/admin/billing", label: "Quotes & invoices", icon: Receipt },
    { to: "/admin/messages", label: "Messages", icon: MessageSquare },
  ] },
  { label: "Inbox", links: [
    { to: "/admin/enquiries", label: "Contact enquiries", icon: Inbox },
    { to: "/admin/feedback", label: "Author feedback", icon: MessagesSquare },
  ] },
  { label: "Website content", links: [
    { to: "/admin/content/$section", section: "featured-authors", label: "Featured authors", icon: BookMarked },
    { to: "/admin/content/$section", section: "featured-books", label: "Featured authors' books", icon: BookOpen },
    { to: "/admin/content/$section", section: "literary-agents", label: "Agent profiles", icon: UserSquare },
    { to: "/admin/content/$section", section: "publishers", label: "Publisher profiles", icon: Building2 },
    { to: "/admin/content/$section", section: "articles", label: "Articles", icon: Newspaper },
    { to: "/admin/content/$section", section: "categories", label: "Resource categories", icon: Tags },
    { to: "/admin/content/$section", section: "showcase", label: "Our authors & books", icon: BookOpen },
    { to: "/admin/content/$section", section: "testimonials", label: "Testimonials", icon: Star },
    { to: "/admin/testimonials-preview", label: "Review layout preview", icon: Eye },
    { to: "/admin/content/$section", section: "portfolio", label: "Portfolio", icon: Image },
    { to: "/admin/content/$section", section: "team", label: "Team", icon: Users },
    { to: "/admin/content/$section", section: "specialist-categories", label: "Specialist categories", icon: FileText },
    { to: "/admin/settings", label: "Website settings", icon: Settings },
  ] },
] as const;

function AdminLayout() {
  const qc = useQueryClient();
  const navigate = useNavigate();
  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }
  return (
    <div className="min-h-screen bg-secondary/60 lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="bg-navy-deep text-navy-foreground lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto">
        <div className="flex items-center justify-between border-b border-navy-foreground/10 p-4">
          <Logo className="h-14" />
          <span className="eyebrow">Admin</span>
        </div>
        <nav className="flex gap-1 overflow-x-auto p-3 lg:block lg:space-y-5 lg:overflow-visible" aria-label="Admin">
          {GROUPS.map((g) => (
            <div key={g.label} className="flex gap-1 lg:block">
              <p className="hidden px-3 pb-1.5 text-[0.62rem] font-bold uppercase tracking-[0.18em] text-navy-muted lg:block">{g.label}</p>
              {g.links.map((l) => (
                <Link key={l.label} to={l.to} params={"section" in l ? { section: l.section } : {}} activeOptions={{ exact: "exact" in l }} activeProps={{ className: "bg-sidebar-accent text-gold" }} inactiveProps={{ className: "text-navy-foreground/80 hover:bg-sidebar-accent/60" }} className="flex shrink-0 items-center gap-2.5 px-3 py-2 text-sm">
                  <l.icon className="size-4" /> {l.label}
                </Link>
              ))}
            </div>
          ))}
          <div className="flex gap-1 border-t border-navy-foreground/10 pt-4 lg:block">
            <Link to="/" className="flex shrink-0 items-center gap-2.5 px-3 py-2 text-sm text-navy-foreground/80 hover:text-gold">View website</Link>
            <button onClick={signOut} className="flex shrink-0 cursor-pointer items-center gap-2.5 px-3 py-2 text-sm text-navy-foreground/80 hover:text-gold"><LogOut className="size-4" /> Sign out</button>
          </div>
        </nav>
      </aside>
      <main className="min-w-0 p-5 md:p-10"><Outlet /></main>
    </div>
  );
}
