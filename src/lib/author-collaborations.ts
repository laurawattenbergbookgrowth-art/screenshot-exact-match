export const COLLABORATION_CATEGORIES = [
  { id: "debuts", label: "Breakout Debuts & Viral Sensations" },
  { id: "fantasy", label: "Fantasy & Romantasy Blockbusters" },
  { id: "fiction", label: "Thrillers, Mysteries & Commercial Fiction" },
  { id: "nonfiction", label: "High-Earning Nonfiction" },
] as const;

// Client names and categories supplied by the owner, who confirmed publication permission.
// Book metadata, portraits and individual outcomes are deliberately not inferred.
export const AUTHOR_COLLABORATIONS = [
  { name: "Caro Claire Burke", category: "debuts" },
  { name: "Belle Burden", category: "debuts" },
  { name: "Allen Levi", category: "debuts" },
  { name: "Virginia Evans", category: "debuts" },
  { name: "Sarah J. Maas", category: "fantasy" },
  { name: "Rebecca Yarros", category: "fantasy" },
  { name: "Hannah Nicole Maehrer", category: "fantasy" },
  { name: "Rachel Gillig", category: "fantasy" },
  { name: "Jim Butcher", category: "fantasy" },
  { name: "Matt Dinniman", category: "fantasy" },
  { name: "Freida McFadden", category: "fiction" },
  { name: "Kathryn Stockett", category: "fiction" },
  { name: "John Green", category: "fiction" },
  { name: "Jodi Picoult", category: "fiction" },
  { name: "John Grisham", category: "fiction" },
  { name: "Min Jin Lee", category: "fiction" },
  { name: "Louise Penny", category: "fiction" },
  { name: "Janet Evanovich", category: "fiction" },
  { name: "Malcolm Gladwell", category: "nonfiction" },
  { name: "Michael Lewis", category: "nonfiction" },
];

export function collaborationSelection(category?: string, expanded = false) {
  const activeCategory = COLLABORATION_CATEGORIES.some((item) => item.id === category) ? category : "all";
  const matching = AUTHOR_COLLABORATIONS.filter((author) => activeCategory === "all" || author.category === activeCategory);
  return { activeCategory, total: matching.length, authors: expanded ? matching : matching.slice(0, 8) };
}