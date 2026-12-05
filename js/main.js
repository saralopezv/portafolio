/**
 * PORTAFOLIO FRESI - INTERACCIONES Y ANIMACIONES CON GSAP & SCROLLTRIGGER
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Menú móvil
  const navToggleBtn = document.querySelector('.nav-toggle-btn');
  const navMenu = document.querySelector('#nav-menu');

  if (navToggleBtn && navMenu) {
    navToggleBtn.addEventListener('click', () => {
      const isOpen = navMenu.classList.toggle('is-open');
      navToggleBtn.classList.toggle('is-open', isOpen);
      navToggleBtn.setAttribute('aria-expanded', String(isOpen));
      document.body.classList.toggle('mobile-nav-open', isOpen);

      if (typeof gsap !== 'undefined' && window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
        if (isOpen) {
          gsap.fromTo(navMenu,
            { autoAlpha: 0, y: -12, scale: 0.96 },
            { autoAlpha: 1, y: 0, scale: 1, duration: 0.32, ease: 'back.out(1.7)' }
          );
          gsap.from('.nav-links.is-open a', {
            autoAlpha: 0,
            x: -12,
            duration: 0.28,
            stagger: 0.055,
            ease: 'power2.out'
          });
        }
      }
    });

    const closeMobileNav = () => {
      navMenu.classList.remove('is-open');
      navToggleBtn.classList.remove('is-open');
      navToggleBtn.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('mobile-nav-open');
    };

    navMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMobileNav);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && navMenu.classList.contains('is-open')) {
        closeMobileNav();
        navToggleBtn.focus();
      }
    });

    document.addEventListener('pointerdown', (event) => {
      if (!navMenu.classList.contains('is-open')) return;
      if (!navMenu.contains(event.target) && !navToggleBtn.contains(event.target)) {
        closeMobileNav();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 768) closeMobileNav();
    }, { passive: true });

    const originalToggle = navToggleBtn.onclick;
    navToggleBtn.onclick = originalToggle;
  }

  const navbar = document.querySelector('.navbar-wrapper');
  const updateNavbar = () => {
    navbar?.classList.toggle('is-scrolled', window.scrollY > 18);
  };
  updateNavbar();
  window.addEventListener('scroll', updateNavbar, { passive: true });

  if (typeof gsap !== 'undefined' && window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
    gsap.timeline({ defaults: { ease: 'power3.out' } })
      .from('.nav-brand', {
        y: -10,
        autoAlpha: 0,
        scale: 0.94,
        rotation: 0,
        duration: 0.55
      })
      .from('.nav-links a', {
        y: -10,
        autoAlpha: 0,
        scale: 0.92,
        rotation: (index) => (index % 2 === 0 ? -3 : 3),
        duration: 0.48,
        stagger: 0.07,
        ease: 'back.out(1.5)'
      }, '-=0.38');
  }

  // --- ANIMACIONES DE LA PÁGINA DE SERVICIOS ---
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    if (document.querySelector('.services-page')) {
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (!reduceMotion) {
        gsap.timeline({ defaults: { ease: 'power3.out' } })
          .from('.gsap-service-header', {
            y: 40,
            autoAlpha: 0,
            duration: 0.85,
            stagger: 0.12
          });

        gsap.to('.spark-one', {
          y: -18,
          rotation: 8,
          repeat: -1,
          yoyo: true,
          duration: 2.8,
          ease: 'sine.inOut'
        });

        gsap.to('.spark-two', {
          y: 14,
          rotation: -8,
          repeat: -1,
          yoyo: true,
          duration: 3.2,
          ease: 'sine.inOut'
        });

        gsap.utils.toArray('.gsap-service-card').forEach((card, index) => {
          gsap.from(card, {
            scrollTrigger: {
              trigger: card,
              start: 'top 82%',
              toggleActions: 'play none none reverse'
            },
            x: index % 2 === 0 ? -90 : 90,
            y: 35,
            rotation: index % 2 === 0 ? -2 : 2,
            autoAlpha: 0,
            duration: 1,
            ease: 'back.out(1.35)'
          });
        });

        gsap.from('.gsap-service-process', {
          scrollTrigger: {
            trigger: '.services-process',
            start: 'top 78%',
            toggleActions: 'play none none reverse'
          },
          y: 55,
          autoAlpha: 0,
          duration: 0.85,
          stagger: 0.12,
          ease: 'power3.out'
        });

        gsap.to('.process-line span', {
          scrollTrigger: {
            trigger: '.process-line',
            start: 'top 80%',
            toggleActions: 'play none none reverse'
          },
          width: '100%',
          duration: 1.4,
          ease: 'power2.out'
        });
      }
    }
  }

  // --- ANIMACIÓN DE LA PÁGINA DE PRIVACIDAD ---
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    if (document.querySelector('.privacy-page') && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.timeline({ defaults: { ease: 'power3.out' } })
        .from('.privacy-kicker', { y: 20, autoAlpha: 0, duration: 0.6 })
        .from('.privacy-hero h1', { y: 35, autoAlpha: 0, duration: 0.9 }, '-=0.35')
        .from('.privacy-intro', { y: 22, autoAlpha: 0, duration: 0.65 }, '-=0.45');

      gsap.utils.toArray('.privacy-card').forEach((card, index) => {
        gsap.from(card, {
          scrollTrigger: {
            trigger: card,
            start: 'top 82%',
            toggleActions: 'play none none reverse'
          },
          y: 45,
          x: index % 2 === 0 ? -18 : 18,
          autoAlpha: 0,
          duration: 0.75,
          ease: 'power3.out'
        });
      });
    }
  }

  // 2. Modal de proyectos
  const modal = document.querySelector('#modal-proyecto');
  const modalCat = document.querySelector('#modal-cat');
  const modalTitle = document.querySelector('#modal-title');
  const modalDesc = document.querySelector('#modal-desc');
  const modalProjectLinks = document.querySelector('#modal-project-links');
  const modalProjectInstagram = document.querySelector('#modal-project-instagram');
  const modalProjectInstagramLabel = document.querySelector('#modal-project-instagram-label');
  const modalProjectInstagramSecondary = document.querySelector('#modal-project-instagram-secondary');
  const modalProjectInstagramSecondaryLabel = document.querySelector('#modal-project-instagram-secondary-label');
  const modalProjectWebsite = document.querySelector('#modal-project-website');
  const modalProjectWebsiteLabel = document.querySelector('#modal-project-website-label');
  const modalVisualArea = document.querySelector('#modal-visual-area');
  const modalCloseBtn = document.querySelector('.modal-close-btn');
  const modalBackdrop = document.querySelector('.modal-backdrop');
  const imageViewer = document.querySelector('#project-image-viewer');
  const imageViewerImage = document.querySelector('#image-viewer-image');
  const imageViewerCaption = document.querySelector('#image-viewer-caption');
  const imageViewerCount = document.querySelector('#image-viewer-count');
  const imageViewerClose = document.querySelector('#image-viewer-close');
  const imageViewerBackdrop = document.querySelector('#image-viewer-backdrop');
  const imageViewerPrev = document.querySelector('#image-viewer-prev');
  const imageViewerNext = document.querySelector('#image-viewer-next');

  let modalImages = [];
  let modalImageIndex = 0;
  let modalImageLabel = '';
  let modalAutoplayTimer = null;
  let modalGalleryPaused = false;
  let modalAutoplayPaused = false;
  const galleryMotionOK = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function animateGalleryImage(image) {
    if (!galleryMotionOK || typeof gsap === 'undefined' || !image) return;
    gsap.fromTo(
      image,
      { autoAlpha: 0, x: 16, scale: 1.025 },
      { autoAlpha: 1, x: 0, scale: 1, duration: 0.65, ease: 'power2.out', clearProps: 'transform' }
    );
  }

  function renderModalGallery(title) {
    if (!modalVisualArea) return;
    modalVisualArea.replaceChildren();

    if (!modalImages.length) {
      const text = document.createElement('span');
      text.className = 'modal-ph-text';
      text.textContent = 'Muestra del Proyecto';
      const note = document.createElement('span');
      note.className = 'modal-ph-sub';
      note.textContent = 'Espacio para imagen final';
      modalVisualArea.append(text, note);
      modalVisualArea.classList.remove('has-image', 'has-gallery');
      return;
    }

    const image = document.createElement('img');
    image.src = modalImages[modalImageIndex];
    const imageName = modalImageLabel || title || 'proyecto';
    image.alt = `${imageName} · imagen ${modalImageIndex + 1}`;
    image.decoding = 'async';
    image.tabIndex = 0;
    image.setAttribute('role', 'button');
    image.setAttribute('aria-label', `Ampliar ${image.alt}`);
    image.title = 'Haz clic para ampliar';
    modalVisualArea.appendChild(image);
    modalVisualArea.classList.add('has-image');
    animateGalleryImage(image);
    modalVisualArea.classList.toggle('has-gallery', modalImages.length > 1);

    if (modalImages.length > 1) {
      const previous = document.createElement('button');
      previous.type = 'button';
      previous.className = 'gallery-control gallery-prev';
      previous.setAttribute('aria-label', 'Foto anterior');
      previous.textContent = '‹';
      previous.addEventListener('click', () => changeModalImage(-1, title));

      const next = document.createElement('button');
      next.type = 'button';
      next.className = 'gallery-control gallery-next';
      next.setAttribute('aria-label', 'Foto siguiente');
      next.textContent = '›';
      next.addEventListener('click', () => changeModalImage(1, title));

      const counter = document.createElement('span');
      counter.className = 'gallery-counter';
      counter.textContent = `${modalImageIndex + 1} / ${modalImages.length}`;
      counter.setAttribute('aria-live', 'off');

      const toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = 'gallery-toggle';
      toggle.textContent = modalAutoplayPaused ? '▶' : 'Ⅱ';
      toggle.setAttribute('aria-label', modalAutoplayPaused ? 'Reanudar rotación automática' : 'Pausar rotación automática');
      toggle.setAttribute('aria-pressed', String(modalAutoplayPaused));
      toggle.addEventListener('click', () => {
        modalAutoplayPaused = !modalAutoplayPaused;
        toggle.textContent = modalAutoplayPaused ? '▶' : 'Ⅱ';
        toggle.setAttribute('aria-label', modalAutoplayPaused ? 'Reanudar rotación automática' : 'Pausar rotación automática');
        toggle.setAttribute('aria-pressed', String(modalAutoplayPaused));
      });

      modalVisualArea.append(previous, counter, next, toggle);
    }
  }

  function changeModalImage(direction, title) {
    if (modalImages.length < 2) return;
    modalImageIndex = (modalImageIndex + direction + modalImages.length) % modalImages.length;
    renderModalGallery(title);
  }

  function renderImageViewer() {
    if (!imageViewer || !imageViewerImage || !modalImages.length) return;
    imageViewerImage.src = modalImages[modalImageIndex];
    imageViewerImage.alt = `${modalImageLabel || modalTitle?.textContent || 'Proyecto'} · imagen ${modalImageIndex + 1}`;
    if (imageViewerCaption) imageViewerCaption.textContent = modalImageLabel || modalTitle?.textContent || 'Ilustración';
    if (imageViewerCount) {
      imageViewerCount.textContent = modalImages.length > 1 ? `${modalImageIndex + 1} / ${modalImages.length}` : '';
      imageViewerCount.hidden = modalImages.length < 2;
    }
    if (imageViewerPrev) imageViewerPrev.hidden = modalImages.length < 2;
    if (imageViewerNext) imageViewerNext.hidden = modalImages.length < 2;
    if (galleryMotionOK && typeof gsap !== 'undefined') {
      gsap.fromTo(imageViewerImage, { autoAlpha: 0, scale: 0.985 }, { autoAlpha: 1, scale: 1, duration: 0.35, ease: 'power2.out', clearProps: 'transform' });
    }
  }

  function openImageViewer() {
    if (!imageViewer || !modalImages.length) return;
    modalGalleryPaused = true;
    renderImageViewer();
    imageViewer.hidden = false;
    imageViewer.setAttribute('aria-hidden', 'false');
    imageViewerClose?.focus();
  }

  function changeViewerImage(direction) {
    if (!imageViewer || imageViewer.hidden || modalImages.length < 2) return;
    modalImageIndex = (modalImageIndex + direction + modalImages.length) % modalImages.length;
    renderImageViewer();
  }

  function closeImageViewer({ restoreFocus = true } = {}) {
    if (!imageViewer || imageViewer.hidden) return;
    imageViewer.hidden = true;
    imageViewer.setAttribute('aria-hidden', 'true');
    modalGalleryPaused = false;
    // Mantiene sincronizado el carrusel pequeño del popup con la última imagen vista.
    renderModalGallery(modalTitle?.textContent || '');
    if (restoreFocus) {
      const imageTrigger = modalVisualArea?.querySelector('img');
      if (imageTrigger) imageTrigger.focus();
      else modalCloseBtn?.focus();
    }
  }

  modalVisualArea?.addEventListener('click', (event) => {
    if (event.target instanceof HTMLImageElement) openImageViewer();
  });

  modalVisualArea?.addEventListener('keydown', (event) => {
    if (event.target instanceof HTMLImageElement && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      openImageViewer();
    }
  });

  imageViewerClose?.addEventListener('click', () => closeImageViewer());
  imageViewerBackdrop?.addEventListener('click', () => closeImageViewer());
  imageViewerPrev?.addEventListener('click', () => changeViewerImage(-1));
  imageViewerNext?.addEventListener('click', () => changeViewerImage(1));

  function stopModalAutoplay() {
    if (modalAutoplayTimer) window.clearInterval(modalAutoplayTimer);
    modalAutoplayTimer = null;
  }

  function startModalAutoplay() {
    stopModalAutoplay();
    if (!galleryMotionOK || modalImages.length < 2) return;
    modalAutoplayTimer = window.setInterval(() => {
      if (!modal?.classList.contains('is-active') || (imageViewer && !imageViewer.hidden) || modalGalleryPaused || modalAutoplayPaused || document.hidden) return;
      changeModalImage(1, modalTitle?.textContent || '');
    }, 5000);
  }

  modalVisualArea?.addEventListener('pointerenter', () => { modalGalleryPaused = true; });
  modalVisualArea?.addEventListener('pointerleave', () => { modalGalleryPaused = false; });
  modalVisualArea?.addEventListener('focusin', (event) => {
    if (!event.target.closest('.gallery-toggle')) modalGalleryPaused = true;
  });
  modalVisualArea?.addEventListener('focusout', (event) => {
    if (!modalVisualArea.contains(event.relatedTarget) || event.relatedTarget?.closest('.gallery-toggle')) {
      modalGalleryPaused = false;
    }
  });

  function setProjectLink(anchor, url, labelElement, label, fallbackLabel) {
    if (!anchor) return false;
    const safeUrl = /^https?:\/\//i.test(url || '') ? url : '';
    anchor.hidden = !safeUrl;
    if (safeUrl) anchor.href = safeUrl;
    else anchor.removeAttribute('href');
    if (labelElement) labelElement.textContent = label || fallbackLabel;
    return Boolean(safeUrl);
  }

  function updateProjectLinks(links = {}) {
    const hasInstagram = setProjectLink(
      modalProjectInstagram,
      links.instagram,
      modalProjectInstagramLabel,
      links.instagramLabel,
      'Instagram'
    );
    const hasSecondaryInstagram = setProjectLink(
      modalProjectInstagramSecondary,
      links.instagramSecondary,
      modalProjectInstagramSecondaryLabel,
      links.instagramSecondaryLabel,
      'Instagram'
    );
    const hasWebsite = setProjectLink(
      modalProjectWebsite,
      links.website,
      modalProjectWebsiteLabel,
      links.websiteLabel,
      'Página web'
    );
    if (modalProjectLinks) modalProjectLinks.hidden = !(hasInstagram || hasSecondaryInstagram || hasWebsite);
  }

  function openModal(title, category, description, images = [], startingIndex = 0, imageLabel = '', projectLinks = {}) {
    if (!modal) return;
    if (modalTitle) modalTitle.textContent = title || 'Proyecto';
    if (modalCat) modalCat.textContent = category || 'Ilustración';
    if (modalDesc) modalDesc.textContent = description || 'Detalles del proyecto visual.';
    updateProjectLinks(projectLinks);
    modalImages = Array.isArray(images) ? images : [];
    modalImageIndex = Math.max(0, Math.min(startingIndex, modalImages.length - 1));
    modalImageLabel = imageLabel || title || 'proyecto';
    modalGalleryPaused = false;
    modalAutoplayPaused = false;
    renderModalGallery(title);

    modal.classList.add('is-active');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    modalCloseBtn?.focus();
    startModalAutoplay();
  }

  function closeModal() {
    if (!modal) return;
    if (imageViewer && !imageViewer.hidden) closeImageViewer({ restoreFocus: false });
    stopModalAutoplay();
    modalGalleryPaused = false;
    modalAutoplayPaused = false;
    modal.classList.remove('is-active');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function getCardImages(card) {
    const list = card.getAttribute('data-images');
    if (list) return list.split('|').map((path) => path.trim()).filter(Boolean);
    const image = card.getAttribute('data-image');
    return image ? [image] : [];
  }

  document.querySelectorAll('.project-card-v2:not(.carousel-project)').forEach((card) => {
    card.addEventListener('click', () => {
      openModal(
        card.getAttribute('data-title'),
        card.getAttribute('data-cat'),
        card.getAttribute('data-desc'),
        getCardImages(card)
      );
    });
  });

  document.querySelectorAll('.carousel-card-open').forEach((button) => {
    button.addEventListener('click', () => {
      const images = getCardImages(button);
      openModal(
        button.getAttribute('data-title'),
        button.getAttribute('data-cat'),
        button.getAttribute('data-desc'),
        images,
        Number.parseInt(button.getAttribute('data-image-index') || '0', 10),
        button.getAttribute('data-image-label') || button.getAttribute('data-title'),
        {
          instagram: button.getAttribute('data-instagram'),
          instagramLabel: button.getAttribute('data-instagram-label'),
          instagramSecondary: button.getAttribute('data-instagram-secondary'),
          instagramSecondaryLabel: button.getAttribute('data-instagram-secondary-label'),
          website: button.getAttribute('data-website'),
          websiteLabel: button.getAttribute('data-website-label')
        }
      );
    });
  });

  document.querySelectorAll('.carousel-project').forEach((carousel) => {
    const opener = carousel.querySelector('.carousel-card-open');
    const image = carousel.querySelector('.carousel-visual img');
    const count = carousel.querySelector('.carousel-count');
    const toggle = carousel.querySelector('.carousel-toggle');
    const paths = getCardImages(opener);
    let index = Number.parseInt(opener?.getAttribute('data-image-index') || '0', 10);
    let autoplayPaused = false;

    const showSlide = (nextIndex) => {
      if (!image || !paths.length) return;
      index = (nextIndex + paths.length) % paths.length;
      image.src = paths[index];
      const imageLabel = opener?.getAttribute('data-image-label') || opener?.getAttribute('data-title') || 'Proyecto';
      image.alt = `${imageLabel} · imagen ${index + 1}`;
      if (count) count.textContent = `${index + 1} / ${paths.length}`;
      opener?.setAttribute('data-image-index', String(index));
      animateGalleryImage(image);
    };

    if (galleryMotionOK && paths.length > 1) {
      window.setInterval(() => {
        const isVisible = carousel.getClientRects().length > 0;
        const isHovering = window.matchMedia('(hover: hover) and (pointer: fine)').matches && carousel.matches(':hover');
        const focusedElement = document.activeElement;
        const isFocusedOnCarousel = carousel.contains(focusedElement) && !focusedElement.classList.contains('carousel-toggle');
        if (!isVisible || autoplayPaused || isHovering || isFocusedOnCarousel || document.hidden || modal?.classList.contains('is-active')) return;
        showSlide(index + 1);
      }, 5000);
    }

    toggle?.addEventListener('click', (event) => {
      event.stopPropagation();
      autoplayPaused = !autoplayPaused;
      toggle.textContent = autoplayPaused ? '▶' : 'Ⅱ';
      toggle.setAttribute('aria-label', autoplayPaused ? 'Reanudar rotación automática' : 'Pausar rotación automática');
      toggle.setAttribute('aria-pressed', String(autoplayPaused));
    });

    carousel.querySelector('.carousel-prev')?.addEventListener('click', (event) => {
      event.stopPropagation();
      showSlide(index - 1);
    });
    carousel.querySelector('.carousel-next')?.addEventListener('click', (event) => {
      event.stopPropagation();
      showSlide(index + 1);
    });
  });

  modalCloseBtn?.addEventListener('click', closeModal);
  modalBackdrop?.addEventListener('click', closeModal);

  document.addEventListener('keydown', (e) => {
    if (imageViewer && !imageViewer.hidden) {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeImageViewer();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        changeViewerImage(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        changeViewerImage(1);
      }
      return;
    }

    if (!modal?.classList.contains('is-active')) return;
    if (e.key === 'Escape') {
      closeModal();
    } else if (e.key === 'ArrowLeft') {
      changeModalImage(-1, modalTitle?.textContent || '');
    } else if (e.key === 'ArrowRight') {
      changeModalImage(1, modalTitle?.textContent || '');
    }
  });

  // 3. ANIMACIONES GSAP + SCROLLTRIGGER
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);

    const mm = gsap.matchMedia();

    mm.add(
      {
        isDesktop: '(min-width: 800px)',
        reduceMotion: '(prefers-reduced-motion: reduce)'
      },
      (context) => {
        const { isDesktop, reduceMotion } = context.conditions;

        if (reduceMotion) {
          return;
        }

                // --- ANIMACIÓN DE ENTRADA HERO ---
        if (document.querySelector('.hero-fresi-title')) {
          const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });
          heroTl
            .from('.hero-fresi-title', { duration: 1.2, y: 70, opacity: 0, scale: 1.25, rotation: -4, transformOrigin: 'left bottom' })
            .from('.draw-line-path', { duration: 0.8, strokeDashoffset: 450, ease: 'power2.inOut' }, '-=0.5')
            .from('.draw-star-group', { duration: 0.6, scale: 0, rotation: -180, transformOrigin: 'center center', ease: 'back.out(2)' }, '-=0.2')
            .from('.hero-author-name', { duration: 0.9, x: -60, opacity: 0 }, '-=0.4')
            .from('.draw-line-path-2', { duration: 0.7, strokeDashoffset: 450, ease: 'power2.inOut' }, '-=0.5')
            .from('.hero-tagline', { duration: 0.8, y: 30, opacity: 0 }, '-=0.3')
            .from('.btn-wine-ref', { duration: 0.7, scale: 0.7, opacity: 0, ease: 'back.out(1.7)' }, '-=0.4')
            .from('.hero-art-collage > *', { duration: 1.2, y: 80, scale: 0.8, opacity: 0, stagger: 0.15, ease: 'elastic.out(1, 0.6)' }, '-=0.9');
        }

        // --- ANIMACIÓN DE PÁGINAS INTERNAS ---
        if (document.querySelector('.gsap-page-title')) {
          gsap.from('.gsap-page-title > *', {
            duration: 0.8, y: 30, opacity: 0, stagger: 0.1, ease: 'power2.out'
          });
        }

        // --- ANIMACIÓN EXAGERADA DE SCROLL PARA HERO & COLLAGE ---
        if (isDesktop) {
          // Pinning / Transformación del texto del Hero al bajar
          gsap.to('.hero-brand-block', {
            scrollTrigger: {
              trigger: '.hero-reference-section',
              start: 'top top',
              end: 'bottom top',
              scrub: 1.2
            },
            scale: 0.75,
            y: -120,
            rotation: -3,
            opacity: 0.15,
            transformOrigin: 'top left'
          });

          // Parallax multinivel en las capas del collage
          gsap.to('.paint-splatter-bg', {
            scrollTrigger: {
              trigger: '.hero-reference-section',
              start: 'top top',
              end: 'bottom top',
              scrub: 0.5
            },
            scale: 1.35,
            rotation: 25,
            y: -80
          });

          gsap.to('.mini-artwork-card', {
            scrollTrigger: {
              trigger: '.hero-reference-section',
              start: 'top top',
              end: 'bottom top',
              scrub: 0.7
            },
            y: -180,
            x: -40,
            rotation: -22
          });

          gsap.to('.rich-strawberry-hero', {
            scrollTrigger: {
              trigger: '.hero-reference-section',
              start: 'top top',
              end: 'bottom top',
              scrub: 1
            },
            y: -260,
            rotation: 35,
            scale: 1.25
          });

          gsap.to('.workshop-stamp-wrap', {
            scrollTrigger: {
              trigger: '.hero-reference-section',
              start: 'top top',
              end: 'bottom top',
              scrub: 0.6
            },
            y: -140,
            x: 60,
            scale: 1.3
          });

          gsap.to('.tag-top-left', {
            scrollTrigger: {
              trigger: '.hero-reference-section',
              start: 'top top',
              end: 'bottom top',
              scrub: 0.8
            },
            x: -90,
            y: -160,
            rotation: -18
          });

          gsap.to('.tag-bottom-right', {
            scrollTrigger: {
              trigger: '.hero-reference-section',
              start: 'top top',
              end: 'bottom top',
              scrub: 1.1
            },
            x: 80,
            y: -220,
            rotation: 20
          });

          // --- PARALLAX INTERACTIVO AL MOVER EL MOUSE SOBRE EL COLLAGE ---
          const collage = document.querySelector('#hero-art-collage');
          if (collage) {
            collage.addEventListener('mousemove', (e) => {
              const rect = collage.getBoundingClientRect();
              const xRel = (e.clientX - rect.left) / rect.width - 0.5;
              const yRel = (e.clientY - rect.top) / rect.height - 0.5;

              gsap.to('.rich-strawberry-hero', { x: xRel * 25, y: yRel * 25, duration: 0.6 });
              gsap.to('.mini-artwork-card', { x: xRel * -20, y: yRel * -20, duration: 0.6 });
              gsap.to('.workshop-stamp-wrap', { x: xRel * 30, y: yRel * 30, duration: 0.6 });
              gsap.to('.collage-tag', { x: xRel * -15, y: yRel * -15, duration: 0.6 });
            });

            collage.addEventListener('mouseleave', () => {
              gsap.to('.rich-strawberry-hero, .mini-artwork-card, .workshop-stamp-wrap, .collage-tag', {
                x: 0,
                y: 0,
                duration: 0.8,
                ease: 'power2.out'
              });
            });
          }
        }

        // --- ANIMACIÓN ENTRADA SECCIÓN SOBRE MÍ ---
                if (document.querySelector('.gsap-reveal-left')) {
          const leftReveals = gsap.utils.toArray('.gsap-reveal-left');
          leftReveals.forEach(el => {
            gsap.from(el, {
              scrollTrigger: { trigger: el, start: 'top 85%', toggleActions: 'play none none reverse' },
              duration: 1.1, x: -100, opacity: 0, ease: 'power3.out'
            });
          });
        }

                if (document.querySelector('.gsap-reveal-right')) {
          const rightReveals = gsap.utils.toArray('.gsap-reveal-right');
          rightReveals.forEach(el => {
            gsap.from(el, {
              scrollTrigger: { trigger: el, start: 'top 85%', toggleActions: 'play none none reverse' },
              duration: 1.2, x: 120, rotation: 12, opacity: 0, ease: 'back.out(1.4)'
            });
          });
        }

        // --- ANIMACIÓN ENTRADA EXAGERADA DE SERVICIOS (STAGGER) ---
                if (document.querySelector('.gsap-card')) {
          gsap.from('.gsap-card', {
            scrollTrigger: { trigger: '.gsap-card', start: 'top 80%', toggleActions: 'play none none reverse' },
            duration: 0.9, y: 100, scale: 0.8, rotation: (index) => (index % 2 === 0 ? -6 : 6), opacity: 0, stagger: 0.15, ease: 'back.out(1.7)'
          });
        }

        // --- ANIMACIÓN DE GALERÍA DE PROYECTOS ---
        const projectBlocks = gsap.utils.toArray('.gsap-reveal-block');
        projectBlocks.forEach((block) => {
          gsap.from(block, {
            scrollTrigger: {
              trigger: block,
              start: 'top 80%',
              toggleActions: 'play none none reverse'
            },
            duration: 1,
            y: 80,
            opacity: 0,
            ease: 'power3.out'
          });

          const cards = block.querySelectorAll('.gsap-proj');
          if (cards.length) {
            gsap.from(cards, {
              scrollTrigger: {
                trigger: block,
                start: 'top 75%',
                toggleActions: 'play none none reverse'
              },
              duration: 0.9,
              y: 60,
              scale: 0.9,
              opacity: 0,
              stagger: 0.18,
              ease: 'power2.out'
            });
          }
        });

        // --- ANIMACIÓN SECCIÓN CONTACTO ---
                if (document.querySelector('.gsap-contact-scale')) {
          gsap.from('.gsap-contact-scale', {
            scrollTrigger: { trigger: '.gsap-contact-scale', start: 'top 80%', toggleActions: 'play none none reverse' },
            duration: 1.2, scale: 0.7, rotation: -4, opacity: 0, ease: 'elastic.out(1, 0.6)'
          });
        }
      }
    );

    ScrollTrigger.refresh();
  }

  // --- LÓGICA OPERATIVA (FILTRO Y BÚSQUEDA; GALERÍA CONTINUA) ---
  const filterBtns = document.querySelectorAll('#portfolio-filters .button');
  const searchInput = document.getElementById('portfolio-search');
  const projectBlocks = document.querySelectorAll('#portfolio-grid .project-block');
  
  if (filterBtns.length > 0 && projectBlocks.length > 0) {
    // 1. Filtro por categorías
    filterBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        // Estilos activos
        filterBtns.forEach(b => {
          b.classList.remove('is-active', 'btn-cream', 'has-text-plum');
          b.classList.add('is-outlined', 'has-text-cream');
          b.style.borderColor = 'var(--cream)';
        });
        e.target.classList.add('is-active', 'btn-cream');
        e.target.classList.remove('is-outlined', 'has-text-cream');
        e.target.style.borderColor = 'transparent';

        const filterVal = e.target.getAttribute('data-filter');
        
        projectBlocks.forEach(block => {
          const category = block.getAttribute('data-category');
          if (filterVal === 'all' || category === filterVal) {
            block.style.display = 'block';
          } else {
            block.style.display = 'none';
          }
        });
        ScrollTrigger.refresh();
      });
    });

    // 2. Búsqueda en vivo
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase();
        
        projectBlocks.forEach(block => {
          let hasMatch = false;
          const cards = block.querySelectorAll('.project-card-v2');
          
          cards.forEach(card => {
            const searchableCard = card.querySelector('.carousel-card-open') || card;
            const title = (searchableCard.getAttribute('data-title') || '').toLowerCase();
            const desc = (searchableCard.getAttribute('data-desc') || '').toLowerCase();
            if (title.includes(query) || desc.includes(query)) {
              card.parentElement.style.display = '';
              hasMatch = true;
            } else {
              card.parentElement.style.display = 'none';
            }
          });
          
          // Ocultar bloque si ninguna tarjeta coincide
          if (!hasMatch && query !== '') {
            block.style.display = 'none';
          } else {
            block.style.display = 'block';
          }
        });
        ScrollTrigger.refresh();
      });
    }

  }

  // PWA: registro del service worker para instalación y caché del shell estático.
  if ('serviceWorker' in navigator && window.location.protocol !== 'file:') {
    navigator.serviceWorker.register('./sw.js', { scope: './' })
      .catch((error) => console.warn('No se pudo registrar la PWA de fresí:', error));
  }

  // PWA: botón «Instalar app» en la navegación.
  const installBtn = document.getElementById('nav-install-btn');
  if (installBtn) {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true;
    const isIOS =
      /iphone|ipad|ipod/i.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    let deferredPrompt = null;

    // Chrome/Edge/Android avisan cuando la instalación está disponible.
    window.addEventListener('beforeinstallprompt', (event) => {
      event.preventDefault();
      deferredPrompt = event;
      installBtn.hidden = isStandalone;
    });

    window.addEventListener('appinstalled', () => {
      installBtn.hidden = true;
      closeInstallHelp();
    });

    // En iPhone/iPad no existe el prompt automático: se muestra la ayuda manual.
    if (!isStandalone && isIOS) {
      installBtn.hidden = false;
    }

    const closeInstallHelp = () => {
      const overlay = document.getElementById('install-help');
      if (!overlay || overlay.hidden) return;
      overlay.hidden = true;
      installBtn.focus();
    };

    const openInstallHelp = () => {
      let overlay = document.getElementById('install-help');
      if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'install-help';
        overlay.className = 'install-help-overlay';
        overlay.hidden = true;
        overlay.innerHTML = `
          <div class="install-help-panel" role="dialog" aria-modal="true" aria-labelledby="install-help-title">
            <button class="install-help-close" type="button" aria-label="Cerrar ayuda de instalación">✕</button>
            <h3 id="install-help-title">Instalar fresí</h3>
            <p class="install-help-intro">Guarda el portafolio en tu dispositivo para abrirlo con un toque, incluso sin conexión.</p>
            <ol class="install-help-steps">
              <li><strong>iPhone / iPad (Safari):</strong> toca el botón <span class="install-help-share">Compartir</span> y elige <strong>Añadir a pantalla de inicio</strong>.</li>
              <li><strong>Android (Chrome):</strong> abre el menú <span class="install-help-menu">⋮</span> y toca <strong>Instalar aplicación</strong>.</li>
              <li><strong>Computador (Chrome / Edge):</strong> usa el ícono de instalación en la barra de direcciones o el menú <span class="install-help-menu">⋮</span> → <strong>Instalar aplicación</strong>.</li>
            </ol>
            <p class="install-help-note">El login y las solicitudes necesitan internet; el resto del portafolio queda guardado.</p>
          </div>`;
        document.body.appendChild(overlay);

        overlay.querySelector('.install-help-close').addEventListener('click', closeInstallHelp);
        overlay.addEventListener('click', (event) => {
          if (event.target === overlay) closeInstallHelp();
        });
        document.addEventListener('keydown', (event) => {
          if (event.key === 'Escape') closeInstallHelp();
        });
      }
      overlay.hidden = false;
      overlay.querySelector('.install-help-close').focus();
    };

    installBtn.addEventListener('click', async () => {
      if (deferredPrompt) {
        deferredPrompt.prompt();
        try {
          const choice = await deferredPrompt.userChoice;
          if (choice.outcome === 'accepted') installBtn.hidden = true;
        } catch { /* El usuario puede cerrar el diálogo sin decidir. */ }
        deferredPrompt = null;
        return;
      }
      openInstallHelp();
    });
  }
});
