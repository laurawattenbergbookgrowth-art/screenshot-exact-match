import { createFileRoute, notFound } from "@tanstack/react-router";
import { CrudManager } from "@/components/admin/CrudManager";
import { CONTENT_CONFIGS } from "@/components/admin/configs";
import { PageTitle } from "@/components/portal/ui";

export const Route = createFileRoute("/_authenticated/admin/content/$section")({
  beforeLoad: ({ params }) => {
    if (!CONTENT_CONFIGS[params.section]) throw notFound();
  },
  component: ContentSection,
});

function ContentSection() {
  const { section } = Route.useParams();
  const cfg = CONTENT_CONFIGS[section]!;
  return (
    <>
      <PageTitle title={cfg.title} description={cfg.description} />
      <CrudManager key={section} cfg={cfg} />
    </>
  );
}
