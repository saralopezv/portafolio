# MI MARCA, MI PORTAFOLIO DIGITAL

* **Nombre del estudiante:** Sara López Valencia
* **Asignatura:** Aplicaciones móviles y web (Equivalente al alcance de Lenguaje de Programación para APPs)
* **Momento Evaluativo:** 3

## 📝 Problema
La necesidad de centralizar y exponer de manera profesional el trabajo creativo, ilustraciones, diseños y concept art desarrollados a lo largo de mi carrera como diseñadora crossmedia, permitiendo a potenciales clientes o reclutadores filtrar, explorar y contactarme fácilmente.

## 🎯 Objetivo
Diseñar e implementar un avance funcional y operativo del portafolio profesional, integrando identidad de marca (fresí), arquitectura de información, un Design System sólido y componentes reutilizables, demostrando una navegación coherente y al menos el 50% de las funcionalidades clave planificadas (adaptado a tecnologías web: HTML, CSS, JavaScript y Bulma).

## 🚀 Funcionalidades del MVP

| Funcionalidad | Estado | Evidencia |
| :--- | :--- | :--- |
| Explorar y filtrar proyectos | Implementada | Página `proyectos.html`. |
| Buscar proyectos | Implementada | Buscador de la galería de proyectos. |
| Galería continua con animaciones de entrada | Implementada | Todos los bloques aparecen al recorrer `proyectos.html`. |
| Registro e inicio de sesión (tabla `users`) | Implementada; requiere aplicar el SQL de la sección de configuración | Página `cuenta.html`. |
| Enviar solicitud asociada a la cuenta | Implementada; requiere probar con las credenciales del proyecto | Un `INSERT` en `public.requests` con `user_id`. |
| Ver historial de solicitudes | Implementada | Pestaña «Mis solicitudes» del panel. |
| Instalar como app (PWA) y abrir el portafolio sin conexión | Implementada | `manifest.webmanifest`, `sw.js` e iconos de instalación. El contenido de Supabase requiere internet. |
| Roles `admin` / `user` asignados en la base de datos | Implementada | Columna `rol` de `public.users`; enrutado en `js/account.js`. |
| Panel admin: bandeja de solicitudes de todos los usuarios | Implementada | Vista admin de `cuenta.html`. |
| Diagrama de Gantt editable por el admin | Implementada | Tabla `public.tasks`; crear, editar y eliminar tareas. |
| Vista de avances (Gantt en solo lectura) para el usuario | Implementada | Botón «Ver avances» en «Mis solicitudes». |

## ⚙️ Instrucciones de Instalación y Ejecución

El sitio usa HTML, CSS y JavaScript sin proceso de compilación. Para probar la integración de Supabase, sí debes servirlo por HTTP local (no abrir los HTML con doble clic).

1. Clona este repositorio y entra a su carpeta.
2. En Supabase (SQL Editor) ejecuta el SQL de la sección **Configuración MVP de Supabase** (reconstrucción de tablas) y luego el de **Roles y tareas (Gantt)**.
3. Completa `js/supabase-config.js` con la **Project URL** y la **Publishable/anon key** del proyecto Supabase. Esta clave es pública para el navegador; nunca uses `service_role` aquí.
4. Ejecuta un servidor local, por ejemplo:
   ```bash
   py -m http.server 8000
   ```
   También puedes usar `python -m http.server 8000` o la extensión Live Server.
5. Abre `http://localhost:8000` y entra a **Mi cuenta**.
6. Crea una cuenta, inicia sesión, envía una solicitud y revisa la pestaña **Mis solicitudes**.

### Instalar como aplicación (PWA)

Publicada en Vercel (HTTPS), la web se puede instalar desde el navegador:

- **Android / Chrome:** abre el sitio, toca el menú ⋮ y elige **Instalar aplicación** o **Añadir a pantalla de inicio**.
- **Escritorio / Chrome o Edge:** usa el icono **Instalar** de la barra de direcciones o la opción de instalación del menú.
- **iPhone / iPad:** en Safari, toca **Compartir → Añadir a pantalla de inicio**.

La primera visita requiere conexión para descargar el shell. Después se conservan las páginas y recursos básicos; las imágenes se guardan al visitarlas. El login, las solicitudes y demás datos de Supabase necesitan internet.

## 📁 Estructura del Código y Carpetas

*   **Raíz (`/`):** Contiene `index.html`, `sobre-mi.html`, `proyectos.html`, `servicios.html`, `cuenta.html` y `privacidad.html`.
*   **`/css`:** `styles.css` centraliza la identidad visual y las variables de color y tipografía.
*   **`/js/main.js`:** Navegación móvil, modales, filtros, búsqueda, animaciones de la galería y registro del service worker.
*   **`/manifest.webmanifest` y `/sw.js`:** Configuración instalable de la PWA y caché del shell estático.
*   **`/offline.html` e iconos `/assets/pwa-*`:** Pantalla sin conexión e iconos de instalación.
*   **`/js/supabase-config.js`:** Project URL y Publishable/anon key pública que usa el navegador. No guardar aquí una `service_role` key.
*   **`/js/account.js`:** Registro e inicio de sesión comparando `email`/`pass` en `public.users`, sesión y rol en `localStorage`, enrutado admin/usuario, cálculo de estimado, `INSERT`/`SELECT` de solicitudes, CRUD de tareas (`public.tasks`) y renderizado del diagrama de Gantt.
*   **Supabase:** `public.users` guarda las cuentas (`full_name`, `email`, `phone`, `pass`, `rol`), `public.requests` guarda las solicitudes asociadas mediante `user_id` y `public.tasks` guarda las etapas del Gantt de cada solicitud. No se usa Supabase Auth ni confirmación de correo.
*   **Diseño (Figma):** Design System, Atomic Design y pantallas del portafolio.

## 🔌 Configuración MVP de Supabase

La página de solicitud usa Supabase JS v2 desde CDN. Al ser una web estática, no carga variables desde `.env`: coloca la Project URL y la Publishable/anon key en `js/supabase-config.js`. La clave pública se expone en el navegador; nunca uses la `service_role` key.

Las tarifas iniciales en `js/account.js` son demostrativas. Cámbialas por tus precios reales antes de publicar; el total se presenta como estimado y se confirma manualmente.

El formulario hace un `INSERT` en `public.requests` con `user_id`, `selected_services`, `currency`, `estimated_total` y `description`; el nombre, correo y teléfono no se repiten porque ya viven en `public.users`. El panel hace un `SELECT` de `requests` filtrando por `user_id` para mostrar «Mis solicitudes».

### SQL a ejecutar en Supabase (reconstrucción completa)

```sql
-- 1) limpieza (solo si no hay datos que conservar)
drop table if exists public.requests;
drop table if exists public.users;

-- 2) tabla de cuentas (id automático, sin Supabase Auth)
create table public.users (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null unique,
  phone text,
  pass text not null,
  created_at timestamptz not null default now()
);

-- 3) tabla de solicitudes
create table public.requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid,
  selected_services jsonb not null default '[]'::jsonb,
  currency text not null default 'COP',
  estimated_total numeric not null default 0,
  description text not null,
  status text not null default 'pendiente',
  created_at timestamptz not null default now()
);

-- 4) permisos para que el navegador use las tablas
grant usage on schema public to anon;
grant select, insert on public.users to anon;
grant select, insert on public.requests to anon;

-- 5) políticas RLS mínimas (MVP sin seguridad)
alter table public.users enable row level security;
alter table public.requests enable row level security;

create policy "users can be read and created"
  on public.users for all to anon using (true) with check (true);

create policy "requests can be read and created"
  on public.requests for all to anon using (true) with check (true);
```

> Aviso: la contraseña se guarda y se compara **en texto plano** y cualquiera con la clave pública podría leer las tablas. Es un MVP didáctico sin medidas de seguridad, como se pidió; no uses datos reales sensibles.

### SQL de ajuste: roles y tareas (Gantt)

```sql
-- 1) rol en los usuarios: 'user' por defecto, 'admin' se asigna a mano
alter table public.users
  add column if not exists rol text not null default 'user';

alter table public.users drop constraint if exists users_rol_check;
alter table public.users
  add constraint users_rol_check check (rol in ('user', 'admin'));

-- 2) relación solicitud → usuario (permite mostrar quién envió cada solicitud)
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.requests'::regclass and contype = 'f'
  ) then
    alter table public.requests
      add constraint requests_user_id_fkey
      foreign key (user_id) references public.users(id) on delete set null;
  end if;
end $$;

-- 3) tareas/avances: cada fila es un bloque del diagrama de Gantt
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.requests(id) on delete cascade,
  title text not null,
  start_date date not null,
  end_date date not null,
  status text not null default 'pendiente',   -- pendiente | en curso | completada
  progress integer not null default 0,        -- 0 a 100
  order_index integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint tasks_progress_check check (progress between 0 and 100),
  constraint tasks_dates_check check (end_date >= start_date)
);

create index if not exists tasks_request_id_idx on public.tasks(request_id);

-- 4) permisos del navegador (MVP sin seguridad)
grant usage on schema public to anon;
grant select, insert, update, delete on public.tasks to anon;
grant update on public.requests to anon;   -- el admin cambia el estado

alter table public.tasks enable row level security;
drop policy if exists "tasks can be read and created" on public.tasks;
create policy "tasks can be read and created"
  on public.tasks for all to anon using (true) with check (true);

-- 5) ASIGNACIÓN MANUAL DEL ROL (cambia el correo por el tuyo)
update public.users
set rol = 'admin'
where email = 'TU_CORREO@gmail.com';
```

Con esto: el correo del paso 5 entra al panel de administración (bandeja + Gantt editable) y el resto de las cuentas ven su panel normal con el botón «Ver avances».

## 📈 Próximos pasos (Momento 3)
* Terminar la inyección de contenido real (imágenes) en las tarjetas.
* Finalizar la implementación del Modal para ver el detalle en alta resolución de las obras.
* Conectar el formulario de contacto o los enlaces directos a WhatsApp/Correo electrónico.
