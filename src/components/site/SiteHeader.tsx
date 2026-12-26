import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { ChevronDown, LayoutDashboard, LogOut, Menu, ShieldCheck, UserRound } from "lucide-react";
import { NAV } from "@/lib/site";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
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
  return (
    <header className="sticky top-0 z-50">
      <div className="bg-navy text-navy-foreground">
        <div className="container-editorial flex h-[76px] items-center justify-between gap-6">
          <Logo className="h-[64px]" />
          <div className="hidden items-center gap-7 lg:flex">
            <AccountLinks />
            <Button asChild variant="gold" size="lg">
              <Link to="/publishing-opportunities">Explore Your Publishing Opportunities</Link>
            </Button>
          </div>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <button className="inline-flex size-11 cursor-pointer items-center justify-center rounded-sm border border-navy-foreground/25 lg:hidden" aria-label="Open menu">
                <Menu className="size-5" />
              </button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[88vw] max-w-sm overflow-y-auto border-l-0 bg-navy p-0 text-navy-foreground">
              <SheetHeader className="border-b border-navy-foreground/10 p-5">
                <SheetTitle className="font-display text-2xl text-navy-foreground">Menu</SheetTitle>
              </SheetHeader>
              <nav className="flex flex-col p-5" aria-label="Mobile">
                {NAV.map((item) => (
                  <div key={item.label} className="border-b border-navy-foreground/10 py-3">
                    <Link to={item.to} onClick={() => setOpen(false)} className="font-display text-xl hover:text-gold">
                      {item.label}
                    </Link>
                    {item.children && (
                      <div className="mt-2 flex flex-col gap-1.5 pl-3">
                        {item.children.map((c) => (
                          <Link key={c.to + c.label} to={c.to} onClick={() => setOpen(false)} className="text-sm text-navy-muted hover:text-gold">
                            {c.label}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
                <Link to="/" hash="author-collaborations" onClick={() => setOpen(false)} className="border-b border-navy-foreground/10 py-3 font-display text-xl hover:text-gold">Author Collaborations</Link>
                <div className="mt-6 flex flex-col gap-5">
                  <AccountLinks onNavigate={() => setOpen(false)} />
                  <Button asChild variant="gold" size="lg" className="whitespace-normal">
                    <Link to="/publishing-opportunities" onClick={() => setOpen(false)}>Explore Your Publishing Opportunities</Link>
                  </Button>
                </div>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
      <nav className="hidden border-b border-border bg-background/95 backdrop-blur lg:block" aria-label="Main">
        <ul className="container-editorial flex flex-wrap items-center justify-between gap-x-3">
          {NAV.map((item) => (
            <li key={item.label} className="group relative">
              <Link
                to={item.to}
                activeOptions={{ exact: item.to === "/" }}
                activeProps={{ className: "text-navy after:scale-x-100" }}
                className="relative flex items-center gap-1 py-4 text-[0.72rem] font-bold uppercase tracking-[0.14em] text-foreground/75 transition-colors after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:origin-left after:scale-x-0 after:bg-gold after:transition-transform after:duration-300 hover:text-navy hover:after:scale-x-100 xl:text-[0.76rem]"
              >
                {item.label}
                {item.children && <ChevronDown className="size-3 opacity-60 transition-transform group-hover:rotate-180" />}
              </Link>
              {item.children && (
                <div className="invisible absolute left-1/2 top-full z-50 w-72 -translate-x-1/2 translate-y-1 pt-px opacity-0 transition-all duration-200 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                  <div className="border border-border border-t-2 border-t-gold bg-card p-2 shadow-[var(--shadow-lift)]">
                    {item.children.map((c) => (
                      <Link key={c.to + c.label} to={c.to} className="block rounded-sm px-3 py-2.5 transition-colors hover:bg-secondary">
                        <span className="block text-sm font-semibold text-navy">{c.label}</span>
                        {c.description && <span className="mt-0.5 block text-xs text-muted-foreground">{c.description}</span>}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </li>
          ))}
          <li>
            <Link to="/" hash="author-collaborations" className="block py-4 text-[0.72rem] font-bold uppercase tracking-[0.14em] text-foreground/75 hover:text-navy">Author Collaborations</Link>
          </li>
        </ul>
      </nav>
    </header>
  );
}
