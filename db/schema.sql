-- PlayMarket : schéma Postgres (Neon). Rejouable sans danger à chaque déploiement.

create extension if not exists pgcrypto;

-- ============ UTILISATEURS ============
create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  password_hash text not null,
  username text not null unique check (char_length(username) between 3 and 24),
  phone text,
  role text not null default 'user' check (role in ('user','admin')),
  seller_status text not null default 'none' check (seller_status in ('none','pending','verified','banned')),
  full_name text,
  id_doc bytea,
  id_doc_type text,
  created_at timestamptz not null default now()
);
create unique index if not exists users_username_lower on users (lower(username));

create table if not exists sessions (
  token_hash text primary key,
  user_id uuid not null references users(id) on delete cascade,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);
create index if not exists sessions_user on sessions (user_id);

-- ============ ANNONCES ============
create table if not exists listings (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references users(id) on delete cascade,
  game text not null check (game in ('free-fire','efootball','fc-mobile','cod-mobile','pubg-mobile')),
  kind text not null default 'account' check (kind in ('account','topup','service')),
  title text not null check (char_length(title) between 4 and 80),
  description text not null default '' check (char_length(description) <= 2000),
  level text,
  highlights text[] not null default '{}',
  price integer not null check (price between 500 and 5000000),
  images text[] not null default '{}',
  status text not null default 'pending' check (status in ('pending','active','reserved','sold','hidden','rejected')),
  created_at timestamptz not null default now()
);
create index if not exists listings_status_game on listings (status, game, created_at desc);
create index if not exists listings_seller on listings (seller_id);

-- ============ COMMANDES (séquestre) ============
create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  number serial unique,
  listing_id uuid not null references listings(id),
  buyer_id uuid not null references users(id),
  seller_id uuid not null references users(id),
  amount integer not null,
  commission integer not null,
  status text not null default 'awaiting_payment' check (status in
    ('awaiting_payment','payment_sent','paid','delivered','secured','completed','dispute','refunded','cancelled')),
  payment_method text check (payment_method in ('wave','orange-money')),
  payment_ref text,
  dispute_reason text,
  created_at timestamptz not null default now(),
  paid_at timestamptz,
  delivered_at timestamptz,
  secured_at timestamptz,
  guarantee_ends_at timestamptz,
  closed_at timestamptz
);
create index if not exists orders_buyer on orders (buyer_id, created_at desc);
create index if not exists orders_seller on orders (seller_id, created_at desc);
create index if not exists orders_status on orders (status);

create table if not exists order_events (
  id bigint generated always as identity primary key,
  order_id uuid not null references orders(id) on delete cascade,
  actor_id uuid references users(id),
  status text not null,
  note text,
  created_at timestamptz not null default now()
);
create index if not exists order_events_order on order_events (order_id);

-- ============ CHAT ============
create table if not exists messages (
  id bigint generated always as identity primary key,
  order_id uuid not null references orders(id) on delete cascade,
  sender_id uuid not null references users(id),
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index if not exists messages_order on messages (order_id, id);

-- ============ AVIS ============
create table if not exists reviews (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null unique references orders(id),
  buyer_id uuid not null references users(id),
  seller_id uuid not null references users(id),
  rating smallint not null check (rating between 1 and 5),
  comment text check (char_length(comment) <= 500),
  created_at timestamptz not null default now()
);
create index if not exists reviews_seller on reviews (seller_id);

-- ============ RÈGLES DU SÉQUESTRE ============
-- Chaque fonction reçoit l'utilisateur qui agit (p_actor) et vérifie ses droits.

create or replace function is_admin(p_actor uuid) returns boolean language sql stable as $$
  select exists (select 1 from users where id = p_actor and role = 'admin');
$$;

create or replace function log_event(o uuid, a uuid, s text, n text default null) returns void language sql as $$
  insert into order_events (order_id, actor_id, status, note) values (o, a, s, n);
$$;

create or replace function create_order(p_actor uuid, p_listing uuid) returns uuid language plpgsql as $$
declare l listings; oid uuid;
begin
  select * into l from listings where id = p_listing for update;
  if l.id is null or l.status <> 'active' then raise exception 'Cette annonce n''est plus disponible'; end if;
  if l.seller_id = p_actor then raise exception 'Tu ne peux pas acheter ta propre annonce'; end if;
  insert into orders (listing_id, buyer_id, seller_id, amount, commission)
  values (l.id, p_actor, l.seller_id, l.price, greatest(round(l.price * 0.08)::int, 500))
  returning id into oid;
  update listings set status = 'reserved' where id = l.id;
  perform log_event(oid, p_actor, 'awaiting_payment');
  return oid;
end $$;

create or replace function submit_payment(p_actor uuid, p_order uuid, p_method text, p_ref text) returns void language plpgsql as $$
begin
  if p_method not in ('wave','orange-money') or coalesce(trim(p_ref),'') = '' then
    raise exception 'Indique le moyen de paiement et la référence de la transaction'; end if;
  update orders set status = 'payment_sent', payment_method = p_method, payment_ref = left(trim(p_ref), 60)
  where id = p_order and buyer_id = p_actor and status = 'awaiting_payment';
  if not found then raise exception 'Action impossible'; end if;
  perform log_event(p_order, p_actor, 'payment_sent', p_method || ' ' || trim(p_ref));
end $$;

create or replace function admin_confirm_payment(p_actor uuid, p_order uuid) returns void language plpgsql as $$
begin
  if not is_admin(p_actor) then raise exception 'Réservé à l''admin'; end if;
  update orders set status = 'paid', paid_at = now()
  where id = p_order and status in ('awaiting_payment','payment_sent');
  if not found then raise exception 'Action impossible'; end if;
  perform log_event(p_order, p_actor, 'paid');
end $$;

create or replace function seller_mark_delivered(p_actor uuid, p_order uuid) returns void language plpgsql as $$
begin
  update orders set status = 'delivered', delivered_at = now()
  where id = p_order and seller_id = p_actor and status = 'paid';
  if not found then raise exception 'Action impossible'; end if;
  perform log_event(p_order, p_actor, 'delivered');
end $$;

create or replace function buyer_mark_secured(p_actor uuid, p_order uuid) returns void language plpgsql as $$
begin
  update orders set status = 'secured', secured_at = now(), guarantee_ends_at = now() + interval '48 hours'
  where id = p_order and buyer_id = p_actor and status = 'delivered';
  if not found then raise exception 'Action impossible'; end if;
  perform log_event(p_order, p_actor, 'secured');
end $$;

create or replace function open_dispute(p_actor uuid, p_order uuid, p_reason text) returns void language plpgsql as $$
begin
  if coalesce(trim(p_reason),'') = '' then raise exception 'Explique le problème'; end if;
  update orders set status = 'dispute', dispute_reason = left(trim(p_reason), 1000)
  where id = p_order and (buyer_id = p_actor or seller_id = p_actor)
    and status in ('paid','delivered','secured');
  if not found then raise exception 'Action impossible'; end if;
  perform log_event(p_order, p_actor, 'dispute', trim(p_reason));
end $$;

create or replace function admin_complete(p_actor uuid, p_order uuid) returns void language plpgsql as $$
declare o orders;
begin
  if not is_admin(p_actor) then raise exception 'Réservé à l''admin'; end if;
  select * into o from orders where id = p_order for update;
  if o.status = 'secured' and o.guarantee_ends_at > now() then
    raise exception 'La garantie de 48 h n''est pas finie'; end if;
  if o.status is null or o.status not in ('secured','dispute') then raise exception 'Action impossible'; end if;
  update orders set status = 'completed', closed_at = now() where id = p_order;
  update listings set status = 'sold' where id = o.listing_id;
  perform log_event(p_order, p_actor, 'completed');
end $$;

create or replace function admin_refund(p_actor uuid, p_order uuid, p_note text default null) returns void language plpgsql as $$
declare o orders;
begin
  if not is_admin(p_actor) then raise exception 'Réservé à l''admin'; end if;
  select * into o from orders where id = p_order for update;
  if o.status is null or o.status not in ('payment_sent','paid','delivered','secured','dispute') then raise exception 'Action impossible'; end if;
  update orders set status = 'refunded', closed_at = now() where id = p_order;
  update listings set status = 'hidden' where id = o.listing_id;
  perform log_event(p_order, p_actor, 'refunded', p_note);
end $$;

create or replace function cancel_order(p_actor uuid, p_order uuid) returns void language plpgsql as $$
declare o orders;
begin
  select * into o from orders where id = p_order for update;
  if o.status is distinct from 'awaiting_payment' or not (o.buyer_id = p_actor or is_admin(p_actor)) then
    raise exception 'Action impossible'; end if;
  update orders set status = 'cancelled', closed_at = now() where id = p_order;
  update listings set status = 'active' where id = o.listing_id and status = 'reserved';
  perform log_event(p_order, p_actor, 'cancelled');
end $$;

-- Journal des actions d'administration (cahier des charges V2 §18.8).
-- Les lignes ne peuvent être ni modifiées ni supprimées.
create table if not exists admin_logs (
  id bigserial primary key,
  admin_id uuid not null references users(id),
  action text not null,
  target_type text not null,
  target_id text not null,
  detail text,
  created_at timestamptz not null default now()
);
create index if not exists admin_logs_created_idx on admin_logs (created_at desc);

create or replace function admin_logs_immutable() returns trigger language plpgsql as $$
begin
  raise exception 'Le journal d''administration ne peut pas être modifié';
end $$;
drop trigger if exists admin_logs_no_change on admin_logs;
create trigger admin_logs_no_change before update or delete on admin_logs
  for each row execute function admin_logs_immutable();

-- Selfie du vendeur tenant sa pièce (vérification renforcée)
alter table users add column if not exists id_selfie bytea;
alter table users add column if not exists id_selfie_type text;

-- Règles commerciales par jeu (cahier des charges V2 §2.3) : la vente de comptes s'ouvre jeu par jeu.
create table if not exists game_policies (
  game text primary key,
  publisher text not null,
  accounts text not null default 'review' check (accounts in ('allowed','review','forbidden')),
  note text,
  updated_at timestamptz not null default now(),
  updated_by uuid references users(id)
);
insert into game_policies (game, publisher) values
  ('free-fire', 'Garena'), ('efootball', 'Konami'), ('fc-mobile', 'Electronic Arts'), ('cod-mobile', 'Activision'), ('pubg-mobile', 'Krafton')
on conflict (game) do nothing;

-- ============ SIGNALEMENTS ============
create table if not exists reports (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references listings(id),
  reporter_id uuid not null references users(id),
  reason text not null check (reason in ('arnaque','faux','interdit','autre')),
  detail text check (char_length(detail) <= 500),
  status text not null default 'open' check (status in ('open','closed')),
  created_at timestamptz not null default now(),
  unique (listing_id, reporter_id)
);
create index if not exists reports_open on reports (status, created_at desc);

-- ============ PAIEMENT WAVE (API Checkout) ============
-- Marque une commande payée après confirmation par Wave. Sans effet si elle l'est déjà.
create or replace function wave_mark_paid(p_order uuid, p_session text, p_amount integer) returns boolean language plpgsql as $$
begin
  update orders set status = 'paid', paid_at = now(), payment_method = 'wave', payment_ref = p_session
  where id = p_order and status in ('awaiting_payment','payment_sent') and amount = p_amount;
  if not found then return false; end if;
  perform log_event(p_order, null, 'paid', 'Paiement Wave confirmé');
  return true;
end $$;

create or replace function pay_mark_paid(p_order uuid, p_method text, p_ref text, p_amount integer) returns boolean language plpgsql as $$
begin
  update orders set status = 'paid', paid_at = now(), payment_method = p_method, payment_ref = left(p_ref, 60)
  where id = p_order and status in ('awaiting_payment','payment_sent') and amount = p_amount;
  if not found then return false; end if;
  perform log_event(p_order, null, 'paid', 'Paiement confirmé par ' || case p_method when 'orange-money' then 'Orange Money' else 'Wave' end);
  return true;
end $$;

-- ============ MODÉRATION AUTOMATIQUE ============
alter table listings add column if not exists review_note text;

-- EA FC Mobile ajouté : la contrainte de jeu des offres existantes est mise à jour.
alter table listings drop constraint if exists listings_game_check;
alter table listings add constraint listings_game_check check (game in ('free-fire','efootball','fc-mobile','cod-mobile','pubg-mobile'));

-- ============ LIMITE D'ESSAIS À LA CONNEXION ============
-- 5 essais par e-mail et adresse IP, 50 par adresse IP, sur 15 minutes.
-- (Plusieurs clients mobiles peuvent partager une même IP : la limite par IP est donc large.)
-- Les clés sont des empreintes SHA-256 et les lignes de plus de 15 minutes sont effacées.
create table if not exists login_attempts (
  id bigint generated always as identity primary key,
  key text not null,
  created_at timestamptz not null default now()
);
create index if not exists login_attempts_key on login_attempts (key, created_at);
create index if not exists login_attempts_created on login_attempts (created_at);

create or replace function login_allowed(p_pair text, p_ip text) returns boolean language plpgsql as $$
begin
  -- Un seul essai à la fois par IP : des requêtes simultanées ne contournent pas la limite.
  perform pg_advisory_xact_lock(hashtext(p_ip));
  delete from login_attempts where created_at < now() - interval '15 minutes';
  if (select count(*) from login_attempts where key = p_pair) >= 5
    or (select count(*) from login_attempts where key = p_ip) >= 50 then
    return false;
  end if;
  insert into login_attempts (key) values (p_pair), (p_ip);
  return true;
end $$;
