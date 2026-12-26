-- Chatterville · les achats de la boutique (fonction Edge « boutique »)
-- À coller une fois dans Supabase → SQL Editor, après parties.sql. Peut être relancé sans rien perdre.
--
-- Un achat = une session de paiement Stripe payée, pour une ville. L'e-mail et la carte restent chez Stripe.
-- La page ne touche jamais ces tables : seule la fonction « boutique », avec la clé de service, appelle ce qui suit.
-- Une partie effacée ne supprime pas l'achat : le lien d'achat le rouvre, et le relie à une autre partie.

create table if not exists public.achats (
  id text primary key check (id ~ '^cs_[A-Za-z0-9_]+$'),   -- numéro de la session Stripe : c'est lui qui rouvre la ville
  ville text not null check (ville ~ '^[a-z]{2,20}$'),
  paiement text,                                            -- numéro du paiement, pour reconnaître un remboursement
  etat text not null default 'paye' check (etat in ('paye', 'rembourse')),
  test boolean not null,                                    -- payé avec la clé de test : ne vaut rien une fois la vraie clé posée
  cree timestamptz not null default now()
);
create index if not exists achats_paiement on public.achats (paiement);
create table if not exists public.achats_parties (
  achat text not null references public.achats (id) on delete cascade,
  partie uuid not null references public.parties (id) on delete cascade,
  primary key (achat, partie)
);
create index if not exists achats_parties_partie on public.achats_parties (partie);
alter table public.achats enable row level security;
alter table public.achats_parties enable row level security;
revoke all on table public.achats, public.achats_parties from public, anon, authenticated;

-- note un achat payé ; un achat déjà remboursé le reste, même si Stripe répète que la session a été payée
create or replace function public.achat_noter(numero text, ville text, paiement text, test boolean) returns text
language sql security definer set search_path = '' as $$
  insert into public.achats as a (id, ville, paiement, test) values (numero, achat_noter.ville, achat_noter.paiement, achat_noter.test)
  on conflict (id) do update set paiement = coalesce(a.paiement, excluded.paiement) returning a.etat;
$$;

create or replace function public.achat_rembourser(numero text) returns integer
language sql security definer set search_path = '' as $$
  with r as (update public.achats a set etat = 'rembourse' where a.paiement = numero returning 1) select count(*)::integer from r;
$$;

-- relie un achat à la partie dont on a le code : cinq parties au plus, pour qu'un lien ne serve pas à tout le monde
create or replace function public.achat_lier(numero text, code text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare p uuid;
begin
  select q.id into p from public.parties q where q.empreinte = public.partie_empreinte(code);
  if p is null then return false; end if;
  perform 1 from public.achats a where a.id = numero and a.etat = 'paye' for update;
  if not found then return false; end if;
  if exists (select 1 from public.achats_parties l where l.achat = numero and l.partie = p) then return true; end if;
  if (select count(*) from public.achats_parties l where l.achat = numero) >= 5 then return false; end if;
  insert into public.achats_parties (achat, partie) values (numero, p);
  return true;
end;
$$;

-- un achat, pour savoir s'il ouvre un chapitre
create or replace function public.achat_lire(numero text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select pg_catalog.jsonb_build_object('ville', a.ville, 'etat', a.etat, 'test', a.test) from public.achats a where a.id = numero;
$$;

-- les villes payées d'une partie
create or replace function public.achats_de(code text, test boolean) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(pg_catalog.jsonb_object_agg(a.ville, a.id), '{}'::jsonb)
  from public.parties p join public.achats_parties l on l.partie = p.id join public.achats a on a.id = l.achat
  where p.empreinte = public.partie_empreinte(code) and a.etat = 'paye' and a.test = achats_de.test;
$$;

revoke all on function public.achat_noter(text, text, text, boolean), public.achat_rembourser(text), public.achat_lier(text, text), public.achat_lire(text), public.achats_de(text, boolean) from public, anon, authenticated;
grant execute on function public.achat_noter(text, text, text, boolean), public.achat_rembourser(text), public.achat_lier(text, text), public.achat_lire(text), public.achats_de(text, boolean) to service_role;
-- l'espace privé des chapitres payants : sans règle d'accès, seule la clé de service le lit
insert into storage.buckets (id, name, public) values ('chapitres', 'chapitres', false) on conflict (id) do update set public = false;
notify pgrst, 'reload schema';
