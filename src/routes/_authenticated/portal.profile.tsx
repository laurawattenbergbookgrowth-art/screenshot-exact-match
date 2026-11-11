import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field } from "@/components/site/form";
import { ErrorNote, Loading, PageTitle, Panel } from "@/components/portal/ui";

export const Route = createFileRoute("/_authenticated/portal/profile")({ component: ProfilePage });

function ProfilePage() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [f, setF] = useState({ full_name: "", country: "", website: "", bio: "" });
  const [busy, setBusy] = useState(false);
  const q = useQuery({
    queryKey: ["portal", "profile", user?.id],
    enabled: Boolean(user),
    queryFn: async () => {
      const { data, error } = await supabase.from("profiles").select("*").eq("id", user!.id).maybeSingle();
      if (error) throw error;
      return data;
    },
  });
  useEffect(() => {
    if (q.data) setF({ full_name: q.data.full_name ?? "", country: q.data.country ?? "", website: q.data.website ?? "", bio: q.data.bio ?? "" });
  }, [q.data]);
  async function save() {
    if (!user) return;
    if (f.website && !/^https?:\/\//.test(f.website)) return void toast.error("Website must start with https://");
    setBusy(true);
    const { error } = await supabase.from("profiles").upsert({ id: user.id, email: user.email ?? null, full_name: f.full_name.trim() || null, country: f.country.trim() || null, website: f.website.trim() || null, bio: f.bio.trim() || null });
    setBusy(false);
    if (error) return void toast.error("Could not save your profile.");
    toast.success("Profile saved.");
    qc.invalidateQueries({ queryKey: ["portal"] });
  }
  if (q.isLoading) return <Loading />;
  if (q.error) return <ErrorNote />;
  return (
    <>
      <PageTitle title="Profile" description={`Signed in as ${user?.email ?? ""}`} />
      <Panel>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Full name" htmlFor="p_name"><Input id="p_name" value={f.full_name} onChange={(e) => setF({ ...f, full_name: e.target.value })} /></Field>
          <Field label="Country" htmlFor="p_country"><Input id="p_country" value={f.country} onChange={(e) => setF({ ...f, country: e.target.value })} /></Field>
          <Field label="Website" htmlFor="p_web" className="sm:col-span-2"><Input id="p_web" placeholder="https://" value={f.website} onChange={(e) => setF({ ...f, website: e.target.value })} /></Field>
          <Field label="Short author bio" htmlFor="p_bio" className="sm:col-span-2"><Textarea id="p_bio" rows={4} value={f.bio} onChange={(e) => setF({ ...f, bio: e.target.value })} /></Field>
        </div>
        <Button variant="navy" className="mt-6" onClick={save} disabled={busy}>Save profile</Button>
      </Panel>
    </>
  );
}
