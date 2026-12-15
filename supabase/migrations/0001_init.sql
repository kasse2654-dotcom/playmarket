-- PlayMarket : schéma de départ
-- Comptes, annonces, commandes en séquestre, chat, avis.

create extension if not exists pgcrypto;

-- ============ PROFILS ============
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check (char_length(username) between 3 and 24),
  phone text,
  role text not null default 'user' check (role in ('user','admin')),
  seller_status text not null default 'none' check (seller_status in ('none','pending','verified','banned')),
  full_name text,
  id_doc_path text,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- profil créé automatiquement à l'inscription
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, username, phone)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data->>'username',''), 'joueur_' || substr(new.id::text,1,8)),
    new.raw_user_meta_data->>'phone'
  );
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
create policy "profils publics" on public.profiles for select using (true);
-- un utilisateur ne modifie que des champs sans risque (rôle et statut vendeur gérés par fonctions)
create policy "modifier son profil" on public.profiles for update using (id = auth.uid())
  with check (id = auth.uid());
revoke update on public.profiles from authenticated;
grant update (username, phone) on public.profiles to authenticated;

-- ============ ANNONCES ============
create table public.listings (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references public.profiles(id) on delete cascade,
  game text not null check (game in ('free-fire','efootball','cod-mobile','pubg-mobile')),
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
create index listings_status_game on public.listings (status, game, created_at desc);
create index listings_seller on public.listings (seller_id);

alter table public.listings enable row level security;
create policy "voir annonces" on public.listings for select
  using (status in ('active','reserved','sold') or seller_id = auth.uid() or public.is_admin());
create policy "créer annonce" on public.listings for insert
  with check (seller_id = auth.uid() and status = 'pending'
    and exists (select 1 from public.profiles p where p.id = auth.uid() and p.seller_status <> 'banned'));
create policy "modifier son annonce en attente" on public.listings for update
  using (seller_id = auth.uid() and status in ('pending','active','hidden'))
  with check (seller_id = auth.uid() and status in ('pending','hidden'));
create policy "admin annonces" on public.listings for update using (public.is_admin());

-- ============ COMMANDES (séquestre) ============
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  number serial unique,
  listing_id uuid not null references public.listings(id),
  buyer_id uuid not null references public.profiles(id),
  seller_id uuid not null references public.profiles(id),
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
create index orders_buyer on public.orders (buyer_id, created_at desc);
create index orders_seller on public.orders (seller_id, created_at desc);
create index orders_status on public.orders (status);

alter table public.orders enable row level security;
create policy "voir ses commandes" on public.orders for select
  using (buyer_id = auth.uid() or seller_id = auth.uid() or public.is_admin());
-- aucune écriture directe : tout passe par les fonctions ci-dessous

-- historique des étapes (preuves)
create table public.order_events (
  id bigint generated always as identity primary key,
  order_id uuid not null references public.orders(id) on delete cascade,
  actor_id uuid references public.profiles(id),
  status text not null,
  note text,
  created_at timestamptz not null default now()
);
alter table public.order_events enable row level security;
create policy "voir événements" on public.order_events for select using (
  exists (select 1 from public.orders o where o.id = order_id
    and (o.buyer_id = auth.uid() or o.seller_id = auth.uid() or public.is_admin())));

-- ============ CHAT ============
create table public.messages (
  id bigint generated always as identity primary key,
  order_id uuid not null references public.orders(id) on delete cascade,
  sender_id uuid not null references public.profiles(id),
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index messages_order on public.messages (order_id, created_at);
alter table public.messages enable row level security;
create policy "lire chat" on public.messages for select using (
  exists (select 1 from public.orders o where o.id = order_id
    and (o.buyer_id = auth.uid() or o.seller_id = auth.uid() or public.is_admin())));
create policy "écrire chat" on public.messages for insert with check (
  sender_id = auth.uid() and exists (select 1 from public.orders o where o.id = order_id
    and o.status not in ('completed','refunded','cancelled')
    and (o.buyer_id = auth.uid() or o.seller_id = auth.uid() or public.is_admin())));

-- ============ AVIS ============
create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null unique references public.orders(id),
  buyer_id uuid not null references public.profiles(id),
  seller_id uuid not null references public.profiles(id),
  rating smallint not null check (rating between 1 and 5),
  comment text check (char_length(comment) <= 500),
  created_at timestamptz not null default now()
);
create index reviews_seller on public.reviews (seller_id);
alter table public.reviews enable row level security;
create policy "avis publics" on public.reviews for select using (true);
create policy "laisser avis" on public.reviews for insert with check (
  buyer_id = auth.uid() and exists (select 1 from public.orders o where o.id = order_id
    and o.buyer_id = auth.uid() and o.seller_id = reviews.seller_id and o.status = 'completed'));

create view public.seller_stats with (security_invoker = true) as
  select p.id as seller_id, p.username, p.seller_status,
    coalesce(round(avg(r.rating)::numeric,1),0) as rating,
    count(r.id) as reviews_count,
    (select count(*) from public.orders o where o.seller_id = p.id and o.status = 'completed') as sales_count
  from public.profiles p left join public.reviews r on r.seller_id = p.id
  group by p.id;

-- ============ RÈGLES DU SÉQUESTRE ============
create or replace function public._log(o uuid, s text, n text default null) returns void
language sql security definer set search_path = public as $$
  insert into public.order_events (order_id, actor_id, status, note) values (o, auth.uid(), s, n);
$$;

-- l'acheteur commande : l'annonce est réservée
create or replace function public.create_order(p_listing uuid) returns uuid
language plpgsql security definer set search_path = public as $$
declare l public.listings; oid uuid; me uuid := auth.uid();
begin
  if me is null then raise exception 'Connecte-toi pour acheter'; end if;
  select * into l from public.listings where id = p_listing for update;
  if l.id is null or l.status <> 'active' then raise exception 'Cette annonce n''est plus disponible'; end if;
  if l.seller_id = me then raise exception 'Tu ne peux pas acheter ta propre annonce'; end if;
  insert into public.orders (listing_id, buyer_id, seller_id, amount, commission)
  values (l.id, me, l.seller_id, l.price, greatest(round(l.price * 0.08)::int, 500))
  returning id into oid;
  update public.listings set status = 'reserved' where id = l.id;
  perform public._log(oid, 'awaiting_payment');
  return oid;
end $$;

-- l'acheteur déclare son paiement (référence de transaction Wave / Orange Money)
create or replace function public.submit_payment(p_order uuid, p_method text, p_ref text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if p_method not in ('wave','orange-money') or coalesce(trim(p_ref),'') = '' then
    raise exception 'Indique le moyen de paiement et la référence de la transaction'; end if;
  update public.orders set status = 'payment_sent', payment_method = p_method, payment_ref = trim(p_ref)
  where id = p_order and buyer_id = auth.uid() and status = 'awaiting_payment';
  if not found then raise exception 'Action impossible'; end if;
  perform public._log(p_order, 'payment_sent', p_method || ' ' || trim(p_ref));
end $$;

-- l'admin confirme que l'argent est bien arrivé
create or replace function public.admin_confirm_payment(p_order uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Réservé à l''admin'; end if;
  update public.orders set status = 'paid', paid_at = now()
  where id = p_order and status in ('awaiting_payment','payment_sent');
  if not found then raise exception 'Action impossible'; end if;
  perform public._log(p_order, 'paid');
end $$;

-- le vendeur a donné les accès dans le chat
create or replace function public.seller_mark_delivered(p_order uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  update public.orders set status = 'delivered', delivered_at = now()
  where id = p_order and seller_id = auth.uid() and status = 'paid';
  if not found then raise exception 'Action impossible'; end if;
  perform public._log(p_order, 'delivered');
end $$;

-- l'acheteur a sécurisé le compte : début des 48 h de garantie
create or replace function public.buyer_mark_secured(p_order uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  update public.orders set status = 'secured', secured_at = now(), guarantee_ends_at = now() + interval '48 hours'
  where id = p_order and buyer_id = auth.uid() and status = 'delivered';
  if not found then raise exception 'Action impossible'; end if;
  perform public._log(p_order, 'secured');
end $$;

-- litige ouvert par l'acheteur ou le vendeur
create or replace function public.open_dispute(p_order uuid, p_reason text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if coalesce(trim(p_reason),'') = '' then raise exception 'Explique le problème'; end if;
  update public.orders set status = 'dispute', dispute_reason = trim(p_reason)
  where id = p_order and (buyer_id = auth.uid() or seller_id = auth.uid())
    and status in ('paid','delivered','secured');
  if not found then raise exception 'Action impossible'; end if;
  perform public._log(p_order, 'dispute', trim(p_reason));
end $$;

-- l'admin termine la vente (vendeur payé) après la garantie, ou tranche un litige en faveur du vendeur
create or replace function public.admin_complete(p_order uuid) returns void
language plpgsql security definer set search_path = public as $$
declare o public.orders;
begin
  if not public.is_admin() then raise exception 'Réservé à l''admin'; end if;
  select * into o from public.orders where id = p_order for update;
  if o.status = 'secured' and o.guarantee_ends_at > now() then
    raise exception 'La garantie de 48 h n''est pas finie'; end if;
  if o.status not in ('secured','dispute') then raise exception 'Action impossible'; end if;
  update public.orders set status = 'completed', closed_at = now() where id = p_order;
  update public.listings set status = 'sold' where id = o.listing_id;
  perform public._log(p_order, 'completed');
end $$;

-- l'admin rembourse l'acheteur : l'annonce est retirée
create or replace function public.admin_refund(p_order uuid, p_note text default null) returns void
language plpgsql security definer set search_path = public as $$
declare o public.orders;
begin
  if not public.is_admin() then raise exception 'Réservé à l''admin'; end if;
  select * into o from public.orders where id = p_order for update;
  if o.status not in ('payment_sent','paid','delivered','secured','dispute') then raise exception 'Action impossible'; end if;
  update public.orders set status = 'refunded', closed_at = now() where id = p_order;
  update public.listings set status = 'hidden' where id = o.listing_id;
  perform public._log(p_order, 'refunded', p_note);
end $$;

-- annulation avant paiement (acheteur ou admin) : l'annonce redevient visible
create or replace function public.cancel_order(p_order uuid) returns void
language plpgsql security definer set search_path = public as $$
declare o public.orders;
begin
  select * into o from public.orders where id = p_order for update;
  if o.status <> 'awaiting_payment' or not (o.buyer_id = auth.uid() or public.is_admin()) then
    raise exception 'Action impossible'; end if;
  update public.orders set status = 'cancelled', closed_at = now() where id = p_order;
  update public.listings set status = 'active' where id = o.listing_id and status = 'reserved';
  perform public._log(p_order, 'cancelled');
end $$;

-- vérification des vendeurs
create or replace function public.request_seller_verification(p_full_name text, p_doc_path text) returns void
language plpgsql security definer set search_path = public as $$
begin
  update public.profiles set full_name = trim(p_full_name), id_doc_path = p_doc_path, seller_status = 'pending'
  where id = auth.uid() and seller_status in ('none','pending');
  if not found then raise exception 'Action impossible'; end if;
end $$;

create or replace function public.admin_set_seller_status(p_user uuid, p_status text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Réservé à l''admin'; end if;
  if p_status not in ('none','pending','verified','banned') then raise exception 'Statut inconnu'; end if;
  update public.profiles set seller_status = p_status where id = p_user;
  if p_status = 'banned' then
    update public.listings set status = 'hidden' where seller_id = p_user and status in ('pending','active');
  end if;
end $$;

-- seules ces fonctions sont appelables par les utilisateurs connectés
revoke execute on all functions in schema public from public, anon;
grant execute on function public.is_admin, public.create_order, public.submit_payment,
  public.admin_confirm_payment, public.seller_mark_delivered, public.buyer_mark_secured,
  public.open_dispute, public.admin_complete, public.admin_refund, public.cancel_order,
  public.request_seller_verification, public.admin_set_seller_status to authenticated;
grant execute on function public.is_admin to anon;
revoke execute on function public._log from authenticated;

-- ============ FICHIERS ============
insert into storage.buckets (id, name, public) values ('listing-images','listing-images', true)
  on conflict do nothing;
insert into storage.buckets (id, name, public) values ('id-docs','id-docs', false)
  on conflict do nothing;

create policy "images publiques" on storage.objects for select using (bucket_id = 'listing-images');
create policy "envoyer ses images" on storage.objects for insert to authenticated
  with check (bucket_id = 'listing-images' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "envoyer sa pièce" on storage.objects for insert to authenticated
  with check (bucket_id = 'id-docs' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "voir pièce (soi ou admin)" on storage.objects for select to authenticated
  using (bucket_id = 'id-docs' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));

-- chat en temps réel
alter publication supabase_realtime add table public.messages;
alter publication supabase_realtime add table public.orders;
