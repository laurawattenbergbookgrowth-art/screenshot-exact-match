import kdpImg from "@/assets/category-kdp.jpg";
import marketingImg from "@/assets/category-marketing.jpg";
import selfPubImg from "@/assets/category-self-publishing.jpg";
import agentGuideImg from "@/assets/category-agent-guidance.jpg";
import traditionalImg from "@/assets/category-traditional.jpg";
import formattingImg from "@/assets/category-formatting.jpg";
import brandingImg from "@/assets/category-branding.jpg";
import insightsImg from "@/assets/category-insights.jpg";

export const SITE_NAME = "Bravonic Coreteam";
export const SITE_TAGLINE = "Helping Authors Navigate Publishing Opportunities";
export const CONTACT_EMAIL = "info@bravoniccoreteam.site";
export const SOCIAL_LINKS = [
  { label: "LinkedIn", url: "https://www.linkedin.com/in/asifa-salam-b753b8430/" },
  { label: "TikTok", url: "https://www.tiktok.com/@bravonicoreteam" },
];

export type NavChild = { label: string; to: string; description?: string };
export type NavItem = { label: string; to: string; children?: NavChild[] };

export const RESOURCE_CATEGORIES = [
  { slug: "amazon-kdp-guides", name: "Amazon KDP Guides", image: kdpImg },
  { slug: "book-marketing-tips", name: "Book Marketing Tips", image: marketingImg },
  { slug: "self-publishing-advice", name: "Self-Publishing Advice", image: selfPubImg },
  { slug: "literary-agent-guidance", name: "Literary-Agent Guidance", image: agentGuideImg },
  { slug: "traditional-publishing", name: "Traditional Publishing", image: traditionalImg },
  { slug: "book-formatting", name: "Book Formatting", image: formattingImg },
  { slug: "author-branding", name: "Author Branding", image: brandingImg },
  { slug: "publishing-industry-insights", name: "Publishing Industry Insights", image: insightsImg },
] as const;

export function categoryImage(slug: string, override?: string | null) {
  if (override) return override;
  return RESOURCE_CATEGORIES.find((c) => c.slug === slug)?.image ?? insightsImg;
}

export const NAV: NavItem[] = [
  { label: "Home", to: "/" },
  {
    label: "Literary Agents",
    to: "/literary-agents",
    children: [
      { label: "Understanding Literary Agents", to: "/literary-agents", description: "What agents do and how representation works" },
      { label: "Literary-Agent Research", to: "/agent-research", description: "Our paid, tailored agent research service" },
      { label: "Agent Guidance Articles", to: "/resources/literary-agent-guidance", description: "Queries, synopses and submissions" },
    ],
  },
  {
    label: "Publishers",
    to: "/publishers",
    children: [
      { label: "The Role of Publishers", to: "/publishers", description: "Contracts, rights, royalties and distribution" },
      { label: "Traditional Publishing Articles", to: "/resources/traditional-publishing", description: "Inside the traditional route" },
    ],
  },
  { label: "Publishing Opportunities", to: "/publishing-opportunities" },
  {
    label: "Author Services",
    to: "/author-services",
    children: [
      { label: "All Author Services", to: "/author-services", description: "Everything we can help with" },
      { label: "Free Book Assessment", to: "/free-assessment", description: "Check your submission readiness" },
      { label: "Specialist Support", to: "/specialist-support", description: "Free introductions to independent specialists" },
      { label: "Literary-Agent Research", to: "/agent-research", description: "Find agents who may suit your book" },
      { label: "Amazon KDP Support", to: "/kdp-support", description: "Formatting, listings and marketing for KDP" },
    ],
  },
  {
    label: "Our Authors",
    to: "/our-authors",
    children: [
      { label: "Our Authors & Feedback", to: "/our-authors", description: "Authors who have worked with us" },
      { label: "Publishing Journeys", to: "/authors", description: "Industry examples: author, agent, publisher" },
      { label: "Samples & Portfolio", to: "/portfolio", description: "Demonstration and client work samples" },
    ],
  },
  {
    label: "Resource Centre",
    to: "/resources",
    children: [
      { label: "All Resources", to: "/resources" },
      ...RESOURCE_CATEGORIES.map((c) => ({ label: c.name, to: `/resources/${c.slug}` })),
    ],
  },
  {
    label: "About Us",
    to: "/about",
    children: [
      { label: "About Bravonic Coreteam", to: "/about" },
      { label: "Our Team", to: "/team" },
    ],
  },
  { label: "Contact", to: "/contact" },
];

export const LEGAL_PAGES = [
  { slug: "privacy-policy", title: "Privacy Policy" },
  { slug: "terms-and-conditions", title: "Terms and Conditions" },
  { slug: "cookie-policy", title: "Cookie Policy" },
  { slug: "refund-and-cancellation-policy", title: "Refund and Cancellation Policy" },
  { slug: "service-agreement", title: "Service Agreement" },
  { slug: "confidentiality-and-file-handling", title: "Confidentiality and File Handling Policy" },
  { slug: "independent-specialist-disclaimer", title: "Independent Specialist Disclaimer" },
  { slug: "publishing-and-literary-agent-disclaimer", title: "Publishing and Literary-Agent Disclaimer" },
] as const;

export const GENRES = [
  "Literary fiction", "Commercial / upmarket fiction", "Romance", "Romantasy", "Fantasy", "Science fiction",
  "Mystery / crime", "Thriller / suspense", "Horror", "Historical fiction", "Young adult", "Middle grade",
  "Children's / picture book", "Memoir", "Biography", "Narrative non-fiction", "Self-help", "Business",
  "Faith / inspirational", "Poetry", "Other",
];

export const CATEGORIES = ["Adult", "Young adult", "Middle grade", "Children's", "Non-fiction", "Other"];

export const MANUSCRIPT_STATUS = [
  { value: "complete", label: "Yes, complete" },
  { value: "revising", label: "Complete, still revising" },
  { value: "in_progress", label: "Not yet complete" },
];

export const DOC_TYPES = [
  { value: "full_manuscript", label: "Full manuscript" },
  { value: "sample_chapters", label: "Sample chapters" },
  { value: "query_letter", label: "Query letter" },
  { value: "synopsis", label: "Synopsis" },
  { value: "author_bio", label: "Author biography" },
  { value: "book_proposal", label: "Book proposal" },
  { value: "guidelines", label: "Submission guidelines" },
  { value: "other", label: "Other supporting document" },
];

export function docTypeLabel(v: string) {
  return DOC_TYPES.find((d) => d.value === v)?.label ?? v;
}

export function humanize(s: string | null | undefined) {
  if (!s) return "";
  return s.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());
}

export function formatDate(d: string | null | undefined) {
  if (!d) return "";
  return new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}
