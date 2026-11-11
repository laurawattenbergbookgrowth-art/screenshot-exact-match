import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Plus, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field } from "@/components/site/form";
import { ErrorNote, Loading, PageTitle, Panel } from "@/components/portal/ui";

export const Route = createFileRoute("/_authenticated/admin/settings")({ component: SettingsPage });

type Link = { label: string; url: string };

function SettingsPage() {
  const qc = useQueryClient();
  const q = useQuery({
    queryKey: ["admin", "settings"],
    queryFn: async () => {
      const { data, error } = await supabase.from("site_settings").select("*").eq("id", 1).maybeSingle();
      if (error) throw error;
      return data;
    },
  });
  const [f, setF] = useState({ hero_headline: "", hero_description: "", contact_email: "", contact_note: "" });
  const [links, setLinks] = useState<Link[]>([]);
  useEffect(() => {
    if (!q.data) return;
    setF({ hero_headline: q.data.hero_headline ?? "", hero_description: q.data.hero_description ?? "", contact_email: q.data.contact_email ?? "", contact_note: q.data.contact_note ?? "" });
    setLinks((q.data.social_links as Link[] | null) ?? []);
  }, [q.data]);
  async function save() {
    if (f.contact_email && !/^\S+@\S+\.\S+$/.test(f.contact_email)) return void toast.error("Enter a valid contact email.");
    if (links.some((l) => !l.label.trim() || !/^https?:\/\//.test(l.url))) return void toast.error("Each social link needs a label and a URL starting with https://");
    const { error } = await supabase.from("site_settings").update({ hero_headline: f.hero_headline || null, hero_description: f.hero_description || null, contact_email: f.contact_email || null, contact_note: f.contact_note || null, social_links: links }).eq("id", 1);
    if (error) return void toast.error("Could not save settings.");
    toast.success("Settings saved.");
    qc.invalidateQueries();
  }
  if (q.isLoading) return <Loading />;
  if (q.error) return <ErrorNote />;
  return (
    <>
      <PageTitle title="Website settings" description="Homepage headline, contact details and social links. Leave blank to use defaults or hide." />
      <div className="space-y-6">
        <Panel title="Homepage">
          <div className="grid gap-4">
            <Field label="Hero headline" htmlFor="hh" hint="Default: Your Book Has Potential. Let's Explore Where It Can Go."><Input id="hh" value={f.hero_headline} onChange={(e) => setF({ ...f, hero_headline: e.target.value })} /></Field>
            <Field label="Hero description" htmlFor="hd"><Textarea id="hd" rows={3} value={f.hero_description} onChange={(e) => setF({ ...f, hero_description: e.target.value })} /></Field>
          </div>
        </Panel>
        <Panel title="Contact information">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Public contact email" htmlFor="ce"><Input id="ce" type="email" value={f.contact_email} onChange={(e) => setF({ ...f, contact_email: e.target.value })} /></Field>
            <Field label="Contact note" htmlFor="cn" hint="E.g. typical response times — only if accurate."><Input id="cn" value={f.contact_note} onChange={(e) => setF({ ...f, contact_note: e.target.value })} /></Field>
          </div>
        </Panel>
        <Panel title="Social media links">
          <div className="space-y-2">
            {links.map((l, i) => (
              <div key={i} className="flex gap-2">
                <Input aria-label="Label" placeholder="e.g. Instagram" value={l.label} onChange={(e) => setLinks(links.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} />
                <Input aria-label="URL" placeholder="https://" value={l.url} onChange={(e) => setLinks(links.map((x, j) => (j === i ? { ...x, url: e.target.value } : x)))} />
                <Button size="icon" variant="ghost" aria-label="Remove" onClick={() => setLinks(links.filter((_, j) => j !== i))}><X /></Button>
              </div>
            ))}
            <Button size="sm" variant="outline" onClick={() => setLinks([...links, { label: "", url: "" }])}><Plus /> Add link</Button>
          </div>
        </Panel>
        <Button variant="navy" size="lg" onClick={save}>Save settings</Button>
      </div>
    </>
  );
}
