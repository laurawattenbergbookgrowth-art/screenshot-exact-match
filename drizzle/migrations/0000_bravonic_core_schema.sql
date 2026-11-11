
-- ROLES
create type public.app_role as enum ('admin', 'user');
create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, anon;

create policy "Users read own roles" on public.user_roles for select to authenticated using (auth.uid() = user_id);
create policy "Admins read all roles" on public.user_roles for select to authenticated using (public.has_role(auth.uid(), 'admin'));

create or replace function public.touch_updated_at() returns trigger language plpgsql set search_path = public as $$
begin new.updated_at = now(); return new; end; $$;

-- PROFILES
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text,
  country text,
  website text,
  bio text,
  client_status text not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;
create policy "Own profile read" on public.profiles for select to authenticated using (auth.uid() = id);
create policy "Own profile insert" on public.profiles for insert to authenticated with check (auth.uid() = id);
create policy "Own profile update" on public.profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);
create policy "Admin profiles read" on public.profiles for select to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "Admin profiles update" on public.profiles for update to authenticated using (public.has_role(auth.uid(), 'admin'));
create trigger profiles_touch before update on public.profiles for each row execute function public.touch_updated_at();

-- Prevent non-admins changing their own client_status
create or replace function public.guard_profile_status() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.client_status is distinct from old.client_status and not public.has_role(auth.uid(), 'admin') then
    new.client_status = old.client_status;
  end if;
  return new;
end; $$;
create trigger profiles_guard_status before update on public.profiles for each row execute function public.guard_profile_status();

create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, email)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'), new.email)
  on conflict (id) do nothing;
  insert into public.user_roles (user_id, role) values (new.id, 'user') on conflict do nothing;
  if new.email_confirmed_at is not null and lower(new.email) = 'bravoniccoreteam@proton.me' then
    insert into public.user_roles (user_id, role) values (new.id, 'admin') on conflict do nothing;
  end if;
  return new;
end; $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

create or replace function public.handle_user_confirmed() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.email_confirmed_at is not null and old.email_confirmed_at is null and lower(new.email) = 'bravoniccoreteam@proton.me' then
    insert into public.user_roles (user_id, role) values (new.id, 'admin') on conflict do nothing;
  end if;
  return new;
end; $$;
create trigger on_auth_user_confirmed after update of email_confirmed_at on auth.users for each row execute function public.handle_user_confirmed();

-- NOTIFICATIONS
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  title text not null,
  body text,
  link text,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);
grant select, insert, update, delete on public.notifications to authenticated;
grant all on public.notifications to service_role;
alter table public.notifications enable row level security;
create policy "Own notifications read" on public.notifications for select to authenticated using (auth.uid() = user_id);
create policy "Own notifications update" on public.notifications for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Own notifications delete" on public.notifications for delete to authenticated using (auth.uid() = user_id);
create policy "Admin notifications all" on public.notifications for all to authenticated using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));

create or replace function public.notify_user(_user_id uuid, _title text, _body text, _link text) returns void
language sql security definer set search_path = public as $$
  insert into public.notifications (user_id, title, body, link) values (_user_id, _title, _body, _link);
$$;
revoke execute on function public.notify_user(uuid, text, text, text) from public, anon, authenticated;

-- BOOKS
create table public.books (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  title text not null,
  genre text,
  category text,
  word_count integer,
  manuscript_status text,
  description text,
  publishing_goal text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update, delete on public.books to authenticated;
grant all on public.books to service_role;
alter table public.books enable row level security;
create policy "Own books all" on public.books for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Admin books read" on public.books for select to authenticated using (public.has_role(auth.uid(), 'admin'));
create trigger books_touch before update on public.books for each row execute function public.touch_updated_at();

-- ASSESSMENTS
create type public.assessment_status as enum ('submitted', 'in_review', 'completed', 'closed');
create type public.result_status as enum ('meets_requirement', 'needs_improvement', 'missing', 'not_yet_reviewed');

create table public.assessment_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  book_id uuid references public.books(id) on delete set null,
  full_name text not null,
  email text not null,
  country text,
  website text,
  book_title text not null,
  genre text,
  category text,
  word_count integer,
  manuscript_status text,
  book_description text,
  publishing_goal text,
  target_name text,
  target_company text,
  target_website text,
  guidelines_url text,
  consent_given boolean not null default false,
  status public.assessment_status not null default 'submitted',
  results_shared boolean not null default false,
  summary text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  completed_at timestamptz
);
grant select, insert, update, delete on public.assessment_requests to authenticated;
grant all on public.assessment_requests to service_role;
alter table public.assessment_requests enable row level security;
create policy "Own assessments read" on public.assessment_requests for select to authenticated using (auth.uid() = user_id);
create policy "Own assessments insert" on public.assessment_requests for insert to authenticated
  with check (auth.uid() = user_id and consent_given = true and status = 'submitted' and results_shared = false and summary is null);
create policy "Admin assessments all" on public.assessment_requests for all to authenticated using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));
create trigger assessments_touch before update on public.assessment_requests for each row execute function public.touch_updated_at();

create table public.assessment_results (
  id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references public.assessment_requests(id) on delete cascade,
  requirement text not null,
  material text,
  status public.result_status not null default 'not_yet_reviewed',
  explanation text,
  next_step text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
grant select, insert, update, delete on public.assessment_results to authenticated;
grant all on public.assessment_results to service_role;
alter table public.assessment_results enable row level security;
create policy "Own shared results read" on public.assessment_results for select to authenticated using (
  exists (select 1 from public.assessment_requests a where a.id = assessment_id and a.user_id = auth.uid() and a.results_shared = true));
create policy "Admin results all" on public.assessment_results for all to authenticated using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));

create table public.assessment_review_notes (
  id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references public.assessment_requests(id) on delete cascade,
  author_id uuid,
  note text not null,
  created_at timestamptz not null default now()
);
grant select, insert, update, delete on public.assessment_review_notes to authenticated;
grant all on public.assessment_review_notes to service_role;
alter table public.assessment_review_notes enable row level security;
create policy "Admin notes all" on public.assessment_review_notes for all to authenticated using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));

-- RESEARCH
create type public.research_status as enum ('requested', 'quoted', 'in_progress', 'delivered', 'closed');
create table public.research_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  book_title text not null,
  genre text,
  category text,
  target_audience text,
  word_count integer,
  comparable_titles text,
  scope text,
  notes text,
  status public.research_status not null default 'requested',
  deliverable_summary text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update, delete on public.research_requests to authenticated;
grant all on public.research_requests to service_role;
alter table public.research_requests enable row level security;
create policy "Own research read" on public.research_requests for select to authenticated using (auth.uid() = user_id);
create policy "Own research insert" on public.research_requests for insert to authenticated with check (auth.uid() = user_id and status = 'requested' and deliverable_summary is null);
create policy "Admin research all" on public.research_requests for all to authenticated using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));
create trigger research_touch before update on public.research_requests for each row execute function public.touch_updated_at();

create table public.research_agents (
  id uuid primary key default gen_random_uuid(),
  research_request_id uuid not null references public.research_requests(id) on delete cascade,
  agent_name text not null,
  agency text,
  website_url text,
  guidelines_url text,
  fit_notes text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
grant select, insert, update, delete on public.research_agents to authenticated;
grant all on public.research_agents to service_role;
alter table public.research_agents enable row level security;
create policy "Own delivered agents read" on public.research_agents for select to authenticated using (
  exists (select 1 from public.research_requests r where r.id = research_request_id and r.user_id = auth.uid() and r.status in ('delivered','closed')));
create policy "Admin research agents all" on public.research_agents for all to authenticated using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));

-- SPECIALISTS
create table public.specialist_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text,
  is_active boolean not null default true,
  sort_order integer not null default 0
);
grant select on public.specialist_categories to anon, authenticated;
grant insert, update, delete on public.specialist_categories to authenticated;
grant all on public.specialist_categories to service_role;
alter table public.specialist_categories enable row level security;
create policy "Public active categories" on public.specialist_categories for select to anon, authenticated using (is_active = true);
create policy "Admin categories all" on public.specialist_categories for all to authenticated using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));

create type public.introduction_status as enum ('new', 'matching', 'introduced', 'declined', 'closed');
create table public.specialist_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid,
  full_name text not null,
  email text not null,
  service text not null,
  book_title text,
  project_description text not null,
  status public.introduction_status not null default 'new',
  communication_log text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant insert on public.specialist_requests to anon;
grant select, insert, update, delete on public.specialist_requests to authenticated;
grant all on public.specialist_requests to service_role;
alter table public.specialist_requests enable row level security;
create policy "Anyone submits intro request" on public.specialist_requests for insert to anon, authenticated
  with check (status = 'new' and communication_log is null and (user_id is null or user_id = auth.uid()));
create policy "Own intro requests read" on public.specialist_requests for select to authenticated using (user_id = auth.uid());
create policy "Admin intro all" on public.specialist_requests for all to authenticated using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));
create trigger specialist_touch before update on public.specialist_requests for each row execute function public.touch_updated_at();

-- DOCUMENTS
create table public.documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  assessment_id uuid references public.assessment_requests(id) on delete set null,
  doc_type text not null,
  file_name text not null,
  storage_path text not null,
  size_bytes bigint,
  created_at timestamptz not null default now()
);
grant select, insert, update, delete on public.documents to authenticated;
grant all on public.documents to service_role;
alter table public.documents enable row level security;
create policy "Own documents all" on public.documents for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Admin documents read" on public.documents for select to authenticated using (public.has_role(auth.uid(), 'admin'));

-- QUOTES & INVOICES
create table public.billing_documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  kind text not null default 'quote',
  reference text,
  title text not null,
  description text,
  amount numeric(12,2),
  currency text not null default 'USD',
  status text not null default 'draft',
  related_research_id uuid references public.research_requests(id) on delete set null,
  due_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update, delete on public.billing_documents to authenticated;
grant all on public.billing_documents to service_role;
alter table public.billing_documents enable row level security;
create policy "Own billing read" on public.billing_documents for select to authenticated using (auth.uid() = user_id and status <> 'draft');
create policy "Admin billing all" on public.billing_documents for all to authenticated using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));
create trigger billing_touch before update on public.billing_documents for each row execute function public.touch_updated_at();

-- MESSAGES
create table public.messages (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null,
  sender_id uuid not null,
  from_admin boolean not null default false,
  subject text,
  body text not null,
  created_at timestamptz not null default now()
);
grant select, insert on public.messages to authenticated;
grant all on public.messages to service_role;
alter table public.messages enable row level security;
create policy "Own messages read" on public.messages for select to authenticated using (auth.uid() = client_id);
create policy "Own messages send" on public.messages for insert to authenticated with check (auth.uid() = client_id and auth.uid() = sender_id and from_admin = false);
create policy "Admin messages read" on public.messages for select to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "Admin messages send" on public.messages for insert to authenticated with check (public.has_role(auth.uid(), 'admin') and sender_id = auth.uid() and from_admin = true);

-- PUBLIC SUBMISSIONS
create table public.contact_enquiries (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  enquiry_type text not null,
  subject text not null,
  message text not null,
  status text not null default 'new',
  created_at timestamptz not null default now()
);
grant insert on public.contact_enquiries to anon;
grant select, insert, update, delete on public.contact_enquiries to authenticated;
grant all on public.contact_enquiries to service_role;
alter table public.contact_enquiries enable row level security;
create policy "Anyone sends enquiry" on public.contact_enquiries for insert to anon, authenticated with check (status = 'new');
create policy "Admin enquiries all" on public.contact_enquiries for all to authenticated using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));

create table public.author_feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid,
  full_name text not null,
  email text not null,
  service_used text,
  message text not null,
  permission_to_publish boolean not null default false,
  status text not null default 'new',
  created_at timestamptz not null default now()
);
grant insert on public.author_feedback to anon;
grant select, insert, update, delete on public.author_feedback to authenticated;
grant all on public.author_feedback to service_role;
alter table public.author_feedback enable row level security;
create policy "Anyone sends feedback" on public.author_feedback for insert to anon, authenticated with check (status = 'new' and (user_id is null or user_id = auth.uid()));
create policy "Admin feedback all" on public.author_feedback for all to authenticated using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));

-- PUBLIC CONTENT
create type public.verification_status as enum ('awaiting_verification', 'verified', 'needs_correction', 'unpublished');

create table public.featured_authors (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  author_name text not null,
  book_title text not null,
  amazon_url text,
  agent_name text,
  agency text,
  publisher text,
  imprint text,
  author_photo_url text,
  author_photo_credit text,
  cover_url text,
  cover_credit text,
  author_bio text,
  book_summary text,
  reference_links jsonb not null default '[]'::jsonb,
  verification_status public.verification_status not null default 'awaiting_verification',
  is_published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.featured_authors to anon, authenticated;
grant insert, update, delete on public.featured_authors to authenticated;
grant all on public.featured_authors to service_role;
alter table public.featured_authors enable row level security;
create policy "Public verified authors" on public.featured_authors for select to anon, authenticated using (verification_status = 'verified' and is_published = true);
create policy "Admin featured all" on public.featured_authors for all to authenticated using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));
create trigger featured_touch before update on public.featured_authors for each row execute function public.touch_updated_at();

create table public.literary_agents (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  agency text,
  genres text,
  submission_preferences text,
  website_url text,
  guidelines_url text,
  public_info text,
  verification_status public.verification_status not null default 'awaiting_verification',
  is_published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.literary_agents to anon, authenticated;
grant insert, update, delete on public.literary_agents to authenticated;
grant all on public.literary_agents to service_role;
alter table public.literary_agents enable row level security;
create policy "Public verified agents" on public.literary_agents for select to anon, authenticated using (verification_status = 'verified' and is_published = true);
create policy "Admin agents all" on public.literary_agents for all to authenticated using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));
create trigger agents_touch before update on public.literary_agents for each row execute function public.touch_updated_at();

create table public.publishers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  imprints text,
  description text,
  submission_policy text,
  website_url text,
  guidelines_url text,
  verification_status public.verification_status not null default 'awaiting_verification',
  is_published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.publishers to anon, authenticated;
grant insert, update, delete on public.publishers to authenticated;
grant all on public.publishers to service_role;
alter table public.publishers enable row level security;
create policy "Public verified publishers" on public.publishers for select to anon, authenticated using (verification_status = 'verified' and is_published = true);
create policy "Admin publishers all" on public.publishers for all to authenticated using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));
create trigger publishers_touch before update on public.publishers for each row execute function public.touch_updated_at();

create table public.article_categories (
  slug text primary key,
  name text not null,
  description text,
  image_url text,
  sort_order integer not null default 0
);
grant select on public.article_categories to anon, authenticated;
grant insert, update, delete on public.article_categories to authenticated;
grant all on public.article_categories to service_role;
alter table public.article_categories enable row level security;
create policy "Public categories" on public.article_categories for select to anon, authenticated using (true);
create policy "Admin article categories all" on public.article_categories for all to authenticated using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));

create table public.articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  category_slug text not null references public.article_categories(slug) on update cascade,
  title text not null,
  excerpt text,
  body text not null default '',
  byline text not null default 'Bravonic Coreteam Editorial',
  cover_url text,
  is_demo boolean not null default false,
  status text not null default 'draft',
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.articles to anon, authenticated;
grant insert, update, delete on public.articles to authenticated;
grant all on public.articles to service_role;
alter table public.articles enable row level security;
create policy "Public published articles" on public.articles for select to anon, authenticated using (status = 'published');
create policy "Admin articles all" on public.articles for all to authenticated using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));
create trigger articles_touch before update on public.articles for each row execute function public.touch_updated_at();

create table public.testimonials (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  context text,
  quote text not null,
  permission_confirmed boolean not null default false,
  is_published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
grant select on public.testimonials to anon, authenticated;
grant insert, update, delete on public.testimonials to authenticated;
grant all on public.testimonials to service_role;
alter table public.testimonials enable row level security;
create policy "Public permitted testimonials" on public.testimonials for select to anon, authenticated using (is_published = true and permission_confirmed = true);
create policy "Admin testimonials all" on public.testimonials for all to authenticated using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));

create table public.client_showcase (
  id uuid primary key default gen_random_uuid(),
  kind text not null default 'author',
  name text not null,
  book_title text,
  description text,
  bravonic_role text,
  image_url text,
  external_url text,
  permission_confirmed boolean not null default false,
  outcome_verified boolean not null default false,
  is_published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
grant select on public.client_showcase to anon, authenticated;
grant insert, update, delete on public.client_showcase to authenticated;
grant all on public.client_showcase to service_role;
alter table public.client_showcase enable row level security;
create policy "Public permitted showcase" on public.client_showcase for select to anon, authenticated
  using (is_published = true and permission_confirmed = true and (kind <> 'book' or outcome_verified = true));
create policy "Admin showcase all" on public.client_showcase for all to authenticated using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));

create table public.portfolio_samples (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null,
  description text,
  content text,
  image_url text,
  is_demo boolean not null default true,
  is_published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
grant select on public.portfolio_samples to anon, authenticated;
grant insert, update, delete on public.portfolio_samples to authenticated;
grant all on public.portfolio_samples to service_role;
alter table public.portfolio_samples enable row level security;
create policy "Public portfolio" on public.portfolio_samples for select to anon, authenticated using (is_published = true);
create policy "Admin portfolio all" on public.portfolio_samples for all to authenticated using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));

create table public.team_members (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  title text,
  bio text,
  responsibilities text,
  experience text,
  photo_url text,
  is_published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
grant select on public.team_members to anon, authenticated;
grant insert, update, delete on public.team_members to authenticated;
grant all on public.team_members to service_role;
alter table public.team_members enable row level security;
create policy "Public team" on public.team_members for select to anon, authenticated using (is_published = true);
create policy "Admin team all" on public.team_members for all to authenticated using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));

create table public.site_settings (
  id integer primary key default 1 check (id = 1),
  hero_headline text,
  hero_description text,
  contact_email text,
  contact_note text,
  social_links jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);
grant select on public.site_settings to anon, authenticated;
grant update, insert on public.site_settings to authenticated;
grant all on public.site_settings to service_role;
alter table public.site_settings enable row level security;
create policy "Public settings" on public.site_settings for select to anon, authenticated using (true);
create policy "Admin settings all" on public.site_settings for all to authenticated using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));
create trigger settings_touch before update on public.site_settings for each row execute function public.touch_updated_at();
insert into public.site_settings (id) values (1);

-- NOTIFICATION TRIGGERS
create or replace function public.on_assessment_change() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'UPDATE' then
    if new.status is distinct from old.status then
      perform public.notify_user(new.user_id, 'Assessment status updated',
        'Your assessment for "' || new.book_title || '" is now ' || replace(new.status::text, '_', ' ') || '.', '/portal/assessments/' || new.id);
    end if;
    if new.results_shared = true and old.results_shared = false then
      perform public.notify_user(new.user_id, 'Assessment results are ready',
        'Your submission-readiness results for "' || new.book_title || '" are available to view.', '/portal/assessments/' || new.id);
    end if;
  end if;
  return new;
end; $$;
create trigger assessment_notify after update on public.assessment_requests for each row execute function public.on_assessment_change();

create or replace function public.on_research_change() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.status is distinct from old.status then
    perform public.notify_user(new.user_id, 'Agent research update',
      'Your literary-agent research request for "' || new.book_title || '" is now ' || replace(new.status::text, '_', ' ') || '.', '/portal/requests');
  end if;
  return new;
end; $$;
create trigger research_notify after update on public.research_requests for each row execute function public.on_research_change();

create or replace function public.on_specialist_change() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.user_id is not null and new.status is distinct from old.status then
    perform public.notify_user(new.user_id, 'Specialist introduction update',
      'Your introduction request (' || new.service || ') is now ' || new.status::text || '.', '/portal/requests');
  end if;
  return new;
end; $$;
create trigger specialist_notify after update on public.specialist_requests for each row execute function public.on_specialist_change();

create or replace function public.on_message_insert() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.from_admin then
    perform public.notify_user(new.client_id, 'New message from Bravonic Coreteam', left(new.body, 140), '/portal/messages');
  end if;
  return new;
end; $$;
create trigger message_notify after insert on public.messages for each row execute function public.on_message_insert();

create or replace function public.on_billing_change() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.status <> 'draft' and (tg_op = 'INSERT' or new.status is distinct from old.status) then
    perform public.notify_user(new.user_id, initcap(new.kind) || ' ' || new.status, new.title, '/portal/billing');
  end if;
  return new;
end; $$;
create trigger billing_notify after insert or update on public.billing_documents for each row execute function public.on_billing_change();
