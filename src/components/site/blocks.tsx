import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function PageHero({
  eyebrow,
  title,
  description,
  image,
  children,
  compact,
}: {
  eyebrow?: string;
  title: string;
  description?: ReactNode;
  image?: string;
  children?: ReactNode;
  compact?: boolean;
}) {
  return (
    <section className="relative isolate overflow-hidden bg-navy-deep text-navy-foreground">
      {image && (
        <img src={image} alt="" aria-hidden className="absolute inset-0 -z-20 h-full w-full object-cover" width={1600} height={900} />
      )}
      <div className="hero-scrim absolute inset-0 -z-10" />
      <div className={cn("container-editorial page-enter", compact ? "py-12 md:py-16" : "py-14 md:py-20")}>
        <div className={cn("grid items-center gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(20rem,0.95fr)] lg:gap-16", !image && "lg:grid-cols-1")}>
          <div className="max-w-3xl">
            {eyebrow && <p className="eyebrow">{eyebrow}</p>}
            <h1 className="mt-4 text-[clamp(2.75rem,6.3vw,5.25rem)] leading-[0.98] text-navy">{title}</h1>
            {description && <div className="mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg">{description}</div>}
            {children && <div className="mt-8 flex flex-wrap gap-3">{children}</div>}
          </div>
          {image && (
            <figure className="relative mx-auto w-full max-w-2xl lg:ml-auto">
              <span aria-hidden="true" className="absolute -bottom-3 -left-3 size-full border border-gold/60" />
              <img src={image} alt="" aria-hidden fetchPriority="high" width={1600} height={900} sizes="(min-width: 1024px) 46vw, 100vw" className="relative aspect-[1.42/1] w-full object-cover" />
              <span aria-hidden="true" className="absolute -right-3 -top-3 h-16 w-16 border-r border-t border-gold/80" />
            </figure>
          )}
        </div>
      </div>
    </section>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  intro,
  align = "left",
  className,
}: {
  eyebrow?: string;
  title: string;
  intro?: ReactNode;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <div className={cn(align === "center" ? "mx-auto max-w-3xl text-center" : "max-w-3xl", className)}>
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h2 className="mt-3 text-[clamp(2rem,4.7vw,3.5rem)] leading-[1.02] text-navy">{title}</h2>
      <span className={cn("rule-gold mt-5", align === "center" && "mx-auto")} />
      {intro && <div className="mt-5 text-lg leading-relaxed text-muted-foreground">{intro}</div>}
    </div>
  );
}

export function Section({ children, tone = "plain", className, id }: { children: ReactNode; tone?: "plain" | "cream" | "navy"; className?: string; id?: string }) {
  return (
    <section
      id={id}
      className={cn(
        "py-20 md:py-28",
        tone === "cream" && "bg-secondary",
        tone === "navy" && "bg-navy text-navy-foreground",
        className,
      )}
    >
      <div className="container-editorial">{children}</div>
    </section>
  );
}

export function CtaBand({
  title = "Ready to Explore Your Own Publishing Opportunities?",
  description = "Every book has a different journey. Start by understanding where your manuscript stands and what steps may help you move forward.",
}: {
  title?: string;
  description?: string;
}) {
  return (
    <section className="relative overflow-hidden bg-navy py-20 text-navy-foreground md:py-24">
      <div className="pointer-events-none absolute -right-24 -top-24 size-96 rounded-full border border-gold/25" />
      <div className="pointer-events-none absolute -right-8 -top-8 size-64 rounded-full border border-gold/15" />
      <div className="container-editorial relative">
        <p className="eyebrow">Your next step</p>
        <h2 className="mt-3 max-w-3xl text-3xl text-navy-foreground md:text-5xl">{title}</h2>
        <p className="mt-5 max-w-2xl text-lg text-navy-foreground/80">{description}</p>
        <div className="mt-9 flex flex-wrap gap-4">
          <Button asChild variant="gold" size="xl">
            <Link to="/free-assessment">Request Your Free Book Assessment</Link>
          </Button>
          <Button asChild variant="light" size="xl">
            <Link to="/agent-research">Explore Literary-Agent Research</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}

export function Notice({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("flex gap-3 border-l-2 border-gold bg-accent/60 p-4 text-sm leading-relaxed text-secondary-foreground", className)}>
      <Info className="mt-0.5 size-4 shrink-0 text-gold" />
      <div>{children}</div>
    </div>
  );
}

export function TopicGrid({ items }: { items: { title: string; body: ReactNode }[] }) {
  return (
    <div className="grid gap-px overflow-hidden border border-border bg-border md:grid-cols-2 lg:grid-cols-3">
      {items.map((it, i) => (
        <div key={it.title} className="bg-card p-7 transition-colors hover:bg-ivory">
          <span className="font-display text-sm text-gold">{String(i + 1).padStart(2, "0")}</span>
          <h3 className="mt-2 text-2xl text-navy">{it.title}</h3>
          <div className="mt-3 text-[0.95rem] leading-relaxed text-muted-foreground">{it.body}</div>
        </div>
      ))}
    </div>
  );
}

export function SplitFeature({
  image,
  imageAlt,
  reverse,
  children,
}: {
  image: string;
  imageAlt: string;
  reverse?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={cn("grid items-center gap-12 lg:grid-cols-2 lg:gap-16", reverse && "lg:[&>*:first-child]:order-2")}>
      <div className="img-zoom relative">
        <div className="absolute -bottom-4 -left-4 -z-10 h-full w-full border border-gold/50" />
        <img src={image} alt={imageAlt} loading="lazy" width={1344} height={896} className="aspect-[4/3] w-full object-cover" />
      </div>
      <div>{children}</div>
    </div>
  );
}

export function CheckList({ items, className }: { items: ReactNode[]; className?: string }) {
  return (
    <ul className={cn("space-y-3", className)}>
      {items.map((it, i) => (
        <li key={i} className="flex gap-3 text-[0.98rem] leading-relaxed">
          <span className="mt-2.5 size-1.5 shrink-0 rotate-45 bg-gold" />
          <span>{it}</span>
        </li>
      ))}
    </ul>
  );
}

export function PublishingPathway() {
  const steps = [
    { t: "Author", d: "Writes and revises the book, prepares submission materials and decides which opportunities to pursue." },
    { t: "Literary Agent", d: "Represents the author, submits the work to suitable publishers and negotiates contract terms." },
    { t: "Publisher", d: "Acquires the rights, edits, designs, produces, distributes and markets the finished book." },
  ];
  return (
    <ol className="grid gap-6 md:grid-cols-3 md:gap-0">
      {steps.map((s, i) => (
        <li key={s.t} className="relative border border-border bg-card p-7 md:border-r-0 md:last:border-r">
          <span className="font-display text-5xl text-gold/70">{i + 1}</span>
          <h3 className="mt-2 text-3xl text-navy">{s.t}</h3>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{s.d}</p>
          {i < steps.length - 1 && (
            <span aria-hidden className="absolute -right-4 top-1/2 z-10 hidden size-8 -translate-y-1/2 items-center justify-center rounded-full bg-gold text-gold-foreground md:flex">→</span>
          )}
        </li>
      ))}
    </ol>
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="border border-dashed border-border bg-ivory p-10 text-center">
      <h3 className="text-2xl text-navy">{title}</h3>
      {children && <div className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">{children}</div>}
    </div>
  );
}
