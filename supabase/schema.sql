-- ============================================================================
-- KINESYS PORTAL — ESQUEMA SUPABASE + RLS ESTRICTO MULTI-PROFESIONAL
-- ============================================================================

create extension if not exists pgcrypto;
create schema if not exists private;

-- 1. PERFILES DE USUARIO (vinculados a auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  nombre text not null,
  especialidad text not null default 'Kinesiólogo/a',
  matricula text not null default 'En trámite',
  rol text not null default 'profesional' check (rol in ('profesional', 'superadmin')),
  suscripcion_activa boolean not null default false,
  estado_suscripcion text not null default 'pendiente' check (estado_suscripcion in ('pendiente', 'activa', 'suspendida')),
  vencimiento_pago date,
  monto_mensual integer not null default 25000,
  accepted_terms_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Funciones auxiliares de seguridad en esquema privado (no expuesto en Data API)
create or replace function private.is_superadmin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select (select auth.uid()) is not null and exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and rol = 'superadmin'
  );
$$;

create or replace function private.is_active_professional()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select (select auth.uid()) is not null and exists (
    select 1 from public.profiles
    where id = (select auth.uid())
      and rol = 'profesional'
      and suscripcion_activa = true
  );
$$;

grant usage on schema private to authenticated;
revoke all on function private.is_superadmin() from public;
revoke all on function private.is_active_professional() from public;
grant execute on function private.is_superadmin() to authenticated;
grant execute on function private.is_active_professional() to authenticated;

-- Trigger: al registrarse un usuario en Auth, su perfil nace SIEMPRE bloqueado (pendiente)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (
    id, email, nombre, especialidad, matricula,
    rol, suscripcion_activa, estado_suscripcion, vencimiento_pago, monto_mensual, accepted_terms_at
  )
  values (
    new.id,
    new.email,
    coalesce(nullif(trim(new.raw_user_meta_data->>'nombre'), ''), split_part(new.email, '@', 1)),
    coalesce(nullif(trim(new.raw_user_meta_data->>'especialidad'), ''), 'Kinesiólogo/a'),
    coalesce(nullif(trim(new.raw_user_meta_data->>'matricula'), ''), 'En trámite'),
    'profesional',
    false,
    'pendiente',
    null,
    25000,
    coalesce((new.raw_user_meta_data->>'accepted_terms_at')::timestamptz, now())
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Trigger: impide que un profesional modifique sus propios privilegios o estado de suscripción
create or replace function public.protect_profile_privileges()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (select auth.uid()) is not null and not private.is_superadmin() then
    new.rol := old.rol;
    new.suscripcion_activa := old.suscripcion_activa;
    new.estado_suscripcion := old.estado_suscripcion;
    new.vencimiento_pago := old.vencimiento_pago;
    new.monto_mensual := old.monto_mensual;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_protect_profile_privileges on public.profiles;
create trigger trg_protect_profile_privileges
  before update on public.profiles
  for each row execute procedure public.protect_profile_privileges();

-- Políticas RLS de profiles
create policy "Ver propio perfil o todo si es superadmin"
  on public.profiles for select
  to authenticated
  using (id = (select auth.uid()) or private.is_superadmin());

create policy "Actualizar propio perfil o cualquiera si es superadmin"
  on public.profiles for update
  to authenticated
  using (id = (select auth.uid()) or private.is_superadmin())
  with check (id = (select auth.uid()) or private.is_superadmin());

create policy "Superadmin puede eliminar cuentas"
  on public.profiles for delete
  to authenticated
  using (private.is_superadmin() and id <> (select auth.uid()));

-- 2. CONFIGURACIÓN GLOBAL DE LA APP (Anuncios, Obras Sociales base y Config del Perfil de Pacientes)
create table if not exists public.app_config (
  id text primary key default 'global',
  global_announcement text not null default '',
  obras_sociales_globales jsonb not null default '["OSDE","Swiss Medical","IOMA","PAMI","Galeno","Sancor Salud","Medifé","Omint","Particular"]'::jsonb,
  patient_config jsonb not null default '{
    "visibleTabs": ["Información General", "Mapa de Dolor", "Evoluciones", "Turnos", "Facturación", "Archivos", "Estudios", "Informes"],
    "hiddenFields": [],
    "customFields": []
  }'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.app_config enable row level security;

insert into public.app_config (id, global_announcement)
values ('global', 'Bienvenido a Kinesys Portal Profesional.')
on conflict (id) do nothing;

create policy "Autenticados leen configuracion global"
  on public.app_config for select
  to authenticated
  using (true);

create policy "Solo superadmin modifica configuracion global"
  on public.app_config for all
  to authenticated
  using (private.is_superadmin())
  with check (private.is_superadmin());

-- 3. AUDITORÍA ADMINISTRATIVA
create table if not exists public.audit_logs (
  id bigserial primary key,
  actor_id uuid references public.profiles(id) on delete set null,
  mensaje text not null,
  created_at timestamptz not null default now()
);

alter table public.audit_logs enable row level security;

create policy "Solo superadmin ve y registra auditoria"
  on public.audit_logs for all
  to authenticated
  using (private.is_superadmin())
  with check (private.is_superadmin());

-- 4. OBRAS SOCIALES PROPIAS POR PROFESIONAL
create table if not exists public.obras_sociales_propias (
  id uuid primary key default gen_random_uuid(),
  profesional_id uuid not null references public.profiles(id) on delete cascade,
  nombre text not null,
  created_at timestamptz not null default now(),
  unique (profesional_id, nombre)
);

alter table public.obras_sociales_propias enable row level security;

create policy "Profesional activo gestiona sus obras sociales"
  on public.obras_sociales_propias for all
  to authenticated
  using (profesional_id = (select auth.uid()) and private.is_active_professional())
  with check (profesional_id = (select auth.uid()) and private.is_active_professional());

-- 5. TABLAS CLÍNICAS (AISLAMIENTO ESTRICTO: NI SUPERADMIN TIENE ACCESO)
create table if not exists public.pacientes (
  id uuid primary key default gen_random_uuid(),
  profesional_id uuid not null references public.profiles(id) on delete cascade,
  nombre text not null,
  apellido text not null,
  dni text default '',
  fecha_nacimiento date,
  telefono text default '',
  domicilio text default '',
  diagnostico text default '',
  medico_derivante text default '',
  obra_social text default 'Particular',
  numero_afiliado text default '',
  estado text not null default 'Activo' check (estado in ('Activo', 'Alta', 'Suspendido')),
  contacto_emergencia text default '',
  antecedentes text default '',
  antecedentes_extra jsonb not null default '[]'::jsonb,
  actividad_fisica text default '',
  medicaciones text default '',
  observaciones text default '',
  custom_data jsonb not null default '{}'::jsonb,
  mapa_dolor jsonb not null default '[]'::jsonb,
  ultima_sesion date,
  proxima_sesion date,
  sesiones_realizadas integer not null default 0,
  sesiones_autorizadas integer not null default 0,
  numero_autorizacion text default '',
  vencimiento_orden date,
  avatar_color text not null default '#0F6B5C',
  created_at timestamptz not null default now()
);

create index if not exists idx_pacientes_profesional on public.pacientes (profesional_id);

alter table public.pacientes enable row level security;

create policy "Solo profesional dueno activo accede a sus pacientes"
  on public.pacientes for all
  to authenticated
  using (profesional_id = (select auth.uid()) and private.is_active_professional())
  with check (profesional_id = (select auth.uid()) and private.is_active_professional());

create table if not exists public.evoluciones (
  id uuid primary key default gen_random_uuid(),
  profesional_id uuid not null references public.profiles(id) on delete cascade,
  paciente_id uuid not null references public.pacientes(id) on delete cascade,
  fecha date not null default current_date,
  profesional_nombre text not null,
  motivo text default '',
  evaluacion text default '',
  tratamiento text default '',
  ejercicios text default '',
  observaciones text default '',
  proxima_indicacion text default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_evoluciones_paciente on public.evoluciones (paciente_id);

alter table public.evoluciones enable row level security;

create policy "Solo profesional dueno activo accede a evoluciones"
  on public.evoluciones for all
  to authenticated
  using (profesional_id = (select auth.uid()) and private.is_active_professional())
  with check (profesional_id = (select auth.uid()) and private.is_active_professional());

create table if not exists public.turnos (
  id uuid primary key default gen_random_uuid(),
  profesional_id uuid not null references public.profiles(id) on delete cascade,
  paciente_id uuid not null references public.pacientes(id) on delete cascade,
  fecha date not null,
  hora text not null,
  tipo text not null default 'Control',
  estado text not null default 'Confirmado' check (estado in ('Confirmado', 'Pendiente', 'Realizado', 'Ausente', 'Cancelado')),
  google_synced boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_turnos_prof_fecha on public.turnos (profesional_id, fecha);

alter table public.turnos enable row level security;

create policy "Solo profesional dueno activo accede a turnos"
  on public.turnos for all
  to authenticated
  using (profesional_id = (select auth.uid()) and private.is_active_professional())
  with check (profesional_id = (select auth.uid()) and private.is_active_professional());

create table if not exists public.facturas (
  id uuid primary key default gen_random_uuid(),
  profesional_id uuid not null references public.profiles(id) on delete cascade,
  paciente_id uuid not null references public.pacientes(id) on delete cascade,
  mes text not null,
  sesiones integer not null default 1,
  valor_sesion integer not null default 0,
  fechas_sesiones text default '',
  importe integer not null default 0,
  estado text not null default 'Pendiente' check (estado in ('Pendiente', 'Facturado')),
  created_at timestamptz not null default now()
);

create index if not exists idx_facturas_prof_mes on public.facturas (profesional_id, mes);

alter table public.facturas enable row level security;

create policy "Solo profesional dueno activo accede a facturas"
  on public.facturas for all
  to authenticated
  using (profesional_id = (select auth.uid()) and private.is_active_professional())
  with check (profesional_id = (select auth.uid()) and private.is_active_professional());

create table if not exists public.documentos_paciente (
  id uuid primary key default gen_random_uuid(),
  profesional_id uuid not null references public.profiles(id) on delete cascade,
  paciente_id uuid not null references public.pacientes(id) on delete cascade,
  kind text not null check (kind in ('archivo', 'estudio')),
  titulo text not null,
  categoria text not null default 'General',
  fecha date not null default current_date,
  nota text default '',
  file_name text default '',
  storage_path text,
  created_at timestamptz not null default now()
);

create index if not exists idx_docs_paciente on public.documentos_paciente (paciente_id);

alter table public.documentos_paciente enable row level security;

create policy "Solo profesional dueno activo accede a documentos"
  on public.documentos_paciente for all
  to authenticated
  using (profesional_id = (select auth.uid()) and private.is_active_professional())
  with check (profesional_id = (select auth.uid()) and private.is_active_professional());

create table if not exists public.mapa_dolor_registros (
  id uuid primary key default gen_random_uuid(),
  profesional_id uuid not null references public.profiles(id) on delete cascade,
  paciente_id uuid not null references public.pacientes(id) on delete cascade,
  region text not null,
  capa text not null,
  vista text not null,
  intensidad integer not null default 5,
  tipos_dolor jsonb not null default '[]'::jsonb,
  frecuencia text default 'Constante',
  irradiacion text default 'No',
  irradiacion_hacia text default '',
  observaciones text default '',
  updated_at timestamptz not null default now(),
  unique (paciente_id, region)
);

alter table public.mapa_dolor_registros enable row level security;

create policy "Solo profesional dueno activo accede a mapa de dolor"
  on public.mapa_dolor_registros for all
  to authenticated
  using (profesional_id = (select auth.uid()) and private.is_active_professional())
  with check (profesional_id = (select auth.uid()) and private.is_active_professional());

-- 6. BUCKET PRIVADO DE STORAGE PARA ESTUDIOS Y ARCHIVOS
insert into storage.buckets (id, name, public)
values ('clinical-files', 'clinical-files', false)
on conflict (id) do nothing;

create policy "Profesional activo gestiona sus archivos clinicos"
  on storage.objects for all
  to authenticated
  using (
    bucket_id = 'clinical-files'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and private.is_active_professional()
  )
  with check (
    bucket_id = 'clinical-files'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and private.is_active_professional()
  );

-- ============================================================================
-- NOTA PARA CREAR TU USUARIO SUPERADMIN INICIAL:
-- 1. Registrate normalmente desde la app (o creá el usuario en Authentication -> Users).
-- 2. Luego ejecutá en SQL Editor reemplazando TU_EMAIL:
--    update public.profiles
--    set rol = 'superadmin', suscripcion_activa = true, estado_suscripcion = 'activa'
--    where email = 'TU_EMAIL';
-- ============================================================================
