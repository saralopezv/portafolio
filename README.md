# MI MARCA, MI PORTAFOLIO DIGITAL

* **Nombre del estudiante:** Sara López Valencia
* **Asignatura:** Aplicaciones móviles y web (Equivalente al alcance de Lenguaje de Programación para APPs)
* **Momento Evaluativo:** 2

## 📝 Problema
La necesidad de centralizar y exponer de manera profesional el trabajo creativo, ilustraciones, diseños y concept art desarrollados a lo largo de mi carrera como diseñadora crossmedia, permitiendo a potenciales clientes o reclutadores filtrar, explorar y contactarme fácilmente.

## 🎯 Objetivo
Diseñar e implementar un avance funcional y operativo del portafolio profesional, integrando identidad de marca (fresí), arquitectura de información, un Design System sólido y componentes reutilizables, demostrando una navegación coherente y al menos el 50% de las funcionalidades clave planificadas (adaptado a tecnologías web: HTML, CSS, JavaScript y Bulma).

## 🚀 Funcionalidades Planificadas (6 en total)
1. **Filtrar proyectos por categoría:** Permite al usuario seleccionar etiquetas (Concept Art, Ilustraciones, etc.) y visualizar únicamente las obras correspondientes.
2. **Buscar proyectos por nombre/descripción (Búsqueda en vivo):** Filtrado dinámico ingresando texto en una barra de búsqueda.
3. **Paginación / Cargar más:** Carga progresiva de los proyectos en la galería para no saturar la vista inicial.
4. *Ver detalles del proyecto (Modal):* Expansión de una tarjeta de proyecto para ver su información detallada. *(Pendiente/En desarrollo - Estructura HTML lista, contenido dinámico faltante)*.
5. *Formulario de contacto operativo:* Recepción y validación de mensajes desde la sección de contacto. *(Pendiente)*
6. *Modo Oscuro/Claro (Theme Toggle):* Alternancia de la paleta de colores general del portafolio. *(Pendiente)*

## 📊 Inventario de Funcionalidades y Porcentaje de Avance
Se han completado **3 de 6** funcionalidades planificadas, lo que equivale a un **50% de avance funcional**.

| Funcionalidad | Estado | Evidencia |
| :--- | :--- | :--- |
| Filtrar proyectos por categoría | **Completa** | Página *Proyectos* -> Botones superiores (Concept Art, Ilustraciones, Diseño). |
| Buscar proyectos en vivo | **Completa** | Página *Proyectos* -> Barra de búsqueda en la parte superior derecha. |
| Cargar más (Paginación) | **Completa** | Página *Proyectos* -> Botón "Cargar más proyectos ↓" al final de la galería. |
| Ver detalles en Modal | *Pendiente* | - |
| Formulario de contacto | *Pendiente* | - |
| Modo Oscuro/Claro | *Pendiente* | - |

## ⚙️ Instrucciones de Instalación y Ejecución

Dado que este proyecto está desarrollado en tecnologías web nativas (HTML, CSS, JS), **no requiere compilación ni instalación de paquetes**.

1. Clona este repositorio en tu máquina local:
   ```bash
   git clone https://github.com/saralopezv/portafolio.git
   ```
2. Navega a la carpeta del proyecto.
3. Abre el archivo `index.html` haciendo doble clic, lo que lo abrirá en tu navegador web predeterminado.
4. Para visualizar las funcionalidades operativas (búsqueda, filtros y carga), navega a la sección **"Proyectos"** en el menú superior.

## 📁 Estructura del Código y Carpetas

*   **Raíz (`/`):** Contiene las 3 pantallas principales del sitio (`index.html`, `sobre-mi.html`, `proyectos.html`). Cada pantalla es navegable y responsiva.
*   **`/css`:** Contiene `styles.css`. Aquí se centraliza el **Design System** a través de variables de entorno CSS (`--cream`, `--wine`, etc.), equivalentes al uso de `ThemeData` en entornos orientados a componentes.
*   **`/js`:** Contiene `main.js`, encargado de la lógica operativa (filtros, búsquedas, paginación simulada y animaciones).
*   **Diseño (Figma):** El diseño completo, incluyendo wireframes, Design System y Atomic Design documentado, se encuentra en el archivo de Figma del proyecto.

## 📈 Próximos pasos (Momento 3)
* Terminar la inyección de contenido real (imágenes) en las tarjetas.
* Finalizar la implementación del Modal para ver el detalle en alta resolución de las obras.
* Conectar el formulario de contacto o los enlaces directos a WhatsApp/Correo electrónico.