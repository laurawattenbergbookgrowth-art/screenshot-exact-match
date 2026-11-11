import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/site/form";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/reset-password")({
  head: () => seo("Set a New Password", "Choose a new password for your Bravonic Coreteam client portal account."),
  component: ResetPage,
});

function ResetPage() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const isRecovery = window.location.hash.includes("type=recovery");
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") setReady(true);
    });
    if (isRecovery) setReady(true);
    return () => data.subscription.unsubscribe();
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 8) return void toast.error("Password must be at least 8 characters.");
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) return void toast.error(error.message);
    toast.success("Your password has been updated.");
    navigate({ to: "/portal" });
  }

  return (
    <div className="container-editorial flex min-h-[60vh] items-center justify-center py-20">
      <div className="w-full max-w-md">
        <h1 className="text-4xl text-navy">Set a new password</h1>
        {!ready ? (
          <p className="mt-4 text-muted-foreground">Open this page from the password reset link in your email.</p>
        ) : (
          <form onSubmit={submit} className="mt-6 space-y-4">
            <Field label="New password" htmlFor="pw" required hint="At least 8 characters.">
              <Input id="pw" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className="h-11" />
            </Field>
            <Button type="submit" variant="navy" size="lg" disabled={busy}>Update password</Button>
          </form>
        )}
      </div>
    </div>
  );
}
