create table public.featured_author_books (
  id uuid primary key default gen_random_uuid(),
  author_slug text not null references public.featured_authors(slug) on update cascade on delete cascade,
  title text not null,
  year integer,
  publisher text,
  imprint text,
  isbn13 text,
  cover_url text,
  book_url text,
  source_label text,
  source_url text,
  is_published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
create index featured_author_books_author_idx on public.featured_author_books(author_slug, sort_order);
grant select on public.featured_author_books to anon, authenticated;
grant insert, update, delete on public.featured_author_books to authenticated;
grant all on public.featured_author_books to service_role;
alter table public.featured_author_books enable row level security;
create policy "Public books of visible authors" on public.featured_author_books for select to anon, authenticated
  using (is_published = true and exists (select 1 from public.featured_authors fa where fa.slug = author_slug and fa.verification_status = 'verified' and fa.is_published = true));
create policy "Admin featured books all" on public.featured_author_books for all to authenticated
  using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));
alter table public.featured_authors add column if not exists isbn13 text;