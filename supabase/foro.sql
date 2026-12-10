-- Foro de Tronx: esquema para Supabase.
-- Cómo usarlo: Supabase > SQL Editor > pegar todo este archivo > Run. Se puede volver a correr sin romper nada.

-- ---------- perfiles ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null default '' check (char_length(name) between 0 and 24),
  handle text not null check (handle ~ '^[a-z0-9_]{3,20}$'),
  frame text not null default '' check (frame ~ '^[a-z0-9_]{0,24}$'),
  pin text not null default '' check (pin ~ '^[a-z0-9_]{0,24}$'),
  led text not null default '' check (led ~ '^[a-z0-9_]{0,24}$'),
  banned boolean not null default false,
  created_at timestamptz not null default now()
);

-- Al crear la cuenta se asigna un apodo aleatorio: no se usa el nombre real de Google.
create or replace function public.foro_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare h text := 'tronx' || substr(md5(random()::text || new.id::text), 1, 5);
begin
  insert into public.profiles (id, name, handle) values (new.id, initcap(h), h)
  on conflict (id) do nothing;
  return new;
end $$;
drop trigger if exists foro_on_signup on auth.users;
create trigger foro_on_signup after insert on auth.users for each row execute function public.foro_new_user();

-- ---------- publicaciones, comentarios, me gusta, reportes y bloqueos ----------
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  author uuid not null references public.profiles (id) on delete cascade,
  kind text not null check (kind in ('note', 'text', 'sticker', 'image')),
  title text not null default '' check (char_length(title) <= 120),
  body text not null default '' check (char_length(body) <= 5000),
  media_path text check (media_path is null or media_path ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}\.(png|jpg|webp)$'),
  hidden boolean not null default false,
  likes_count int not null default 0,
  comments_count int not null default 0,
  reports_count int not null default 0,
  created_at timestamptz not null default now(),
  edited_at timestamptz,
  constraint posts_media_needed check (kind in ('note', 'text') or media_path is not null),
  constraint posts_text_needed check (kind not in ('note', 'text') or char_length(body) + char_length(title) > 0 or media_path is not null)
);
create index if not exists posts_feed on public.posts (created_at desc) where not hidden;
create index if not exists posts_author on public.posts (author);

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts (id) on delete cascade,
  author uuid not null references public.profiles (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 1000),
  hidden boolean not null default false,
  reports_count int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists comments_post on public.comments (post_id, created_at);
create index if not exists comments_author on public.comments (author);

create table if not exists public.likes (
  post_id uuid not null references public.posts (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  primary key (post_id, user_id)
);
create index if not exists likes_user on public.likes (user_id);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter uuid not null references public.profiles (id) on delete cascade,
  post_id uuid references public.posts (id) on delete cascade,
  comment_id uuid references public.comments (id) on delete cascade,
  reason text not null default '' check (char_length(reason) <= 200),
  created_at timestamptz not null default now(),
  check ((post_id is null) <> (comment_id is null)),
  unique (reporter, post_id),
  unique (reporter, comment_id)
);
create index if not exists reports_post on public.reports (post_id);
create index if not exists reports_comment on public.reports (comment_id);

create table if not exists public.blocks (
  blocker uuid not null references public.profiles (id) on delete cascade,
  blocked uuid not null references public.profiles (id) on delete cascade,
  primary key (blocker, blocked),
  check (blocker <> blocked)
);
create index if not exists blocks_blocked on public.blocks (blocked);

-- ---------- contadores, límites y ocultado automático ----------
create or replace function public.foro_limit() returns trigger
language plpgsql security definer set search_path = '' as $$
declare n int; lim int;
begin
  if exists (select 1 from public.profiles where id = new.author and banned) then
    raise exception 'cuenta suspendida';
  end if;
  if tg_table_name = 'posts' then
    lim := 10; select count(*) into n from public.posts where author = new.author and created_at > now() - interval '1 hour';
  else
    lim := 40; select count(*) into n from public.comments where author = new.author and created_at > now() - interval '1 hour';
  end if;
  if n >= lim then raise exception 'demasiadas publicaciones seguidas, probá más tarde'; end if;
  return new;
end $$;
drop trigger if exists foro_limit_posts on public.posts;
create trigger foro_limit_posts before insert on public.posts for each row execute function public.foro_limit();
drop trigger if exists foro_limit_comments on public.comments;
create trigger foro_limit_comments before insert on public.comments for each row execute function public.foro_limit();

create or replace function public.foro_counts() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_table_name = 'likes' then
    if tg_op = 'INSERT' then update public.posts set likes_count = likes_count + 1 where id = new.post_id;
    else update public.posts set likes_count = greatest(0, likes_count - 1) where id = old.post_id; end if;
  elsif tg_table_name = 'comments' then
    if tg_op = 'INSERT' then update public.posts set comments_count = comments_count + 1 where id = new.post_id;
    else update public.posts set comments_count = greatest(0, comments_count - 1) where id = old.post_id; end if;
  end if;
  return null;
end $$;
drop trigger if exists foro_cnt_likes on public.likes;
create trigger foro_cnt_likes after insert or delete on public.likes for each row execute function public.foro_counts();
drop trigger if exists foro_cnt_comments on public.comments;
create trigger foro_cnt_comments after insert or delete on public.comments for each row execute function public.foro_counts();

-- Con 3 reportes de personas distintas, la publicación o el comentario se oculta hasta que lo revises.
create or replace function public.foro_report() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.post_id is not null then
    update public.posts set reports_count = reports_count + 1, hidden = hidden or reports_count + 1 >= 3 where id = new.post_id;
  else
    update public.comments set reports_count = reports_count + 1, hidden = hidden or reports_count + 1 >= 3 where id = new.comment_id;
  end if;
  return null;
end $$;
drop trigger if exists foro_on_report on public.reports;
create trigger foro_on_report after insert on public.reports for each row execute function public.foro_report();

-- Las funciones internas (triggers) no se pueden llamar desde la API.
revoke all on function public.foro_new_user() from public, anon, authenticated;
revoke all on function public.foro_limit() from public, anon, authenticated;
revoke all on function public.foro_counts() from public, anon, authenticated;
revoke all on function public.foro_report() from public, anon, authenticated;

-- ---------- seguridad por fila ----------
alter table public.profiles enable row level security;
alter table public.posts enable row level security;
alter table public.comments enable row level security;
alter table public.likes enable row level security;
alter table public.reports enable row level security;
alter table public.blocks enable row level security;

revoke all on public.profiles, public.posts, public.comments, public.likes, public.reports, public.blocks from anon, authenticated;
grant select on public.profiles, public.posts, public.comments, public.likes to authenticated;
grant update (name, frame, pin, led) on public.profiles to authenticated;
grant insert (kind, title, body, media_path, author) on public.posts to authenticated;
grant insert (post_id, author, body) on public.comments to authenticated;
grant insert, delete on public.likes to authenticated;
grant insert (reporter, post_id, comment_id, reason) on public.reports to authenticated;
grant select, insert, delete on public.blocks to authenticated;
grant delete on public.posts, public.comments to authenticated;

drop policy if exists profiles_read on public.profiles;
create policy profiles_read on public.profiles for select to authenticated using (true);
drop policy if exists profiles_edit on public.profiles;
create policy profiles_edit on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

drop policy if exists posts_read on public.posts;
create policy posts_read on public.posts for select to authenticated using (
  (author = (select auth.uid()))
  or (not hidden
      and not exists (select 1 from public.blocks b where b.blocker = (select auth.uid()) and b.blocked = author)
      and not exists (select 1 from public.profiles p where p.id = author and p.banned))
);
drop policy if exists posts_add on public.posts;
create policy posts_add on public.posts for insert to authenticated with check (
  author = (select auth.uid()) and (media_path is null or media_path like (select auth.uid())::text || '/%')
);
drop policy if exists posts_del on public.posts;
create policy posts_del on public.posts for delete to authenticated using (author = (select auth.uid()));

drop policy if exists comments_read on public.comments;
create policy comments_read on public.comments for select to authenticated using (
  author = (select auth.uid())
  or (not hidden and not exists (select 1 from public.blocks b where b.blocker = (select auth.uid()) and b.blocked = author))
);
drop policy if exists comments_add on public.comments;
create policy comments_add on public.comments for insert to authenticated with check (
  author = (select auth.uid()) and exists (select 1 from public.posts p where p.id = post_id and not p.hidden)
);
drop policy if exists comments_del on public.comments;
create policy comments_del on public.comments for delete to authenticated using (author = (select auth.uid()));

drop policy if exists likes_read on public.likes;
create policy likes_read on public.likes for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists likes_add on public.likes;
create policy likes_add on public.likes for insert to authenticated with check (user_id = (select auth.uid()));
drop policy if exists likes_del on public.likes;
create policy likes_del on public.likes for delete to authenticated using (user_id = (select auth.uid()));

drop policy if exists reports_add on public.reports;
create policy reports_add on public.reports for insert to authenticated with check (reporter = (select auth.uid()));

drop policy if exists blocks_read on public.blocks;
create policy blocks_read on public.blocks for select to authenticated using (blocker = (select auth.uid()));
drop policy if exists blocks_add on public.blocks;
create policy blocks_add on public.blocks for insert to authenticated with check (blocker = (select auth.uid()));
drop policy if exists blocks_del on public.blocks;
create policy blocks_del on public.blocks for delete to authenticated using (blocker = (select auth.uid()));

-- ---------- borrar la propia cuenta (lo exige Google Play para apps con cuentas) ----------
create or replace function public.delete_my_account() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'sin sesión'; end if;
  delete from auth.users where id = auth.uid();
end $$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;

-- ---------- archivos (stickers e imágenes) ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('foro', 'foro', true, 1048576, array['image/png', 'image/jpeg', 'image/webp'])
on conflict (id) do update set file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists foro_files_add on storage.objects;
create policy foro_files_add on storage.objects for insert to authenticated
  with check (bucket_id = 'foro' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists foro_files_del on storage.objects;
create policy foro_files_del on storage.objects for delete to authenticated
  using (bucket_id = 'foro' and (storage.foldername(name))[1] = (select auth.uid())::text);
-- Los archivos se leen por su dirección pública: el bucket es público, no hace falta política de lectura.

-- Edición de las propias publicaciones (título y texto)
alter table public.posts add column if not exists edited_at timestamptz;
create or replace function public.foro_edited() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.title is distinct from old.title or new.body is distinct from old.body then new.edited_at := now(); end if;
  return new;
end $$;
revoke all on function public.foro_edited() from public, anon, authenticated;
drop trigger if exists foro_edited on public.posts;
create trigger foro_edited before update of title, body on public.posts for each row execute function public.foro_edited();
grant update (title, body) on public.posts to authenticated;
drop policy if exists posts_edit on public.posts;
create policy posts_edit on public.posts for update to authenticated using (author = (select auth.uid())) with check (author = (select auth.uid()));

-- Perfil vinculado: avatar (emoji o sticker de la app) y color
alter table public.profiles
  add column if not exists avatar text not null default '' check (char_length(avatar) <= 24),
  add column if not exists color smallint not null default 0 check (color between 0 and 40);
grant update (avatar, color) on public.profiles to authenticated;

-- Usuario (@) único, sin distinguir mayúsculas (se guarda en minúsculas)
create unique index if not exists profiles_handle_key on public.profiles (handle);
grant update (handle) on public.profiles to authenticated;

-- Foto de perfil (se sube una vez, achicada, a la carpeta del usuario)
alter table public.profiles add column if not exists photo text not null default '' check (photo = '' or photo ~ '^[0-9a-f-]{36}/a[0-9a-z]{1,12}\.jpg$');
grant update (photo) on public.profiles to authenticated;

-- Visitas: cada persona cuenta una sola vez por publicación y no suma el autor
alter table public.posts add column if not exists views_count int not null default 0;
create table if not exists public.post_views (
  post_id uuid not null references public.posts (id) on delete cascade,
  viewer uuid not null references public.profiles (id) on delete cascade,
  primary key (post_id, viewer)
);
create index if not exists post_views_viewer on public.post_views (viewer);
alter table public.post_views enable row level security;
revoke all on public.post_views from anon, authenticated;
grant insert on public.post_views to authenticated;
drop policy if exists post_views_add on public.post_views;
create policy post_views_add on public.post_views for insert to authenticated with check (viewer = (select auth.uid()));
create or replace function public.foro_count_view() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.posts set views_count = views_count + 1 where id = new.post_id and author <> new.viewer;
  return null;
end $$;
drop trigger if exists foro_cnt_views on public.post_views;
create trigger foro_cnt_views after insert on public.post_views for each row execute function public.foro_count_view();

-- ---------- placas de nombre, títulos y roles oficiales ----------
-- Los roles oficiales (fundador) solo se asignan desde el servidor: nadie puede escribirlos desde la app.
create table if not exists public.official_roles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  role text not null check (role in ('founder')),
  granted_at timestamptz not null default now()
);
alter table public.official_roles enable row level security;
drop policy if exists official_roles_read on public.official_roles;
create policy official_roles_read on public.official_roles for select to authenticated using (true);
revoke insert, update, delete, truncate on public.official_roles from anon, authenticated;

alter table public.profiles
  add column if not exists nameplate text not null default '' check (nameplate ~ '^[a-z0-9_]{0,24}$'),
  add column if not exists title text not null default '' check (title ~ '^[a-z0-9_]{0,24}$'),
  add column if not exists official text not null default '' check (official in ('', 'founder'));

-- "official" siempre se calcula desde official_roles y los cosméticos exclusivos del fundador se quitan a los demás.
create or replace function public.profiles_guard() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  new.official := coalesce((select r.role from public.official_roles r where r.user_id = new.id), '');
  if new.official <> 'founder' then
    if new.frame = 'origen' then new.frame := ''; end if;
    if new.nameplate = 'genesis' then new.nameplate := ''; end if;
    if new.title = 'fundador' then new.title := ''; end if;
  end if;
  return new;
end $$;
drop trigger if exists profiles_guard on public.profiles;
create trigger profiles_guard before insert or update on public.profiles for each row execute function public.profiles_guard();

create or replace function public.official_roles_sync() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.profiles set official = '' where id = coalesce(new.user_id, old.user_id);
  return null;
end $$;
drop trigger if exists official_roles_sync on public.official_roles;
create trigger official_roles_sync after insert or update or delete on public.official_roles for each row execute function public.official_roles_sync();
revoke execute on function public.profiles_guard() from public, anon, authenticated;
revoke execute on function public.official_roles_sync() from public, anon, authenticated;

-- el cliente solo puede cambiar su placa y su título (official no es editable: lo calcula el servidor)
grant update (nameplate, title) on public.profiles to authenticated;
