import { cn } from "@/lib/utils";
import { humanize } from "@/lib/site";
import { RESULT_LABELS, VERIFICATION_LABELS, type ResultStatus, type VerificationStatus } from "@/lib/visibility";

const TONES: Record<string, string> = {
  submitted: "bg-muted text-muted-foreground", requested: "bg-muted text-muted-foreground", new: "bg-muted text-muted-foreground", draft: "bg-muted text-muted-foreground",
  in_review: "bg-accent text-navy", matching: "bg-accent text-navy", quoted: "bg-accent text-navy", in_progress: "bg-accent text-navy", sent: "bg-accent text-navy", read: "bg-accent text-navy",
  completed: "bg-success-soft text-success", introduced: "bg-success-soft text-success", delivered: "bg-success-soft text-success", accepted: "bg-success-soft text-success", paid: "bg-success-soft text-success", replied: "bg-success-soft text-success", verified: "bg-success-soft text-success", meets_requirement: "bg-success-soft text-success", published: "bg-success-soft text-success",
  needs_improvement: "bg-warning-soft text-warning", needs_correction: "bg-warning-soft text-warning", awaiting_verification: "bg-warning-soft text-warning",
  missing: "bg-danger-soft text-destructive", declined: "bg-danger-soft text-destructive", cancelled: "bg-danger-soft text-destructive",
  closed: "bg-secondary text-muted-foreground", archived: "bg-secondary text-muted-foreground", unpublished: "bg-secondary text-muted-foreground", not_yet_reviewed: "bg-secondary text-muted-foreground",
};

export function StatusBadge({ status, className }: { status: string; className?: string | undefined }) {
  const label = RESULT_LABELS[status as ResultStatus] ?? VERIFICATION_LABELS[status as VerificationStatus] ?? humanize(status);
  return <span className={cn("inline-flex items-center whitespace-nowrap px-2 py-0.5 text-[0.68rem] font-bold uppercase tracking-wider", TONES[status] ?? "bg-muted text-muted-foreground", className)}>{label}</span>;
}

export function ProgressSteps({ steps, current }: { steps: string[]; current: string }) {
  const idx = Math.max(0, steps.indexOf(current));
  return (
    <ol className="flex gap-1" aria-label={`Progress: ${humanize(current)}`}>
      {steps.map((s, i) => (
        <li key={s} className="flex-1">
          <span className={cn("block h-1", i <= idx ? "bg-gold" : "bg-border")} />
          <span className={cn("mt-1 block text-[0.6rem] uppercase tracking-wider", i === idx ? "font-bold text-navy" : "text-muted-foreground")}>{humanize(s)}</span>
        </li>
      ))}
    </ol>
  );
}
