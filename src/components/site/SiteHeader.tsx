import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowUpRight, ChevronDown, LayoutDashboard, LogOut, Menu, ShieldCheck, UserRound } from "lucide-react";
import { NAV } from "@/lib/site";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Logo } from "./Logo";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";

function AccountLinks({ onNavigate }: { onNavigate?: () => void }) {
  const { user, isAdmin } = useAuth();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    onNavigate?.();
    navigate({ to: "/auth", replace: true });
  }
  if (!user) {
    return (
      <Link to="/auth" onClick={onNavigate} className="inline-flex items-center gap-2 text-sm text-navy-foreground/85 hover:text-gold">
        <UserRound className="size-4" /> Client Portal Sign In
      </Link>
    );
  }
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-navy-foreground/85">
      {isAdmin && (
        <Link to="/admin" onClick={onNavigate} className="inline-flex items-center gap-1.5 hover:text-gold">
          <ShieldCheck className="size-4" /> Admin
        </Link>
      )}
      <Link to="/portal" onClick={onNavigate} className="inline-flex items-center gap-1.5 hover:text-gold">
        <LayoutDashboard className="size-4" /> My Portal
      </Link>
      <button onClick={signOut} className="inline-flex cursor-pointer items-center gap-1.5 hover:text-gold">
        <LogOut className="size-4" /> Sign out
      </button>
    </div>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const publishingLinks = [
    { label: "Literary Agents", to: "/literary-agents" },
    { label: "Publishers", to: "/publishers" },
    { label: "Publishing Opportunities", to: "/publishing-opportunities" },
    { label: "Publishing Journeys", to: "/authors" },
    { label: "Resource Centre", to: "/resources" },
    { label: "Literary-Agent Guidance", to: "/resources/literary-agent-guidance" },
    { label: "Traditional Publishing Guides", to: "/resources/traditional-publishing" },
  ] as const;
  const authorLinks = [
    { label: "All Author Services", to: "/author-services" },
    { label: "Free Book Assessment", to: "/free-assessment" },
    { label: "Literary-Agent Research", to: "/agent-research" },
    { label: "Specialist Introductions", to: "/specialist-support" },
    { label: "Amazon KDP Support", to: "/kdp-support" },
    { label: "Our Authors & Feedback", to: "/our-authors" },
    { label: "Portfolio", to: "/portfolio" },
  ] as const;
  const discoverLinks = [
    { label: "About Us", to: "/about" },
    { label: "Our Team", to: "/team" },
    { label: "Authors We've Worked With", to: "/our-authors" },
    { label: "Samples & Portfolio", to: "/portfolio" },
    { label: "Publishing Journeys", to: "/authors" },
    { label: "Contact", to: "/contact" },
  ] as const;
  const resourceLinks = NAV.find((item) => item.label === "Resource Centre")?.children ?? [];
  return (
    <header className="sticky top-0 z-50 px-3 pt-2 md:px-6 md:pt-3">
      <div className="container-editorial">
        <div className="relative rounded-sm border border-border/80 bg-background/95 shadow-[var(--shadow-card)] backdrop-blur-xl">
          <div className="flex min-h-[4.75rem] items-center justify-between gap-4 px-4 md:px-6">
            <Logo className="h-14 shrink-0 md:h-[3.8rem]" />
            <nav className="hidden min-w-0 flex-1 items-center justify-center gap-1 xl:flex" aria-label="Main">
              <Link to="/" activeOptions={{ exact: true }} activeProps={{ className: "bg-secondary text-navy" }} className="rounded-sm px-3 py-2 text-xs font-semibold text-foreground/75 transition-colors hover:bg-secondary hover:text-navy">Home</Link>
              {[
                { label: "Explore Publishing", links: publishingLinks },
                { label: "Author Services", links: authorLinks },
                { label: "Discover Bravonic", links: discoverLinks },
                { label: "Resource Guides", links: resourceLinks },
              ].map((group) => (
                <DropdownMenu key={group.label}>
                  <DropdownMenuTrigger className="inline-flex items-center gap-1 rounded-sm px-3 py-2 text-xs font-semibold text-foreground/75 transition-colors hover:bg-secondary hover:text-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold">
                    {group.label}<ChevronDown aria-hidden="true" className="size-3" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="w-64 border-border bg-card p-2 shadow-[var(--shadow-lift)]">
                    <p className="px-3 py-2 text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-gold">{group.label}</p>
                    {group.links.map((item) => (
                      <DropdownMenuItem key={item.to} asChild className="cursor-pointer rounded-sm px-3 py-2.5 text-sm focus:bg-secondary focus:text-navy">
                        <Link to={item.to}>{item.label}<ArrowUpRight aria-hidden="true" className="ml-auto size-3.5 text-muted-foreground" /></Link>
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              ))}
              <Link to="/" hash="author-collaborations" className="rounded-sm px-3 py-2 text-xs font-semibold text-foreground/75 transition-colors hover:bg-secondary hover:text-navy">Collaborations</Link>
              <Link to="/contact" className="rounded-sm px-3 py-2 text-xs font-semibold text-foreground/75 transition-colors hover:bg-secondary hover:text-navy">Contact</Link>
            </nav>
            <div className="hidden shrink-0 items-center gap-4 xl:flex">
              <AccountLinks />
              <Button asChild variant="gold" size="lg" className="min-h-11 px-4 text-xs">
                <Link to="/free-assessment">Free assessment <ArrowUpRight aria-hidden="true" /></Link>
              </Button>
            </div>
            <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <button className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-sm border border-border bg-background text-navy transition-colors hover:bg-secondary xl:hidden" aria-label="Open menu">
                <Menu aria-hidden="true" className="size-5" />
              </button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[90vw] max-w-md overflow-y-auto border-l border-border bg-background p-0 text-foreground">
              <SheetHeader className="border-b border-border bg-navy px-6 py-5 text-left">
                <SheetTitle className="font-display text-2xl text-navy-foreground">Bravonic Coreteam</SheetTitle>
              </SheetHeader>
              <nav className="flex flex-col p-5" aria-label="Mobile">
                {NAV.map((item) => (
                  <div key={item.label} className="border-b border-border py-3">
                    <Link to={item.to} onClick={() => setOpen(false)} className="font-display text-xl text-navy hover:text-gold">
                      {item.label}
                    </Link>
                    {item.children && (
                      <div className="mt-2 grid grid-cols-2 gap-1.5 pl-3">
                        {item.children.map((c) => (
                          <Link key={c.to + c.label} to={c.to} onClick={() => setOpen(false)} className="rounded-sm px-2 py-1.5 text-xs text-muted-foreground hover:bg-secondary hover:text-navy">
                            {c.label}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
                <Link to="/" hash="author-collaborations" onClick={() => setOpen(false)} className="border-b border-border py-3 font-display text-xl text-navy hover:text-gold">Author Collaborations</Link>
                <div className="mt-6 flex flex-col gap-5 text-navy">
                  <AccountLinks onNavigate={() => setOpen(false)} />
                  <Button asChild variant="gold" size="lg" className="whitespace-normal">
                    <Link to="/free-assessment" onClick={() => setOpen(false)}>Request a Free Book Assessment</Link>
                  </Button>
                </div>
              </nav>
            </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
}
