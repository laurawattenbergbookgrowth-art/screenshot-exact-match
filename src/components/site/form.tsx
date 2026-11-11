import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function Field({ label, htmlFor, error, hint, required, children, className }: { label: string; htmlFor: string; error?: string | undefined; hint?: string | undefined; required?: boolean | undefined; children: ReactNode; className?: string | undefined }) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <Label htmlFor={htmlFor} className="text-sm font-semibold text-navy">
        {label} {required ? <span className="text-gold">*</span> : <span className="font-normal text-muted-foreground">(optional)</span>}
      </Label>
      {children}
      {hint && !error && <p className="text-xs text-muted-foreground">{hint}</p>}
      {error && <p className="text-xs font-medium text-destructive" role="alert">{error}</p>}
    </div>
  );
}

export function SelectField({ id, value, onChange, options, placeholder }: { id: string; value: string; onChange: (v: string) => void; options: (string | { value: string; label: string })[]; placeholder?: string | undefined }) {
  return (
    <Select value={value || undefined} onValueChange={onChange}>
      <SelectTrigger id={id} className="h-11 bg-card">
        <SelectValue placeholder={placeholder ?? "Select…"} />
      </SelectTrigger>
      <SelectContent>
        {options.map((o) => {
          const v = typeof o === "string" ? o : o.value;
          const l = typeof o === "string" ? o : o.label;
          return <SelectItem key={v} value={v}>{l}</SelectItem>;
        })}
      </SelectContent>
    </Select>
  );
}

export function SignInPrompt({ title, children, redirect }: { title: string; children: ReactNode; redirect: string }) {
  return (
    <div className="border border-border border-t-2 border-t-gold bg-card p-8 shadow-[var(--shadow-card)] md:p-10">
      <h3 className="text-3xl text-navy">{title}</h3>
      <div className="mt-3 leading-relaxed text-muted-foreground">{children}</div>
      <div className="mt-6 flex flex-wrap gap-3">
        <Button asChild variant="gold" size="lg"><Link to="/auth" search={{ redirect, mode: "signup" }}>Create a free account</Link></Button>
        <Button asChild variant="outline" size="lg"><Link to="/auth" search={{ redirect, mode: "signin" }}>Sign in</Link></Button>
      </div>
    </div>
  );
}

export const inputClass = "h-11 bg-card";
