-- =====================================================================
-- Hábitos con temática de videojuego
-- - jugadores: el personaje de cada usuario (nivel, XP, vida, atributos,
--   avatar) y hasta qué día se aplicaron las penalidades.
-- - habitos: diarios, semanales (meta de veces por semana) y pendientes.
-- - habito_registros: cada check (un día por hábito).
-- Todo con RLS: cada usuario solo ve y cambia lo suyo.
-- =====================================================================

create table public.jugadores (
  usuario_id        uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  nivel             integer not null default 1 check (nivel >= 1),
  xp                integer not null default 0 check (xp >= 0),        -- XP dentro del nivel actual
  xp_total          integer not null default 0 check (xp_total >= 0),
  vida              integer not null default 100 check (vida between 0 and 100),
  disciplina        integer not null default 0 check (disciplina >= 0),
  enfoque           integer not null default 0 check (enfoque >= 0),
  fuerza            integer not null default 0 check (fuerza >= 0),
  energia           integer not null default 0 check (energia >= 0),
  mente             integer not null default 0 check (mente >= 0),
  avatar            jsonb not null default '{}'::jsonb,
  procesado_hasta   date,                                               -- último día con penalidades aplicadas
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create trigger jugadores_updated_at
  before update on public.jugadores
  for each row execute function public.set_updated_at();

create table public.habitos (
  id            uuid primary key default gen_random_uuid(),
  usuario_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  nombre        text not null check (length(trim(nombre)) between 1 and 80),
  icono         text not null default '⭐' check (length(icono) <= 16),
  tipo          text not null check (tipo in ('diario', 'semanal', 'pendiente')),
  meta_semanal  smallint check (meta_semanal between 1 and 7),
  atributo      text not null check (atributo in ('disciplina', 'enfoque', 'fuerza', 'energia', 'mente')),
  dificultad    text not null default 'normal' check (dificultad in ('facil', 'normal', 'dificil')),
  hora          time,
  activo        boolean not null default true,
  completado_en date,                      -- solo pendientes
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  check ((tipo = 'semanal') = (meta_semanal is not null)),
  unique (id, usuario_id)
);

create index habitos_usuario on public.habitos (usuario_id, activo);

create trigger habitos_updated_at
  before update on public.habitos
  for each row execute function public.set_updated_at();

create table public.habito_registros (
  id          uuid primary key default gen_random_uuid(),
  habito_id   uuid not null,
  usuario_id  uuid not null default auth.uid(),
  fecha       date not null,
  created_at  timestamptz not null default now(),
  unique (habito_id, fecha),
  foreign key (habito_id, usuario_id) references public.habitos (id, usuario_id) on delete cascade
);

create index habito_registros_usuario_fecha on public.habito_registros (usuario_id, fecha);

alter table public.jugadores enable row level security;
alter table public.habitos enable row level security;
alter table public.habito_registros enable row level security;

create policy "jugadores: solo el propio" on public.jugadores
  for all to authenticated
  using (usuario_id = (select auth.uid())) with check (usuario_id = (select auth.uid()));
create policy "habitos: solo los propios" on public.habitos
  for all to authenticated
  using (usuario_id = (select auth.uid())) with check (usuario_id = (select auth.uid()));
create policy "habito_registros: solo los propios" on public.habito_registros
  for all to authenticated
  using (usuario_id = (select auth.uid())) with check (usuario_id = (select auth.uid()));
