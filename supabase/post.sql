-- Likes and comments for the About post. Run once in the Supabase SQL editor.
-- To remove a comment, delete its row in Table Editor > post_comments.

create table if not exists post_comments (
  id bigint generated always as identity primary key,
  name text not null check (char_length(trim(name)) between 1 and 40),
  body text not null check (char_length(trim(body)) between 1 and 300),
  created_at timestamptz not null default now()
);

create table if not exists post_likes (
  visitor uuid primary key,
  created_at timestamptz not null default now()
);

alter table post_comments enable row level security;
alter table post_likes enable row level security;

-- Visitors can read and add comments, but not edit or delete them.
create policy "read comments" on post_comments for select to anon using (true);
create policy "add comments" on post_comments for insert to anon with check (true);

-- Visitors can like and unlike; the like count is the number of rows.
create policy "read likes" on post_likes for select to anon using (true);
create policy "like" on post_likes for insert to anon with check (true);
create policy "unlike" on post_likes for delete to anon using (true);
