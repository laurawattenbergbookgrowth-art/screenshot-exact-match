import { queryOptions } from "@tanstack/react-query";
import {
  getArticle,
  getFeaturedAuthor,
  getSiteSettings,
  listAgents,
  listArticles,
  listCategories,
  listFeaturedAuthors,
  listFeaturedBooks,
  listPortfolio,
  listPublishers,
  listShowcase,
  listSpecialistCategories,
  listTeam,
} from "./public.functions";

export const siteSettingsQuery = queryOptions({ queryKey: ["site-settings"], queryFn: () => getSiteSettings(), staleTime: 60_000 });
export const categoriesQuery = queryOptions({ queryKey: ["categories"], queryFn: () => listCategories() });
export const articlesQuery = (category?: string, limit?: number) =>
  queryOptions({ queryKey: ["articles", category ?? "all", limit ?? 0], queryFn: () => listArticles({ data: { ...(category ? { category } : {}), ...(limit ? { limit } : {}) } }) });
export const articleQuery = (slug: string) => queryOptions({ queryKey: ["article", slug], queryFn: () => getArticle({ data: { slug } }) });
export const featuredAuthorsQuery = queryOptions({ queryKey: ["featured-authors"], queryFn: () => listFeaturedAuthors() });
export const featuredBooksQuery = queryOptions({ queryKey: ["featured-books"], queryFn: () => listFeaturedBooks() });
export const featuredAuthorQuery = (slug: string) =>
  queryOptions({ queryKey: ["featured-author", slug], queryFn: () => getFeaturedAuthor({ data: { slug } }) });
export const agentsQuery = queryOptions({ queryKey: ["agents"], queryFn: () => listAgents() });
export const publishersQuery = queryOptions({ queryKey: ["publishers"], queryFn: () => listPublishers() });
export const showcaseQuery = queryOptions({ queryKey: ["showcase"], queryFn: () => listShowcase() });
export const portfolioQuery = queryOptions({ queryKey: ["portfolio"], queryFn: () => listPortfolio() });
export const teamQuery = queryOptions({ queryKey: ["team"], queryFn: () => listTeam() });
export const specialistCategoriesQuery = queryOptions({ queryKey: ["specialist-categories"], queryFn: () => listSpecialistCategories() });
