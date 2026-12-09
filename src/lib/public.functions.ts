import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { withDataFallback as readWithFallback } from "@/lib/data-fallback";
import { publicDatabaseConfig } from "@/lib/public-config";
import { publicAssetUrls } from "@/lib/asset-url";

function withDataFallback<T>(read: () => Promise<T>, fallback: T) {
  return readWithFallback(async () => publicAssetUrls(await read()), fallback);
}

function publicDb() {
  const { url, key } = publicDatabaseConfig(process.env, import.meta.env);
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, storage: undefined },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}

const ARTICLE_LIST = "id, slug, category_slug, title, excerpt, byline, cover_url, is_demo, published_at";

export const getSiteSettings = createServerFn({ method: "GET" }).handler(async () =>
  withDataFallback(async () => {
    const { data, error } = await publicDb().from("site_settings").select("*").eq("id", 1).maybeSingle();
    if (error) throw error;
    return data;
  }, null),
);

export const listCategories = createServerFn({ method: "GET" }).handler(async () =>
  withDataFallback(async () => {
    const { data, error } = await publicDb().from("article_categories").select("*").order("sort_order");
    if (error) throw error;
    return data ?? [];
  }, []),
);

export const listArticles = createServerFn({ method: "GET" })
  .inputValidator((d: { category?: string; limit?: number } | undefined) => d ?? {})
  .handler(async ({ data }) =>
    withDataFallback(async () => {
      let q = publicDb().from("articles").select(ARTICLE_LIST).eq("status", "published").order("published_at", { ascending: false });
      if (data.category) q = q.eq("category_slug", data.category);
      if (data.limit) q = q.limit(data.limit);
      const { data: rows, error } = await q;
      if (error) throw error;
      return rows ?? [];
    }, []),
  );

export const getArticle = createServerFn({ method: "GET" })
  .inputValidator((d: { slug: string }) => d)
  .handler(async ({ data }) =>
    withDataFallback(async () => {
      const db = publicDb();
      const { data: article, error } = await db.from("articles").select("*").eq("slug", data.slug).eq("status", "published").maybeSingle();
      if (error) throw error;
      if (!article) return null;
      const { data: related } = await db
        .from("articles")
        .select(ARTICLE_LIST)
        .eq("status", "published")
        .eq("category_slug", article.category_slug)
        .neq("id", article.id)
        .order("published_at", { ascending: false })
        .limit(3);
      return { article, related: related ?? [] };
    }, null),
  );

export const listFeaturedAuthors = createServerFn({ method: "GET" }).handler(async () =>
  withDataFallback(async () => {
    const { data, error } = await publicDb()
      .from("featured_authors")
      .select("id, slug, author_name, book_title, amazon_url, agent_name, agency, publisher, imprint, author_photo_url, author_photo_credit, cover_url, cover_credit, verification_status, is_published")
      .order("sort_order");
    if (error) throw error;
    return data ?? [];
  }, []),
);

export const getFeaturedAuthor = createServerFn({ method: "GET" })
  .inputValidator((d: { slug: string }) => d)
  .handler(async ({ data }) =>
    withDataFallback(async () => {
      const db = publicDb();
      const { data: row, error } = await db
        .from("featured_authors")
        .select("id, slug, author_name, book_title, amazon_url, agent_name, agency, publisher, imprint, author_photo_url, author_photo_credit, cover_url, cover_credit, author_bio, book_summary, reference_links, verification_status, is_published, updated_at")
        .eq("slug", data.slug)
        .maybeSingle();
      if (error) throw error;
      if (!row) return null;
      const { data: books } = await db
        .from("featured_author_books")
        .select(BOOK_FIELDS)
        .eq("author_slug", data.slug)
        .order("sort_order");
      return { ...row, books: books ?? [] };
    }, null),
  );

const BOOK_FIELDS = "id, author_slug, title, year, publisher, imprint, cover_url, book_url, source_label, source_url";

export const listFeaturedBooks = createServerFn({ method: "GET" }).handler(async () =>
  withDataFallback(async () => {
    const { data, error } = await publicDb()
      .from("featured_author_books")
      .select(`${BOOK_FIELDS}, featured_authors(author_name, sort_order)`)
      .order("sort_order");
    if (error) throw error;
    return (data ?? [])
      .map(({ featured_authors, ...b }) => ({ ...b, author_name: featured_authors?.author_name ?? "", author_order: featured_authors?.sort_order ?? 0 }))
      .sort((a, b) => a.author_order - b.author_order);
  }, []),
);

export const listAgents = createServerFn({ method: "GET" }).handler(async () =>
  withDataFallback(async () => {
    const { data, error } = await publicDb().from("literary_agents").select("id, name, agency, genres, submission_preferences, website_url, guidelines_url, public_info, updated_at").order("sort_order");
    if (error) throw error;
    return data ?? [];
  }, []),
);

export const listPublishers = createServerFn({ method: "GET" }).handler(async () =>
  withDataFallback(async () => {
    const { data, error } = await publicDb().from("publishers").select("id, name, imprints, description, submission_policy, website_url, guidelines_url").order("sort_order");
    if (error) throw error;
    return data ?? [];
  }, []),
);

export const listShowcase = createServerFn({ method: "GET" }).handler(async () =>
  withDataFallback(async () => {
    const db = publicDb();
    const [showcaseResult, testimonialsResult] = await Promise.all([
      db.from("client_showcase").select("*").order("sort_order"),
      db.from("testimonials").select("id, name, context, quote").order("sort_order"),
    ]);
    if (showcaseResult.error) throw showcaseResult.error;
    if (testimonialsResult.error) throw testimonialsResult.error;
    return { showcase: showcaseResult.data ?? [], testimonials: testimonialsResult.data ?? [] };
  }, { showcase: [], testimonials: [] }),
);

export const listPortfolio = createServerFn({ method: "GET" }).handler(async () =>
  withDataFallback(async () => {
    const { data, error } = await publicDb().from("portfolio_samples").select("*").order("sort_order");
    if (error) throw error;
    return data ?? [];
  }, []),
);

export const listTeam = createServerFn({ method: "GET" }).handler(async () =>
  withDataFallback(async () => {
    const { data, error } = await publicDb().from("team_members").select("*").order("sort_order");
    if (error) throw error;
    return data ?? [];
  }, []),
);

export const listSpecialistCategories = createServerFn({ method: "GET" }).handler(async () =>
  withDataFallback(async () => {
    const { data, error } = await publicDb().from("specialist_categories").select("id, name, description").order("sort_order");
    if (error) throw error;
    return data ?? [];
  }, []),
);
