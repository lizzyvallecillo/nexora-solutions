-- =====================================================================
--  NEXORA SOLUTIONS · Esquema de base de datos para Supabase
--  Parcial III · Traductores e Intérpretes II
--
--  CÓMO USARLO:
--    1. Abre tu proyecto en https://supabase.com  →  SQL Editor  →  New query
--    2. Pega TODO este archivo y presiona "Run".
--    3. El script se puede ejecutar varias veces sin romper nada.
--
--  CONTENIDO:
--    1. Tipos           → rol_usuario (administrador / empleado)
--    2. Tablas          → perfiles, servicios, mensajes_contacto
--    3. Funciones       → rol_actual(), es_admin(), es_personal()
--    4. Triggers        → crear perfil al registrar usuario, auditoría, protección
--    5. RLS (políticas) → la seguridad real NO depende de ocultar botones
--    6. RPC segura      → admin_eliminar_usuario()
--    7. Storage         → bucket "servicios" para imágenes
--    8. Datos iniciales → 6 servicios de ejemplo
--
--  IMPORTANTE: las contraseñas NUNCA se guardan en estas tablas.
--  Supabase Auth las administra en auth.users (cifradas).
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1. TIPOS
-- ---------------------------------------------------------------------
do $$
begin
  create type public.rol_usuario as enum ('administrador', 'empleado');
exception
  when duplicate_object then null;  -- ya existe, continuar
end $$;


-- ---------------------------------------------------------------------
-- 2. TABLAS
-- ---------------------------------------------------------------------

-- 2.1 Perfiles: un registro por cada usuario de Supabase Auth (relación 1 a 1)
create table if not exists public.perfiles (
  id              uuid primary key references auth.users (id) on delete cascade,
  nombre_completo text not null default '',
  correo          text not null,
  telefono        text,
  rol             public.rol_usuario not null default 'empleado',
  activo          boolean not null default false,   -- nace inactivo hasta que un admin lo active
  creado_en       timestamptz not null default now(),
  actualizado_en  timestamptz not null default now()
);

comment on table public.perfiles is 'Datos y rol de cada usuario autenticado. Sin contraseñas.';

-- 2.2 Servicios: catálogo que se muestra en el sitio público
create table if not exists public.servicios (
  id              bigint generated always as identity primary key,
  titulo          text not null check (char_length(titulo) between 3 and 120),
  categoria       text not null default 'General',
  descripcion     text not null check (char_length(descripcion) between 10 and 600),
  detalles        text[] not null default '{}',          -- viñetas: "Garantía de 30 días", etc.
  precio_desde    numeric(10,2) check (precio_desde >= 0),
  duracion        text,
  icono           text not null default 'code',
  imagen_url      text,
  destacado       boolean not null default false,       -- aparece en la página de inicio
  publicado       boolean not null default true,        -- visible para el público
  creado_por      uuid references public.perfiles (id) on delete set null,
  actualizado_por uuid references public.perfiles (id) on delete set null,
  creado_en       timestamptz not null default now(),
  actualizado_en  timestamptz not null default now()
);

create index if not exists servicios_publicado_idx on public.servicios (publicado, destacado);

-- 2.3 Mensajes del formulario de contacto
create table if not exists public.mensajes_contacto (
  id               bigint generated always as identity primary key,
  nombre           text not null check (char_length(nombre) between 2 and 100),
  correo           text not null check (correo ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  telefono         text,
  servicio_interes text,
  asunto           text not null check (char_length(asunto) between 3 and 150),
  mensaje          text not null check (char_length(mensaje) between 10 and 2000),
  atendido         boolean not null default false,
  creado_en        timestamptz not null default now()
);


-- ---------------------------------------------------------------------
-- 3. FUNCIONES DE APOYO PARA LAS POLÍTICAS
--    security definer = se ejecutan con permisos del dueño para poder
--    leer "perfiles" sin caer en recursión de RLS.
-- ---------------------------------------------------------------------
create or replace function public.rol_actual()
returns public.rol_usuario
language sql stable security definer
set search_path = public
as $$
  select rol from public.perfiles
  where id = auth.uid() and activo = true;
$$;

create or replace function public.es_admin()
returns boolean
language sql stable security definer
set search_path = public
as $$
  select coalesce(public.rol_actual() = 'administrador', false);
$$;

-- Personal autorizado = administrador o empleado ACTIVO
create or replace function public.es_personal()
returns boolean
language sql stable security definer
set search_path = public
as $$
  select public.rol_actual() is not null;
$$;


-- ---------------------------------------------------------------------
-- 4. TRIGGERS
-- ---------------------------------------------------------------------

-- 4.1 Al crear un usuario en Supabase Auth se crea su perfil automáticamente.
--     Siempre nace como "empleado" e INACTIVO: nadie puede auto-asignarse
--     el rol de administrador enviando metadatos falsos.
create or replace function public.crear_perfil_nuevo_usuario()
returns trigger
language plpgsql security definer
set search_path = public
as $$
begin
  insert into public.perfiles (id, correo, nombre_completo, rol, activo)
  values (
    new.id,
    new.email,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'nombre_completo'), ''), split_part(new.email, '@', 1)),
    'empleado',
    false
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists al_crear_usuario on auth.users;
create trigger al_crear_usuario
  after insert on auth.users
  for each row execute function public.crear_perfil_nuevo_usuario();

-- 4.2 Si cambia el correo en Auth, se sincroniza en perfiles
create or replace function public.sincronizar_correo_perfil()
returns trigger
language plpgsql security definer
set search_path = public
as $$
begin
  update public.perfiles set correo = new.email where id = new.id;
  return new;
end;
$$;

drop trigger if exists al_cambiar_correo on auth.users;
create trigger al_cambiar_correo
  after update of email on auth.users
  for each row execute function public.sincronizar_correo_perfil();

-- 4.3 Protección de perfiles: el correo no se edita desde el navegador y
--     un administrador no puede quitarse su propio rol ni desactivarse
--     (evita quedarse sin administradores por error).
create or replace function public.proteger_perfil()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.actualizado_en := now();
  new.id := old.id;
  new.creado_en := old.creado_en;

  -- auth.uid() es NULL cuando se ejecuta desde el SQL Editor o con service_role
  if auth.uid() is not null then
    new.correo := old.correo;
    if old.id = auth.uid() and (new.rol <> old.rol or new.activo = false) then
      raise exception 'No puedes cambiar tu propio rol ni desactivar tu propia cuenta.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists antes_actualizar_perfil on public.perfiles;
create trigger antes_actualizar_perfil
  before update on public.perfiles
  for each row execute function public.proteger_perfil();

-- 4.4 Auditoría de servicios: quién lo creó / modificó y cuándo
create or replace function public.auditar_servicio()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    new.creado_por := auth.uid();
    new.creado_en  := now();
  else
    new.creado_por := old.creado_por;
    new.creado_en  := old.creado_en;
  end if;
  new.actualizado_por := auth.uid();
  new.actualizado_en  := now();
  return new;
end;
$$;

drop trigger if exists antes_guardar_servicio on public.servicios;
create trigger antes_guardar_servicio
  before insert or update on public.servicios
  for each row execute function public.auditar_servicio();


-- ---------------------------------------------------------------------
-- 5. SEGURIDAD A NIVEL DE FILA (RLS)
-- ---------------------------------------------------------------------
alter table public.perfiles          enable row level security;
alter table public.servicios         enable row level security;
alter table public.mensajes_contacto enable row level security;

-- Permisos base por rol de Postgres (RLS filtra después fila por fila)
grant usage on schema public to anon, authenticated;
grant select                    on public.servicios         to anon, authenticated;
grant insert, update, delete    on public.servicios         to authenticated;
grant select, update            on public.perfiles          to authenticated;
grant insert                    on public.mensajes_contacto to anon, authenticated;
grant select, update, delete    on public.mensajes_contacto to authenticated;

-- 5.1 PERFILES -------------------------------------------------------
drop policy if exists "perfiles: ver el propio o admin ve todos" on public.perfiles;
create policy "perfiles: ver el propio o admin ve todos"
  on public.perfiles for select to authenticated
  using (id = auth.uid() or public.es_admin());

drop policy if exists "perfiles: solo admin actualiza" on public.perfiles;
create policy "perfiles: solo admin actualiza"
  on public.perfiles for update to authenticated
  using (public.es_admin())
  with check (public.es_admin());
-- No hay política INSERT ni DELETE: los perfiles los crea el trigger y
-- se eliminan en cascada al borrar el usuario de Auth (RPC del punto 6).

-- 5.2 SERVICIOS ------------------------------------------------------
drop policy if exists "servicios: lectura publica o personal" on public.servicios;
create policy "servicios: lectura publica o personal"
  on public.servicios for select to anon, authenticated
  using (publicado = true or public.es_personal());

drop policy if exists "servicios: personal inserta" on public.servicios;
create policy "servicios: personal inserta"
  on public.servicios for insert to authenticated
  with check (public.es_personal());

drop policy if exists "servicios: personal actualiza" on public.servicios;
create policy "servicios: personal actualiza"
  on public.servicios for update to authenticated
  using (public.es_personal())
  with check (public.es_personal());

drop policy if exists "servicios: personal elimina" on public.servicios;
create policy "servicios: personal elimina"
  on public.servicios for delete to authenticated
  using (public.es_personal());

-- 5.3 MENSAJES DE CONTACTO ------------------------------------------
drop policy if exists "mensajes: cualquiera envia" on public.mensajes_contacto;
create policy "mensajes: cualquiera envia"
  on public.mensajes_contacto for insert to anon, authenticated
  with check (atendido = false);

drop policy if exists "mensajes: personal lee" on public.mensajes_contacto;
create policy "mensajes: personal lee"
  on public.mensajes_contacto for select to authenticated
  using (public.es_personal());

drop policy if exists "mensajes: personal actualiza" on public.mensajes_contacto;
create policy "mensajes: personal actualiza"
  on public.mensajes_contacto for update to authenticated
  using (public.es_personal())
  with check (public.es_personal());

drop policy if exists "mensajes: personal elimina" on public.mensajes_contacto;
create policy "mensajes: personal elimina"
  on public.mensajes_contacto for delete to authenticated
  using (public.es_personal());


-- ---------------------------------------------------------------------
-- 6. RPC SEGURA: eliminar usuario (solo Administrador)
--    Se ejecuta en el servidor. Aunque un empleado la llame desde la
--    consola del navegador, la función lo rechaza.
-- ---------------------------------------------------------------------
create or replace function public.admin_eliminar_usuario(p_usuario uuid)
returns void
language plpgsql security definer
set search_path = public, auth
as $$
begin
  if not public.es_admin() then
    raise exception 'Solo un Administrador puede eliminar usuarios.' using errcode = '42501';
  end if;
  if p_usuario = auth.uid() then
    raise exception 'No puedes eliminar tu propia cuenta.';
  end if;
  delete from auth.users where id = p_usuario;   -- el perfil se borra en cascada
end;
$$;

revoke all on function public.admin_eliminar_usuario(uuid) from public, anon;
grant execute on function public.admin_eliminar_usuario(uuid) to authenticated;


-- ---------------------------------------------------------------------
-- 7. STORAGE: imágenes de servicios (bucket público de solo lectura)
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('servicios', 'servicios', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

drop policy if exists "imagenes servicios: lectura publica" on storage.objects;
create policy "imagenes servicios: lectura publica"
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'servicios');

drop policy if exists "imagenes servicios: personal sube" on storage.objects;
create policy "imagenes servicios: personal sube"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'servicios' and public.es_personal());

drop policy if exists "imagenes servicios: personal modifica" on storage.objects;
create policy "imagenes servicios: personal modifica"
  on storage.objects for update to authenticated
  using (bucket_id = 'servicios' and public.es_personal());

drop policy if exists "imagenes servicios: personal elimina" on storage.objects;
create policy "imagenes servicios: personal elimina"
  on storage.objects for delete to authenticated
  using (bucket_id = 'servicios' and public.es_personal());


-- ---------------------------------------------------------------------
-- 8. DATOS INICIALES
-- ---------------------------------------------------------------------

-- 8.1 Perfiles para usuarios que ya existían antes de correr el script
insert into public.perfiles (id, correo, nombre_completo, activo)
select id, email, split_part(email, '@', 1), false
from auth.users
on conflict (id) do nothing;

-- 8.2 Servicios de ejemplo (solo si la tabla está vacía)
insert into public.servicios (titulo, categoria, descripcion, detalles, precio_desde, duracion, icono, imagen_url, destacado)
select * from (values
  ('Diseño y desarrollo web', 'Desarrollo',
   'Sitios y aplicaciones web modernas, rápidas y adaptables, pensadas para convertir visitantes en clientes.',
   array['Diseño adaptable a celular y computadora','Optimización SEO básica','Panel administrable','Asesoría de dominio y hosting'],
   8500.00, '2 a 6 semanas', 'code',
   'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=900&q=70', true),
  ('Mantenimiento y reparación de computadoras', 'Hardware',
   'Diagnóstico, limpieza y reparación de equipos de escritorio y portátiles para extender su vida útil.',
   array['Diagnóstico completo del equipo','Limpieza interna y pasta térmica','Reemplazo de piezas','Garantía de 30 días'],
   650.00, '24 a 72 horas', 'wrench',
   'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=70', true),
  ('Instalación y configuración de redes', 'Redes',
   'Redes cableadas e inalámbricas estables y seguras para hogares, oficinas y pequeñas empresas.',
   array['Cableado estructurado','Configuración de routers y Wi-Fi','Segmentación y seguridad','Documentación de la red'],
   2500.00, '1 a 3 días', 'network',
   'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=900&q=70', true),
  ('Soporte técnico', 'Soporte',
   'Atención remota y presencial para resolver incidencias y mantener tu operación sin interrupciones.',
   array['Atención remota y presencial','Resolución de incidencias','Planes mensuales para empresas','Seguimiento por ticket'],
   400.00, 'Remoto o presencial', 'headset',
   'https://images.unsplash.com/photo-1551434678-e076c223a692?auto=format&fit=crop&w=900&q=70', false),
  ('Instalación y actualización de software', 'Software',
   'Instalación, actualización y configuración de sistemas operativos, programas y controladores.',
   array['Sistemas operativos y drivers','Ofimática y antivirus','Migración de datos','Solo software con licencia'],
   350.00, 'Mismo día', 'download',
   'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=900&q=70', false),
  ('Diseño gráfico e identidad visual', 'Diseño',
   'Creamos la imagen de tu marca: logotipo, paleta, tipografía y piezas listas para redes y papelería.',
   array['Logotipo y manual de marca','Papelería corporativa','Piezas para redes sociales','Archivos editables'],
   3200.00, '1 a 3 semanas', 'palette',
   'https://images.unsplash.com/photo-1561070791-2526d30994b5?auto=format&fit=crop&w=900&q=70', false)
) as v(titulo, categoria, descripcion, detalles, precio_desde, duracion, icono, imagen_url, destacado)
where not exists (select 1 from public.servicios);


-- =====================================================================
--  PRIMER ADMINISTRADOR
--  1. Supabase → Authentication → Users → "Add user" → "Create new user"
--     (marca "Auto Confirm User").
--  2. Cambia el correo de abajo por el que creaste y ejecuta SOLO esta línea:
--
--  update public.perfiles
--     set rol = 'administrador', activo = true, nombre_completo = 'Administrador NEXORA'
--   where correo = 'admin@nexora.test';
-- =====================================================================
