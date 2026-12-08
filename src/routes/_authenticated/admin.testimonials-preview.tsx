import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { Quote } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { PageTitle } from "@/components/portal/ui";
import { withDataFallback } from "@/lib/data-fallback";

const sampleTestimonialsQuery = queryOptions({
  queryKey: ["admin", "testimonials", "samples"],
  queryFn: () => withDataFallback(async () => {
    const { data, error } = await supabase
      .from("testimonials")
      .select("id, name, context, quote")
      .eq("is_sample", true)
      .order("sort_order");
    if (error) throw error;
    return data ?? [];
  }, []),
});

export const Route = createFileRoute("/_authenticated/admin/testimonials-preview")({
  loader: ({ context }) => context.queryClient.ensureQueryData(sampleTestimonialsQuery),
  component: Page,
});

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(-2).map((w) => w[0]).join("").toUpperCase();
}

function Page() {
  const { data } = useSuspenseQuery(sampleTestimonialsQuery);
  return (
    <>
      <PageTitle
        title="Review layout preview"
        description={`${data.length} sample reviews showing how the "What Authors Say" section will look once real reviews arrive. Only admins can see this page.`}
      />
      <div className="mb-6 border-l-2 border-gold bg-ivory p-4 text-sm">
        <strong>These are samples, not real reviews.</strong> They can never be published. Replace them with genuine feedback from{" "}
        <Link to="/admin/feedback" className="underline">Author feedback</Link> once authors give permission.
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        {data.map((t) => (
          <blockquote key={t.id} className="relative border-l-2 border-gold bg-card p-7">
            <span className="absolute right-4 top-4 rounded-sm border border-border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Sample</span>
            <Quote className="size-6 text-gold" />
            <p className="mt-3 font-display text-2xl leading-snug text-navy">{t.quote}</p>
            <footer className="mt-5 flex items-center gap-3 text-sm">
              <span aria-hidden className="grid size-10 place-items-center rounded-full bg-navy text-xs font-semibold text-navy-foreground">{initials(t.name)}</span>
              <span className="font-semibold">{t.name}{t.context && <span className="font-normal text-muted-foreground"> · {t.context}</span>}</span>
            </footer>
          </blockquote>
        ))}
      </div>
    </>
  );
}
