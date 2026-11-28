-- Chatterville · quota du micro (fonction « ecoute »)
-- Un compteur par joueur et par jour. Personne ne lit la table depuis la page (RLS sans règle) ;
-- seule la fonction stt_bump, appelée avec la session du joueur, l'incrémente pour SON identifiant.
-- À coller une fois dans Supabase → SQL Editor.

create table if not exists public.stt_usage (
  user_id uuid not null,
  day date not null default current_date,
  n integer not null default 0,
  bytes bigint not null default 0,
  primary key (user_id, day)
);
alter table public.stt_usage enable row level security;

create or replace function public.stt_bump(b integer)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  c integer;
begin
  if auth.uid() is null then
    return 999999;
  end if;
  insert into public.stt_usage (user_id, day, n, bytes)
  values (auth.uid(), current_date, 1, greatest(b, 0))
  on conflict (user_id, day)
  do update set n = public.stt_usage.n + 1, bytes = public.stt_usage.bytes + greatest(excluded.bytes, 0)
  returning public.stt_usage.n into c;
  return c;
end;
$$;

revoke all on function public.stt_bump(integer) from public, anon;
grant execute on function public.stt_bump(integer) to authenticated;
