# MI MARCA, MI PORTAFOLIO DIGITAL

* **Nombre del estudiante:** Sara López Valencia
* **Asignatura:** Aplicaciones móviles y web (Equivalente al alcance de Lenguaje de Programación para APPs)
* **Momento Evaluativo:** 2

## 📝 Problema
La necesidad de centralizar y exponer de manera profesional el trabajo creativo, ilustraciones, diseños y concept art desarrollados a lo largo de mi carrera como diseñadora crossmedia, permitiendo a potenciales clientes o reclutadores filtrar, explorar y contactarme fácilmente.

## 🎯 Objetivo
Diseñar e implementar un avance funcional y operativo del portafolio profesional, integrando identidad de marca (fresí), arquitectura de información, un Design System sólido y componentes reutilizables, demostrando una navegación coherente y al menos el 50% de las funcionalidades clave planificadas (adaptado a tecnologías web: HTML, CSS, JavaScript y Bulma).

## 🚀 Funcionalidades del MVP

| Funcionalidad | Estado | Evidencia |
| :--- | :--- | :--- |
| Explorar y filtrar proyectos | Implementada | Página `proyectos.html`. |
| Buscar proyectos | Implementada | Buscador de la galería de proyectos. |
| Cargar más proyectos | Implementada | Botón al final de la galería. |
| Registro e inicio de sesión (tabla `users`) | Implementada; requiere aplicar el SQL de la sección de configuración | Página `cuenta.html`. |
| Enviar solicitud asociada a la cuenta | Implementada; requiere probar con las credenciales del proyecto | Un `INSERT` en `public.requests` con `user_id`. |
| Ver historial de solicitudes | Implementada | Pestaña «Mis solicitudes» del panel. |

## ⚙️ Instrucciones de Instalación y Ejecución

El sitio usa HTML, CSS y JavaScript sin proceso de compilación. Para probar la integración de Supabase, sí debes servirlo por HTTP local (no abrir los HTML con doble clic).

1. Clona este repositorio y entra a su carpeta.
2. En Supabase (SQL Editor) ejecuta el SQL de la sección **Configuración MVP de Supabase** para agregar las columnas `email`/`pass` y los permisos de lectura/escritura.
3. Completa `js/supabase-config.js` con la **Project URL** y la **Publishable/anon key** del proyecto Supabase. Esta clave es pública para el navegador; nunca uses `service_role` aquí.
4. Ejecuta un servidor local, por ejemplo:
   ```bash
   py -m http.server 8000
   ```
   También puedes usar `python -m http.server 8000` o la extensión Live Server.
5. Abre `http://localhost:8000` y entra a **Mi cuenta**.
6. Crea una cuenta, inicia sesión, envía una solicitud y revisa la pestaña **Mis solicitudes**.

## 📁 Estructura del Código y Carpetas

*   **Raíz (`/`):** Contiene `index.html`, `sobre-mi.html`, `proyectos.html`, `servicios.html`, `cuenta.html` y `privacidad.html`.
*   **`/css`:** `styles.css` centraliza la identidad visual y las variables de color y tipografía.
*   **`/js/main.js`:** Navegación móvil, modales, filtros, búsqueda, paginación y animaciones.
*   **`/js/supabase-config.js`:** Project URL y Publishable/anon key pública que usa el navegador. No guardar aquí una `service_role` key.
*   **`/js/account.js`:** Registro e inicio de sesión comparando `email`/`pass` en `public.users`, sesión en `localStorage`, cálculo de estimado, `INSERT` de solicitudes con `user_id` y `SELECT` del historial propio.
*   **Supabase:** `public.users` guarda las cuentas (`full_name`, `email`, `phone`, `pass`) y `public.requests` guarda las solicitudes asociadas mediante `user_id`. No se usa Supabase Auth ni confirmación de correo.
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

## 📈 Próximos pasos (Momento 3)
* Terminar la inyección de contenido real (imágenes) en las tarjetas.
* Finalizar la implementación del Modal para ver el detalle en alta resolución de las obras.
* Conectar el formulario de contacto o los enlaces directos a WhatsApp/Correo electrónico.