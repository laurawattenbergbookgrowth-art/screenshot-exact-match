<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules (Bravonic Coreteam)
- Public pages are top-level SSR routes that read through server functions in `src/lib/public.functions.ts` (publishable client + anon RLS); keep query options in `src/lib/queries.ts`. Why: SSR/SEO without exposing private data.
- Signed-in areas live under `src/routes/_authenticated/` (`portal.*` for authors, `admin.*` for admins) and query the browser Supabase client directly; RLS is the security boundary. Why: these routes are client-only and per-user.
- Admin access is the `admin` row in `user_roles`, granted by an auth trigger for the configured owner email on confirmation; `admin.tsx` re-checks `has_role` in `beforeLoad`. Why: roles never live on profiles or client state.
- Simple admin-managed tables use the config-driven `CrudManager` (`src/components/admin/configs.ts`); add a config instead of a new bespoke page. Why: one consistent CMS surface.
- Author files go to the private `author-documents` bucket at `<user_id>/<assessment_id|general>/...`; public site images go to the private `site-media` bucket and are stored as long-lived signed URLs (public buckets are blocked in this workspace).
- Public settings reads are limited to configuration row 1; site-media reads and signed-link creation require an admin, while visitors use approved signed links. Why: public pages work without exposing other settings or the private image inventory.
- Featured authors, agents and publishers are public only when `verification_status = 'verified'` AND `is_published`; logic mirrored in `src/lib/visibility.ts` with tests.
- Client notifications are created by database triggers on status/message/billing changes, not by app code. Why: every admin change notifies consistently.
- Extra titles for featured authors live in `featured_author_books` (keyed by `author_slug`); RLS shows them only when the parent author is verified AND published, and covers are stored as Lovable asset URLs, not hotlinked. Why: one visibility gate and fast, reliable covers.
- Layout-preview testimonials use `testimonials.is_sample`; a check constraint and the public RLS policy keep samples unpublishable, and they render only at `/admin/testimonials-preview`. Why: preview the design without fake reviews reaching visitors.
- Signup confirmation returns to the public auth page; the saved same-origin destination is used after session hydration. Why: protected routes cannot receive the initial email confirmation safely.
- Public server reads resolve runtime public credentials with build-time public fallbacks, never privileged keys. Why: external hosting may not inject Lovable's runtime configuration.
- Public content DTOs and the shared logo resolve Lovable asset paths against the published Lovable origin. Why: external hosts do not serve the Lovable asset endpoint.
- Vercel builds select Nitro's Vercel preset using the host's VERCEL flag and serve `.vercel/output`; Lovable keeps its managed target. Why: both static assets and server functions are required for every public page.
