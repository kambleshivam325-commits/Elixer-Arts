create table public.artworks (
  id bigint generated always as identity primary key,
  title text not null, cat text, medium text, size text,
  price numeric not null default 0, descr text, img text,
  created_at timestamptz not null default now()
);
alter table public.artworks enable row level security;
grant select on public.artworks to anon, authenticated;
grant insert, update, delete on public.artworks to authenticated;

create policy "public read" on public.artworks for select using (true);
create policy "admin write" on public.artworks for all to authenticated
  using ((auth.jwt()->>'email') = 'kambleshivam325@gmail.com')
  with check ((auth.jwt()->>'email') = 'kambleshivam325@gmail.com');

insert into storage.buckets (id, name, public) values ('artworks','artworks', true);
create policy "admin files" on storage.objects for all to authenticated
  using (bucket_id = 'artworks' and (auth.jwt()->>'email') = 'kambleshivam325@gmail.com')
  with check (bucket_id = 'artworks' and (auth.jwt()->>'email') = 'kambleshivam325@gmail.com');
