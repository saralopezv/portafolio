# Portafolio Digital - Sara López Valencia (Fresí)

Primer avance funcional del portafolio profesional para la asignatura Aplicaciones Móviles y Web (Momento Evaluativo 2 - Diseño Crossmedia, UCC).

## 🚀 Tecnologías utilizadas

Este proyecto fue desarrollado utilizando una ruta tecnológica a medida (Ruta B), sin el uso de constructores visuales ni CMS, enfocándose en código semántico y buenas prácticas:

*   **HTML5:** Estructuración semántica del contenido, dividiendo la página en secciones claras (`<header>`, `<main>`, `<section>`, `<footer>`).
*   **CSS3 (Custom & Bulma 1.0.4):**
    *   **Variables CSS (Design Tokens):** Uso extensivo de variables para la paleta de colores (`--cream`, `--plum`, `--wine`, etc.), tipografías y radios de borde, garantizando consistencia visual en todo el proyecto.
    *   **Framework CSS (Bulma):** Integración del sistema de grillas (`columns`), contenedores (`container`) y clases utilitarias (`is-flex`, `mt-*`, `tags`, etc.) para agilizar la maquetación y asegurar la adaptabilidad, manteniendo la identidad visual mediante *overrides*.
*   **JavaScript (ES6+):** Lógica para interactividad básica (menú móvil, modales).
*   **GSAP & ScrollTrigger:** Librerías de animación profesional para lograr la entrada fluida de los elementos, el comportamiento dinámico de la cabecera, el parallax en el collage ilustrado (Hero) y los efectos de revelado al hacer scroll.

## 📂 Estructura del Proyecto

La arquitectura de la información se divide en tres páginas principales para mejorar la experiencia de usuario y evitar la saturación de contenido:

1.  **`index.html` (Home):** Presentación principal (Hero con collage ilustrado), resumen de servicios, accesos directos (CTAs) a las páginas internas de proceso creativo y galería de obras, y la sección de contacto.
2.  **`sobre-mi.html` (Historia & Proceso):** Biografía extendida, manifiesto visual y desglose interactivo del proceso creativo ("Del papel a la pantalla"), junto con el listado detallado de herramientas y técnicas (tradicionales y digitales).
3.  **`proyectos.html` (Galería de Obras):** Catálogo de proyectos organizado por categorías (Concept Art, Ilustraciones, Diseño/Marcas, Otros), además de un apartado para trabajos en curso.

### Directorios
*   `/css`: Contiene `styles.css` con los estilos globales, design tokens y overrides de Bulma.
*   `/js`: Contiene `main.js` con la inicialización del DOM y las líneas de tiempo de GSAP (protegidas por vista).
*   *Nota: Los recursos gráficos (imágenes finales) serán integrados en la siguiente fase del proyecto.*

## ⚙️ Ejecución y Despliegue

### Entorno Local
Para visualizar y probar el proyecto en un entorno local, no se requiere la compilación de 
activos (sin Node.js ni bundlers). 
Simplemente puedes:
1.  Clonar el repositorio.
2.  Abrir el archivo `index.html` en cualquier navegador web moderno (Chrome, Firefox, Safari, Edge).
3.  *Opcional pero recomendado:* Usar extensiones como "Live Server" en VS Code para una mejor experiencia de recarga automática.

### Despliegue Público
El proyecto está configurado para integración continua y se encuentra desplegado públicamente en Vercel/GitHub Pages:
*   **URL Pública:** [https://portafolio-theta-peach.vercel.app/](https://portafolio-theta-peach.vercel.app/)

## 🎨 Design System y Atomic Design
El sistema visual ha sido documentado y proyectado previamente en Figma, respetando la estructura del Atomic Design (Átomos como botones y colores, Moléculas como tarjetas de servicios, Organismos como la cabecera y el pie de página).
