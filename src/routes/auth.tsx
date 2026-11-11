import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import libraryImg from "@/assets/bookshop-interior.jpg";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/site/form";
import { useAuth } from "@/hooks/use-auth";
import { seo } from "@/lib/seo";
import "@lovable.dev/cloud-auth-js/styles.css";

const searchSchema = z.object({
  redirect: z.string().optional(),
  mode: z.enum(["signin", "signup", "forgot"]).optional(),
});

export const Route = createFileRoute("/auth")({
  validateSearch: (s) => searchSchema.parse(s),
  head: () => seo("Sign In or Create an Account", "Access the Bravonic Coreteam client portal to request assessments, upload documents securely and view your results."),
  component: AuthPage,
});

function safePath(p?: string) {
  if (!p) return "/portal";
  try {
    const u = new URL(p, "http://x");
    if (u.origin !== "http://x") return "/portal";
    return u.pathname + u.search;
  } catch {
    return p.startsWith("/") && !p.startsWith("//") ? p : "/portal";
  }
}

const GoogleG = () => (
  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>
);

function AuthPage() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const [mode, setMode] = useState<"signin" | "signup" | "forgot">(search.mode ?? "signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState<string | null>(null);
  const [stored, setStored] = useState<string | undefined>(undefined);
  const target = safePath(search.redirect ?? stored);

  useEffect(() => {
    if (search.redirect) sessionStorage.setItem("bravonic_after_auth", safePath(search.redirect));
    else setStored(sessionStorage.getItem("bravonic_after_auth") ?? undefined);
  }, [search.redirect]);

  useEffect(() => {
    if (!authLoading && user) {
      sessionStorage.removeItem("bravonic_after_auth");
      navigate({ to: target, replace: true });
    }
  }, [authLoading, user, navigate, target]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const emailOk = z.string().email().safeParse(email).success;
    if (!emailOk) return void toast.error("Please enter a valid email address.");
    setBusy(true);
    try {
      if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
        if (error) throw error;
        setSent("If an account exists for that email, a password reset link is on its way.");
      } else if (mode === "signup") {
        if (name.trim().length < 2) throw new Error("Please enter your full name.");
        if (password.length < 8) throw new Error("Password must be at least 8 characters.");
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: `${window.location.origin}${target}`, data: { full_name: name.trim() } },
        });
        if (error) throw error;
        if (!data.session) setSent("Check your inbox to confirm your email address, then sign in to continue.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        toast.success("Welcome back.");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function oauth(provider: "google" | "lovable") {
    const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: window.location.origin + "/auth" });
    if (result.error) toast.error("Sign-in could not be completed. Please try again.");
  }

  const heading = mode === "signup" ? "Create your free account" : mode === "forgot" ? "Reset your password" : "Sign in to your portal";

  return (
    <div className="grid min-h-[80vh] lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-navy-deep lg:block">
        <img src={libraryImg} alt="" className="absolute inset-0 h-full w-full object-cover opacity-50" />
        <div className="relative flex h-full flex-col justify-end p-14 text-navy-foreground">
          <p className="eyebrow">Client portal</p>
          <h2 className="mt-3 max-w-md text-5xl text-navy-foreground">Your private space for every publishing step.</h2>
          <p className="mt-4 max-w-md text-navy-foreground/80">Request assessments, upload documents securely, follow progress and read your results — visible only to you and the Bravonic team.</p>
        </div>
      </div>
      <div className="flex items-center justify-center px-5 py-16">
        <div className="w-full max-w-md">
          <h1 className="text-4xl text-navy">{heading}</h1>
          {sent ? (
            <div className="mt-6 border-l-2 border-gold bg-accent/60 p-5 text-sm">{sent}
              <button className="mt-3 block cursor-pointer font-semibold text-navy underline" onClick={() => { setSent(null); setMode("signin"); }}>Back to sign in</button>
            </div>
          ) : (
            <>
              {mode !== "forgot" && (
                <div className="mt-8 space-y-3">
                  <button type="button" onClick={() => oauth("google")} className="google-button h-11 w-full rounded-sm">
                    <GoogleG /> Continue with Google
                  </button>
                  <button type="button" className="lovable-auth-button w-full" onClick={() => oauth("lovable")}>Continue with Lovable</button>
                  <div className="flex items-center gap-3 py-2 text-xs uppercase tracking-widest text-muted-foreground">
                    <span className="h-px flex-1 bg-border" /> or with email <span className="h-px flex-1 bg-border" />
                  </div>
                </div>
              )}
              <form onSubmit={submit} className="mt-4 space-y-4" noValidate>
                {mode === "signup" && (
                  <Field label="Full name" htmlFor="name" required>
                    <Input id="name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className="h-11" />
                  </Field>
                )}
                <Field label="Email address" htmlFor="email" required>
                  <Input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="h-11" />
                </Field>
                {mode !== "forgot" && (
                  <Field label="Password" htmlFor="password" required hint={mode === "signup" ? "At least 8 characters." : undefined}>
                    <Input id="password" type="password" autoComplete={mode === "signup" ? "new-password" : "current-password"} value={password} onChange={(e) => setPassword(e.target.value)} className="h-11" />
                  </Field>
                )}
                <Button type="submit" variant="navy" size="lg" className="w-full" disabled={busy}>
                  {busy && <Loader2 className="animate-spin" />}
                  {mode === "signup" ? "Create account" : mode === "forgot" ? "Send reset link" : "Sign in"}
                </Button>
              </form>
              <div className="mt-6 space-y-2 text-sm text-muted-foreground">
                {mode === "signin" && (
                  <>
                    <p>New to Bravonic Coreteam? <button className="cursor-pointer font-semibold text-navy underline" onClick={() => setMode("signup")}>Create an account</button></p>
                    <p><button className="cursor-pointer text-navy underline" onClick={() => setMode("forgot")}>Forgot your password?</button></p>
                  </>
                )}
                {mode !== "signin" && <p>Already have an account? <button className="cursor-pointer font-semibold text-navy underline" onClick={() => setMode("signin")}>Sign in</button></p>}
              </div>
              <p className="mt-8 text-xs leading-relaxed text-muted-foreground">
                By creating an account you agree to our <Link to="/legal/$slug" params={{ slug: "terms-and-conditions" }} className="underline">Terms</Link> and{" "}
                <Link to="/legal/$slug" params={{ slug: "privacy-policy" }} className="underline">Privacy Policy</Link>.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
