-- Conversor AURZANE: tablas de cuentas (mismo proyecto de Supabase que AURZANE, así la misma cuenta vale para las dos webs).
-- Todo lleva el prefijo conversor_ para no mezclarse con las tablas de AURZANE. Se puede ejecutar varias veces sin romper nada.
-- Los archivos NUNCA se guardan: solo qué herramienta se usó, cuándo y un detalle corto sin nombres de archivo.

-- 1) Perfil del Conversor: plan (gratis o pro, para el cobro futuro, separado de AURZANE) y preferencias
create table if not exists public.conversor_perfiles (
  id uuid primary key references auth.users (id) on delete cascade,
  plan text not null default 'gratis' check (plan in ('gratis', 'pro')),
  pro_hasta timestamptz,
  preferencias jsonb not null default '{}'::jsonb check (pg_column_size(preferencias) < 8000),
  creado timestamptz not null default now(),
  actualizado timestamptz not null default now()
);

-- 2) Herramientas favoritas
create table if not exists public.conversor_favoritos (
  usuario uuid not null default auth.uid() references auth.users (id) on delete cascade,
  herramienta text not null check (herramienta ~ '^[a-z0-9-]{2,60}$'),
  creado timestamptz not null default now(),
  primary key (usuario, herramienta)
);

-- 3) Historial de uso (como mucho 300 entradas por persona; las más antiguas se borran solas)
create table if not exists public.conversor_historial (
  id bigint generated always as identity primary key,
  usuario uuid not null default auth.uid() references auth.users (id) on delete cascade,
  herramienta text not null check (herramienta ~ '^[a-z0-9-]{2,60}$'),
  detalle text check (char_length(detalle) <= 120),
  creado timestamptz not null default now()
);
create index if not exists conversor_historial_usuario on public.conversor_historial (usuario, creado desc);

-- Seguridad: cada persona solo ve y toca lo suyo
alter table public.conversor_perfiles enable row level security;
alter table public.conversor_favoritos enable row level security;
alter table public.conversor_historial enable row level security;

drop policy if exists "perfil propio: leer" on public.conversor_perfiles;
create policy "perfil propio: leer" on public.conversor_perfiles for select to authenticated using (id = auth.uid());
drop policy if exists "perfil propio: preferencias" on public.conversor_perfiles;
create policy "perfil propio: preferencias" on public.conversor_perfiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
-- El plan y su fecha solo los cambia el sistema de cobro (con la clave de servicio), nunca la propia persona
revoke insert, update, delete on public.conversor_perfiles from anon, authenticated;
grant select on public.conversor_perfiles to authenticated;
grant update (preferencias, actualizado) on public.conversor_perfiles to authenticated;

drop policy if exists "favoritos propios" on public.conversor_favoritos;
create policy "favoritos propios" on public.conversor_favoritos for all to authenticated using (usuario = auth.uid()) with check (usuario = auth.uid());
revoke all on public.conversor_favoritos from anon;
grant select, insert, delete on public.conversor_favoritos to authenticated;

drop policy if exists "historial propio" on public.conversor_historial;
create policy "historial propio" on public.conversor_historial for all to authenticated using (usuario = auth.uid()) with check (usuario = auth.uid());
revoke all on public.conversor_historial from anon;
grant select, insert, delete on public.conversor_historial to authenticated;

-- Crea el perfil la primera vez que la persona entra al Conversor y lo devuelve
create or replace function public.conversor_mi_perfil()
returns public.conversor_perfiles
language plpgsql security definer set search_path = public as $$
declare p public.conversor_perfiles;
begin
  if auth.uid() is null then raise exception 'sin sesión'; end if;
  insert into public.conversor_perfiles (id) values (auth.uid()) on conflict (id) do nothing;
  select * into p from public.conversor_perfiles where id = auth.uid();
  return p;
end $$;
revoke all on function public.conversor_mi_perfil() from public, anon;
grant execute on function public.conversor_mi_perfil() to authenticated;

-- Mantiene el historial en 300 entradas por persona
create or replace function public.conversor_recortar_historial()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  delete from public.conversor_historial where usuario = new.usuario and id in (
    select id from public.conversor_historial where usuario = new.usuario order by creado desc offset 300);
  return new;
end $$;
drop trigger if exists conversor_historial_recortar on public.conversor_historial;
create trigger conversor_historial_recortar after insert on public.conversor_historial for each row execute function public.conversor_recortar_historial();

-- Borra todos los datos del Conversor de la persona (su cuenta de AURZANE sigue existiendo)
create or replace function public.conversor_borrar_mis_datos()
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'sin sesión'; end if;
  delete from public.conversor_historial where usuario = auth.uid();
  delete from public.conversor_favoritos where usuario = auth.uid();
  delete from public.conversor_perfiles where id = auth.uid();
end $$;
revoke all on function public.conversor_borrar_mis_datos() from public, anon;
grant execute on function public.conversor_borrar_mis_datos() to authenticated;

-- ============================================================================================
-- COBROS (preparado para el futuro; hoy nadie paga). Pensado para varios métodos de pago:
-- tarjeta, Apple Pay, Google Pay, PayPal, Bizum, SEPA… a través de un proveedor (Stripe, PayPal, Redsys) o de las tiendas de apps.
-- Solo el servidor (webhook del proveedor, con la clave de servicio) escribe aquí; cada persona solo puede LEER lo suyo.
-- ============================================================================================
create table if not exists public.conversor_planes (
  id text primary key check (id ~ '^[a-z0-9_-]{2,30}$'),
  nombre text not null,
  descripcion text,
  precio_mes_cent integer check (precio_mes_cent >= 0),
  precio_anio_cent integer check (precio_anio_cent >= 0),
  moneda text not null default 'EUR',
  ventajas jsonb not null default '[]'::jsonb,
  limites jsonb not null default '{}'::jsonb,
  activo boolean not null default false,
  orden integer not null default 0
);
alter table public.conversor_planes enable row level security;
drop policy if exists "planes: todos leen" on public.conversor_planes;
create policy "planes: todos leen" on public.conversor_planes for select to anon, authenticated using (true);
revoke insert, update, delete on public.conversor_planes from anon, authenticated;
grant select on public.conversor_planes to anon, authenticated;
insert into public.conversor_planes (id, nombre, descripcion, precio_mes_cent, precio_anio_cent, ventajas, activo, orden) values
  ('gratis', 'Gratis', 'Todas las herramientas del navegador, sin límites.', 0, 0, '["Más de 100 herramientas", "Sin subir tus archivos", "Favoritas e historial con tu cuenta"]', true, 1),
  ('pro', 'Pro', 'Para quien convierte a diario o necesita la máxima fidelidad.', null, null, '["Conversión de alta fidelidad en el servidor (Word, Excel, PowerPoint)", "OCR y vídeo más rápidos", "Funciones con IA", "Sin anuncios"]', false, 2)
on conflict (id) do nothing;

create table if not exists public.conversor_suscripciones (
  id uuid primary key default gen_random_uuid(),
  usuario uuid not null references auth.users (id) on delete cascade,
  plan text not null references public.conversor_planes (id),
  estado text not null check (estado in ('prueba', 'activa', 'impagada', 'cancelada', 'terminada')),
  periodo text check (periodo in ('mes', 'anio', 'unico')),
  proveedor text not null check (proveedor in ('stripe', 'paypal', 'redsys', 'apple', 'google', 'manual')),
  id_cliente_externo text,
  id_externo text unique,
  inicio timestamptz not null default now(),
  fin timestamptz,
  cancelar_al_final boolean not null default false,
  creado timestamptz not null default now(),
  actualizado timestamptz not null default now()
);
create index if not exists conversor_suscripciones_usuario on public.conversor_suscripciones (usuario);

create table if not exists public.conversor_pagos (
  id uuid primary key default gen_random_uuid(),
  usuario uuid not null references auth.users (id) on delete cascade,
  suscripcion uuid references public.conversor_suscripciones (id) on delete set null,
  proveedor text not null check (proveedor in ('stripe', 'paypal', 'redsys', 'apple', 'google', 'manual')),
  metodo text check (metodo in ('tarjeta', 'apple_pay', 'google_pay', 'paypal', 'bizum', 'sepa', 'transferencia', 'tienda', 'otro')),
  importe_cent integer not null check (importe_cent >= 0),
  moneda text not null default 'EUR',
  estado text not null check (estado in ('pendiente', 'pagado', 'fallido', 'reembolsado')),
  id_externo text unique,
  factura_url text,
  creado timestamptz not null default now()
);
create index if not exists conversor_pagos_usuario on public.conversor_pagos (usuario, creado desc);

alter table public.conversor_suscripciones enable row level security;
alter table public.conversor_pagos enable row level security;
drop policy if exists "suscripciones propias: leer" on public.conversor_suscripciones;
create policy "suscripciones propias: leer" on public.conversor_suscripciones for select to authenticated using (usuario = auth.uid());
drop policy if exists "pagos propios: leer" on public.conversor_pagos;
create policy "pagos propios: leer" on public.conversor_pagos for select to authenticated using (usuario = auth.uid());
revoke all on public.conversor_suscripciones, public.conversor_pagos from anon;
revoke insert, update, delete on public.conversor_suscripciones, public.conversor_pagos from authenticated;
grant select on public.conversor_suscripciones, public.conversor_pagos to authenticated;

-- Cuando el proveedor de pago cambia una suscripción, el plan del perfil se actualiza solo
create or replace function public.conversor_aplicar_suscripcion()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.conversor_perfiles (id) values (new.usuario) on conflict (id) do nothing;
  if new.estado in ('prueba', 'activa') or (new.estado = 'cancelada' and new.fin > now()) then
    update public.conversor_perfiles set plan = new.plan, pro_hasta = new.fin, actualizado = now() where id = new.usuario;
  elsif not exists (select 1 from public.conversor_suscripciones s where s.usuario = new.usuario and s.id <> new.id and s.estado in ('prueba', 'activa')) then
    update public.conversor_perfiles set plan = 'gratis', pro_hasta = null, actualizado = now() where id = new.usuario;
  end if;
  return new;
end $$;
drop trigger if exists conversor_suscripcion_cambia on public.conversor_suscripciones;
create trigger conversor_suscripcion_cambia after insert or update on public.conversor_suscripciones for each row execute function public.conversor_aplicar_suscripcion();
