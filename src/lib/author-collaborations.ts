export const COLLABORATION_CATEGORIES = [
  { id: "debuts", label: "Breakout Debuts & Viral Sensations" },
  { id: "fantasy", label: "Fantasy & Romantasy Blockbusters" },
  { id: "fiction", label: "Thrillers, Mysteries & Commercial Fiction" },
  { id: "nonfiction", label: "High-Earning Nonfiction" },
] as const;

// Client names and categories supplied by the owner, who confirmed publication permission.
// Book links were checked against publisher or bookseller pages.
// Portraits and individual collaboration outcomes are deliberately not inferred.
export const AUTHOR_COLLABORATIONS = [
  { name: "Caro Claire Burke", category: "debuts", bookTitle: "Yesteryear", bookUrl: "https://sites.prh.com/yesteryear/" },
  { name: "Belle Burden", category: "debuts", bookTitle: "Strangers: A Memoir of Marriage", bookUrl: "https://www.penguinrandomhouse.com/books/760850/strangers-by-belle-burden/" },
  { name: "Allen Levi", category: "debuts", bookTitle: "Theo of Golden", bookUrl: "https://www.simonandschuster.com/books/Theo-of-Golden/Allen-Levi/9781668236567" },
  { name: "Virginia Evans", category: "debuts", bookTitle: "The Correspondent", bookUrl: "https://www.penguinrandomhouse.com/books/755600/the-correspondent-by-virginia-evans/" },
  { name: "Sarah J. Maas", category: "fantasy", bookTitle: "A Court of Splintered Harmony", bookUrl: "https://www.bloomsbury.com/us/court-of-splintered-harmony-9781639739134/" },
  { name: "Rebecca Yarros", category: "fantasy", bookTitle: "Threshing Day", bookUrl: "https://entangledpublishing.com/books/threshing-day" },
  { name: "Hannah Nicole Maehrer", category: "fantasy", bookTitle: "Adversary to the Villain", bookUrl: "https://www.entangledpublishing.com/books/adversary-to-the-villain" },
  { name: "Rachel Gillig", category: "fantasy", bookTitle: "The Knave and the Moon", bookUrl: "https://penguinbookshop.com/book/9780316601849" },
  { name: "Jim Butcher", category: "fantasy", bookTitle: "Twelve Months", bookUrl: "https://www.penguinrandomhouse.com/books/645506/twelve-months-by-jim-butcher/" },
  { name: "Matt Dinniman", category: "fantasy", bookTitle: "A Parade of Horribles", bookUrl: "https://www.penguinrandomhouse.com/books/812017/a-parade-of-horribles-by-matt-dinniman/" },
  { name: "Freida McFadden", category: "fiction", bookTitle: "Dear Debbie", bookUrl: "https://www.sourcebooks.com/dear-debbie.html" },
  { name: "Kathryn Stockett", category: "fiction", bookTitle: "The Calamity Club", bookUrl: "https://www.spiegelandgrau.com/the-calamity-club" },
  { name: "John Green", category: "fiction", bookTitle: "Hollywood, Ending", bookUrl: "https://www.penguinrandomhouse.com/books/312473/hollywood-ending-by-john-green/" },
  { name: "Jodi Picoult", category: "fiction", bookTitle: "Hollow Bones", bookUrl: "https://www.penguinrandomhouse.com/books/744436/hollow-bones-by-jodi-picoult/" },
  { name: "John Grisham", category: "fiction", bookTitle: "The French Illusion", bookUrl: "https://www.penguinrandomhouse.com/books/742606/the-french-illusion-by-john-grisham/" },
  { name: "Min Jin Lee", category: "fiction", bookTitle: "American Hagwon", bookUrl: "https://shop.hachettebookgroup.com/products/american-hagwon-9781538752043" },
  { name: "Louise Penny", category: "fiction", bookTitle: "Miss Wolcott's Ghost", bookUrl: "https://read.macmillan.com/lp/miss-wolcotts-ghost-audiobook-9781250446602/" },
  { name: "Janet Evanovich", category: "fiction", bookTitle: "Split Second: Thirty-Two Switcheroo", bookUrl: "https://www.simonandschuster.com/books/Split-Second-Thirty-Two-Switcheroo/Janet-Evanovich/Stephanie-Plum/9781668069707" },
  { name: "Malcolm Gladwell", category: "nonfiction", bookTitle: "The American Way of Killing", bookUrl: "https://shop.hachettebookgroup.com/products/the-american-way-of-killing-9780316603782" },
  { name: "Michael Lewis", category: "nonfiction", bookTitle: "Blockers: Rebels in the Deep State", bookUrl: "https://wwnorton.com/books/9781324131656" },
];

export function collaborationSelection(category?: string, expanded = false) {
  const activeCategory = COLLABORATION_CATEGORIES.some((item) => item.id === category) ? category : "all";
  const matching = AUTHOR_COLLABORATIONS.filter((author) => activeCategory === "all" || author.category === activeCategory);
  return { activeCategory, total: matching.length, authors: expanded ? matching : matching.slice(0, 8) };
}