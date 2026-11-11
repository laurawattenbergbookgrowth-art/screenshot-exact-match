import { createFileRoute } from "@tanstack/react-router";
import { CrudManager } from "@/components/admin/CrudManager";
import { STATUS_CONFIGS } from "@/components/admin/configs";
import { PageTitle } from "@/components/portal/ui";

export const Route = createFileRoute("/_authenticated/admin/specialists")({ component: Page });

function Page() {
  const cfg = STATUS_CONFIGS["specialists"]!;
  return (
    <>
      <PageTitle title={cfg.title} description={cfg.description} />
      <CrudManager cfg={cfg} />
    </>
  );
}
