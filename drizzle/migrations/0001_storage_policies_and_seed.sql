
alter table public.featured_authors add column verification_notes text;

-- STORAGE POLICIES
create policy "Authors upload own documents" on storage.objects for insert to authenticated
  with check (bucket_id = 'author-documents' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "Authors read own documents" on storage.objects for select to authenticated
  using (bucket_id = 'author-documents' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "Authors delete own documents" on storage.objects for delete to authenticated
  using (bucket_id = 'author-documents' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "Admins read all author documents" on storage.objects for select to authenticated
  using (bucket_id = 'author-documents' and public.has_role(auth.uid(), 'admin'));

create policy "Anyone reads site media" on storage.objects for select to anon, authenticated
  using (bucket_id = 'site-media');
create policy "Admins upload site media" on storage.objects for insert to authenticated
  with check (bucket_id = 'site-media' and public.has_role(auth.uid(), 'admin'));
create policy "Admins update site media" on storage.objects for update to authenticated
  using (bucket_id = 'site-media' and public.has_role(auth.uid(), 'admin'));
create policy "Admins delete site media" on storage.objects for delete to authenticated
  using (bucket_id = 'site-media' and public.has_role(auth.uid(), 'admin'));

-- SPECIALIST CATEGORIES
insert into public.specialist_categories (name, description, sort_order) values
 ('Manuscript editing', 'General editing support for a complete manuscript.', 1),
 ('Developmental editing', 'Big-picture feedback on structure, pacing, character and plot.', 2),
 ('Copyediting', 'Line-level corrections for grammar, consistency and clarity.', 3),
 ('Proofreading', 'A final check for typographical and formatting errors.', 4),
 ('Query-letter preparation', 'Help shaping a clear, professional query letter.', 5),
 ('Synopsis preparation', 'Help summarising your full story for submissions.', 6),
 ('Book proposal preparation', 'Support for non-fiction proposals and sample chapters.', 7),
 ('Manuscript formatting', 'Preparing files to standard submission or print layouts.', 8),
 ('Author biography preparation', 'Writing short and long author bios.', 9),
 ('Book descriptions', 'Back-cover and online retailer descriptions.', 10),
 ('Publishing consultation', 'One-to-one guidance on publishing decisions.', 11);

-- ARTICLE CATEGORIES
insert into public.article_categories (slug, name, description, sort_order) values
 ('amazon-kdp-guides', 'Amazon KDP Guides', 'Practical walkthroughs for preparing, listing and maintaining books on Kindle Direct Publishing.', 1),
 ('book-marketing-tips', 'Book Marketing Tips', 'Sustainable ways to help readers discover your book before and after launch.', 2),
 ('self-publishing-advice', 'Self-Publishing Advice', 'Decisions, budgets and workflows for authors who publish independently.', 3),
 ('literary-agent-guidance', 'Literary-Agent Guidance', 'How agents work, how to research them and how to prepare a professional submission.', 4),
 ('traditional-publishing', 'Traditional Publishing', 'What happens inside the traditional route, from acquisition to publication.', 5),
 ('book-formatting', 'Book Formatting', 'Manuscript, print and ebook formatting conventions explained.', 6),
 ('author-branding', 'Author Branding', 'Presenting yourself and your work consistently and credibly.', 7),
 ('publishing-industry-insights', 'Publishing Industry Insights', 'Context on how the publishing business is organised and how to read an offer.', 8);

-- FEATURED AUTHOR RESEARCH LEADS (not public until verified + published)
insert into public.featured_authors (slug, author_name, book_title, amazon_url, agent_name, agency, publisher, imprint, verification_status, verification_notes, reference_links, sort_order) values
 ('stephen-king', 'Stephen King', '''Salem''s Lot', 'https://www.amazon.com/Salems-Lot-Stephen-King-ebook/dp/B0019LV31E/', 'Chuck Verrill', 'Darhansoff & Verrill', 'Simon & Schuster', 'Scribner', 'needs_correction',
  'Agent confirmed via agency site. The first US edition (1975) was published by Doubleday; confirm which edition the Amazon link and publisher fields should describe.',
  '[{"label":"Stephen King official site","url":"https://stephenking.com/works/novel/salems-lot.html"},{"label":"Darhansoff & Verrill","url":"https://www.dvagency.com/stephen-king"}]', 1),
 ('colleen-hoover', 'Colleen Hoover', 'Verity', 'https://www.amazon.com/Verity-Colleen-Hoover-ebook/dp/B09H6T8LTR', 'Jane Dystel & Miriam Goderich', 'Dystel, Goderich & Bourret', 'Simon & Schuster', 'Atria Books', 'needs_correction',
  'Agency confirmed. Research suggests the US trade edition of Verity is published by Grand Central Publishing (Hachette), not Atria. Confirm before publishing.',
  '[{"label":"Publishers Weekly","url":"https://www.publishersweekly.com/pw/newsbrief/index.html?record=3437"},{"label":"Dystel, Goderich & Bourret","url":"https://www.dystel.com/"}]', 2),
 ('rebecca-yarros', 'Rebecca Yarros', 'Threshing Day (The Empyrean)', 'https://www.amazon.com/Threshing-Day-Empyrean-Rebecca-Yarros-ebook/dp/B0GZ14SN6W', 'Louise Fury', null, 'Entangled Publishing', null, 'awaiting_verification',
  'Book and publisher found in retailer listings. Agent and agency not yet confirmed.', '[]', 3),
 ('sarah-j-maas', 'Sarah J. Maas', 'A Court of Splintered Harmony (A Court of Thorns and Roses)', 'https://www.amazon.com/Court-Splintered-Harmony-Thorns-Roses-ebook/dp/B0GR711WBV', 'Tamar Rydzinski', null, 'Bloomsbury Publishing', null, 'awaiting_verification',
  'Book and publisher confirmed on Bloomsbury site. Agent and agency not yet confirmed.',
  '[{"label":"Bloomsbury","url":"https://www.bloomsbury.com/us/court-of-splintered-harmony-9781639739134/"}]', 4),
 ('john-grisham', 'John Grisham', 'The French Illusion', 'https://www.amazon.com/French-Illusion-Novel-Book-ebook/dp/B0GPBD57P2', 'David Gernert', 'The Gernert Company', 'Penguin Random House', 'Doubleday', 'awaiting_verification',
  'Book, publisher and imprint found in trade listings. Agent not yet independently confirmed.',
  '[{"label":"Library Journal prepub alert","url":"https://www.libraryjournal.com/story/Prepub-Alert-September-2026-Titles"}]', 5),
 ('brandon-sanderson', 'Brandon Sanderson', 'The Fires of December', 'https://www.amazon.com/Fires-December-Hoids-Travails-ebook/dp/B0GX3GNZTR', 'Joshua Bilmes', null, 'Macmillan', 'Tor Books', 'awaiting_verification',
  'Book found in press coverage. Publisher, imprint and agent not yet confirmed.', '[]', 6),
 ('r-f-kuang', 'R. F. Kuang', 'Taipei Story', 'https://www.amazon.com/Taipei-Story-R-F-Kuang-ebook/dp/B0GBZS9FMG', 'Hannah Bowman', null, 'HarperCollins', 'William Morrow / Harper Voyager', 'needs_correction',
  'US listings show William Morrow (not Harper Voyager). Agent not yet confirmed.',
  '[{"label":"Library Journal prepub alert","url":"https://www.libraryjournal.com/story/Prepub-Alert-September-2026-Titles"}]', 7),
 ('john-green', 'John Green', 'Hollywood Ending', 'https://www.amazon.com/Hollywood-Ending-John-Green-ebook/dp/B0GSTLM6HS', 'Jodi Reamer', 'Writers House', 'Penguin Random House', 'Dutton Books', 'needs_correction',
  'Library listings give the title as "Hollywood, Ending" (with a comma). Agent not yet independently confirmed.',
  '[{"label":"Library Journal prepub alert","url":"https://www.libraryjournal.com/story/Prepub-Alert-September-2026-Titles"}]', 8),
 ('stephenie-meyer', 'Stephenie Meyer', 'Twilight', 'https://www.amazon.com/Twilight-Saga-Book-1-ebook/dp/B000QRIGLW', 'Jodi Reamer', 'Writers House', 'Hachette Book Group', 'Little, Brown and Company', 'awaiting_verification',
  'Publisher and imprint consistent with public records. Agent not yet independently confirmed.', '[]', 9),
 ('taylor-jenkins-reid', 'Taylor Jenkins Reid', 'Atmosphere', 'https://www.amazon.com/Atmosphere-Story-Taylor-Jenkins-Reid-ebook/dp/B0DKW527GX', 'Celeste Fine', null, 'Penguin Random House', 'Ballantine Books', 'awaiting_verification',
  'Book, publisher and imprint confirmed via PRH. Agent not yet confirmed.',
  '[{"label":"Penguin Random House","url":"https://penguinrandomhouselibrary.com/book/?isbn=9780593158715"}]', 10),
 ('kristin-hannah', 'Kristin Hannah', 'The Women', 'https://www.amazon.com/Women-Novel-Kristin-Hannah-ebook/dp/B0C1X97LW7', 'Andrea Cirillo', 'Jane Rotrosen Agency', 'Macmillan', 'St. Martin''s Press', 'awaiting_verification',
  'Publisher and imprint confirmed via Macmillan. Agent not yet independently confirmed.',
  '[{"label":"Macmillan","url":"https://static.macmillan.com/static/smp/the-women/"}]', 11),
 ('gillian-flynn', 'Gillian Flynn', 'Gone Girl', 'https://www.amazon.com/Gone-Girl-Novel-Gillian-Flynn-ebook/dp/B006LSZECO', 'Stephanie Kip Rostan', 'Levine Greenberg Rostan', 'Penguin Random House', 'Crown', 'awaiting_verification',
  'Publisher and imprint confirmed via PRH. Agent not yet independently confirmed.',
  '[{"label":"Penguin Random House","url":"https://www.penguinrandomhouse.com/books/196906/gone-girl-special-edition-by-gillian-flynn/"}]', 12),
 ('amor-towles', 'Amor Towles', 'A Gentleman in Moscow', 'https://www.amazon.com/Gentleman-Moscow-Novel-Amor-Towles-ebook/dp/B01COJUEZ0', 'Dorian Karchmar', 'WME', 'Penguin Random House', 'Viking', 'awaiting_verification',
  'Publisher and imprint confirmed via PRH. Agent not yet independently confirmed.',
  '[{"label":"Penguin Random House","url":"https://www.penguinrandomhouse.com/books/311564/a-gentleman-in-moscow-by-amor-towles/"}]', 13),
 ('celeste-ng', 'Celeste Ng', 'Fourteen Days', 'https://www.amazon.com/Fourteen-Days-Unauthorized-Margaret-Atwood-ebook/dp/B09PGCJQSK', 'Julie Barer', 'The Book Group', 'Penguin Random House', 'Penguin Press', 'needs_correction',
  'Fourteen Days is a collaborative novel (edited by Margaret Atwood and Douglas Preston) with many contributors; confirm whether it suits an author-specific profile for Celeste Ng. Agent not yet confirmed.', '[]', 14),
 ('leigh-bardugo', 'Leigh Bardugo', 'Dead Beat (Ninth House)', 'https://www.amazon.com/Dead-Beat-Ninth-House-Book-ebook/dp/B0GMK2XK1Q', 'Joanna Volpe', 'New Leaf Literary & Media', 'Macmillan', 'Henry Holt / Flatiron Books', 'needs_correction',
  'The Ninth House series is published by Flatiron Books (Macmillan), not Henry Holt. Agent not yet independently confirmed.',
  '[{"label":"Flatiron Books","url":"https://static.macmillan.com/static/fib/hell-bent/"}]', 15);

-- PORTFOLIO DEMONSTRATION SAMPLES
insert into public.portfolio_samples (title, category, description, content, is_demo, is_published, sort_order) values
 ('Query letter structure (fictional novel)', 'Query-letter examples', 'An annotated example built around an invented manuscript to show structure, not a real client project.',
  $md$**Dear [Agent Name],**

I am seeking representation for *THE LANTERN KEEPER'S DAUGHTER*, a 92,000-word historical novel set on the Cornish coast in 1893.

*[Hook — one or two sentences on the protagonist, what she wants and what stands in her way.]*

*[Stakes — what happens if she fails, and the choice she must make.]*

*[Why this agent — a specific, honest reason drawn from their published wish list or client list.]*

*[Short author bio relevant to the book.]*

Thank you for your time and consideration.$md$, true, true, 1),
 ('One-page synopsis layout (fictional novel)', 'Synopsis examples', 'A demonstration of how a synopsis covers the full arc, including the ending.',
  $md$A synopsis tells the **whole** story in present tense, third person, including the ending. This demonstration shows the shape:

1. **Opening situation** — who the protagonist is and what is normal.
2. **Inciting incident** — what disrupts that normal.
3. **Rising complications** — two or three key turning points.
4. **Crisis and climax** — the decisive choice.
5. **Resolution** — how it ends and what has changed.$md$, true, true, 2),
 ('Retailer book description (fictional title)', 'Amazon book descriptions', 'A demonstration of a reader-focused online description for an invented book.',
  $md$**A lighthouse. A missing logbook. A secret the sea has kept for forty years.**

*[Two short paragraphs introducing the protagonist, the central question and the emotional promise of the book — without spoilers.]*

*[A closing line that tells readers what kind of experience to expect.]*$md$, true, true, 3);
