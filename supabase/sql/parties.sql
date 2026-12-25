-- Chatterville · les parties sauvegardées en ligne (nouveau/moteur/sauvegarde.js)
-- À coller une fois dans Supabase → SQL Editor. Peut être relancé sans rien perdre.
--
-- Une partie = un code de 12 signes que seul le joueur connaît. La base n'en garde que l'empreinte : lire la table
-- ne permet pas d'ouvrir une partie. Ni e-mail, ni compte, ni adresse. Personne ne lit la table depuis la page
-- (RLS sans règle) ; seules les trois fonctions y touchent, pour la partie dont on donne le code.
-- La future boutique rattachera un achat à parties.id : le joueur retrouvera ses villes avec le même code.

create table if not exists public.parties (
  id uuid primary key default gen_random_uuid(),
  empreinte bytea not null unique,
  rev integer not null default 1,           -- monte d'un cran à chaque sauvegarde : dit si un autre appareil a joué
  donnees jsonb not null,
  cree timestamptz not null default now(),
  modifie timestamptz not null default now()
);
create index if not exists parties_cree on public.parties (cree);
alter table public.parties enable row level security;
revoke all on table public.parties from public, anon, authenticated;

create or replace function public.partie_empreinte(code text) returns bytea
language sql immutable set search_path = '' as $$
  select case when code ~ '^[2-9A-HJ-NP-Z]{12}$' then pg_catalog.sha256(pg_catalog.convert_to('chatterville:' || code, 'UTF8')) end;
$$;

-- la partie, ou null si le code n'existe pas
create or replace function public.partie_lire(code text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select pg_catalog.jsonb_build_object('rev', p.rev, 'donnees', p.donnees)
  from public.parties p where p.empreinte = public.partie_empreinte(code);
$$;

-- base = la révision que l'appareil connaît, 0 pour une partie neuve.
-- Rend {rev} si c'est gardé ; {rev, donnees} si un autre appareil a joué entre-temps (rien n'est écrit) ; {absente} si la partie a été effacée.
create or replace function public.partie_garder(code text, base integer, donnees jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_variable
declare
  e bytea := public.partie_empreinte(code);
  r integer;
begin
  if e is null or donnees is null or pg_catalog.jsonb_typeof(donnees) <> 'object' then raise exception 'demande invalide' using errcode = '22023'; end if;
  if pg_catalog.octet_length(donnees::text) > 200000 then raise exception 'partie trop lourde' using errcode = '22023'; end if;
  update public.parties p set donnees = partie_garder.donnees, rev = p.rev + 1, modifie = pg_catalog.now()
    where p.empreinte = e and p.rev = base returning p.rev into r;
  if r is not null then return pg_catalog.jsonb_build_object('rev', r); end if;
  if base = 0 then
    -- garde-fou : personne ne remplit la base en créant des parties en boucle
    if (select pg_catalog.count(*) from public.parties p where p.cree > pg_catalog.now() - interval '1 hour') >= 1000 then
      raise exception 'trop de parties neuves' using errcode = '53400'; end if;
    insert into public.parties (empreinte, donnees) values (e, donnees) on conflict (empreinte) do nothing returning rev into r;
    if r is not null then return pg_catalog.jsonb_build_object('rev', r); end if;
  end if;
  return coalesce(public.partie_lire(code), '{"absente": true}'::jsonb);
end;
$$;

create or replace function public.partie_effacer(code text) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.parties p where p.empreinte = public.partie_empreinte(code);
  return found;
end;
$$;

revoke all on function public.partie_empreinte(text), public.partie_lire(text), public.partie_garder(text, integer, jsonb), public.partie_effacer(text) from public, anon, authenticated;
grant execute on function public.partie_lire(text), public.partie_garder(text, integer, jsonb), public.partie_effacer(text) to anon, authenticated;
notify pgrst, 'reload schema';
