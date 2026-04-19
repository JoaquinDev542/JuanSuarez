// ============================================================
// SCROLL FADE-IN — IntersectionObserver (repetible)
// ============================================================
// Selector automático: detecta los elementos de contenido
// relevantes sin necesidad de añadir clases manualmente.
// ============================================================

(function initScrollAnimations() {

  // ── 1. Selector automático de elementos animables ──────────
  //
  // Incluye: tarjetas de servicio, ítems de galería, tarjetas
  // de testimonios, bloques "sobre", stats, items de contacto,
  // columnas del footer, secciones de encabezado y las clases
  // .reveal que ya existen en el HTML.
  //
  // Excluye: nav, botón flotante WhatsApp y hero (ya visibles
  // al cargar, no necesitan animación de scroll de entrada).

  const ANIMATED_SELECTORS = [
    /* Clases existentes de reveal */
    '.reveal',

    /* Tarjetas y artículos */
    '.service-card',
    '.testimonial-card',
    '.galeria-item',

    /* Bloques de sección */
    '.servicios-header',
    '.galeria-header',
    '.testimonios-header',
    '.sobre-img-wrap',
    '.sobre-content',

    /* Stats del hero */
    '.stat-item',

    /* Ítems de contacto */
    '.contact-item',
    '.contacto-info',
    '.contact-form',

    /* Footer */
    '.footer-brand',
    '.footer-col',

    /* Ítems de lista "sobre mí" */
    '.sobre-list-item',
  ].join(', ');

  // ── 2. Recoge todos los elementos y deduplica ──────────────
  const unique = [...new Set(document.querySelectorAll(ANIMATED_SELECTORS))];

  // Aplica el estado inicial oculto via clase CSS
  unique.forEach(el => el.classList.add('scroll-hidden'));

  // ── 3. Observer sin unobserve → animación repetible ───────
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('scroll-visible');
          entry.target.classList.remove('scroll-hidden');
        } else {
          entry.target.classList.remove('scroll-visible');
          entry.target.classList.add('scroll-hidden');
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px',
    }
  );

  unique.forEach(el => io.observe(el));

})();

// ——————————————————————————————————
// 1. NAVBAR: Add .scrolled class on scroll
// ——————————————————————————————————
const navbar = document.getElementById('navbar');

window.addEventListener('scroll', () => {
  if (window.scrollY > 60) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
}, { passive: true });


// ——————————————————————————————————
// 2. HAMBURGER MENU toggle
// ——————————————————————————————————
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');
const MOBILE_BREAKPOINT = 768;

hamburger.addEventListener('click', () => {
  const isOpen = navLinks.classList.toggle('open');
  hamburger.classList.toggle('open', isOpen);
  hamburger.setAttribute('aria-expanded', isOpen.toString());
});

// Close nav when a link is clicked (mobile)
navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
  });
});

// Close mobile nav automatically when scrolling
window.addEventListener('scroll', () => {
  if (window.innerWidth <= MOBILE_BREAKPOINT && navLinks.classList.contains('open')) {
    navLinks.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
  }
}, { passive: true });


// ——————————————————————————————————
// 3. SCROLL REVEAL using IntersectionObserver
// ——————————————————————————————————
const revealEls = document.querySelectorAll('.reveal');

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      entry.target.classList.toggle('visible', entry.isIntersecting);
    });
  },
  { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
);

revealEls.forEach(el => revealObserver.observe(el));

// ============================================================
// 4. LIGHTBOX — visor con carrusel por trabajo
// ============================================================
(function initLightbox() {

  /* ── Elementos del DOM ── */
  const lightbox      = document.getElementById('lightbox');
  const overlay       = document.getElementById('lightboxOverlay');
  const closeBtn      = document.getElementById('lightboxClose');
  const prevBtn       = document.getElementById('lightboxPrev');
  const nextBtn       = document.getElementById('lightboxNext');
  const img           = document.getElementById('lightboxImg');
  const loader        = document.getElementById('lightboxLoader');
  const dotsWrap      = document.getElementById('lightboxDots');
  const counter       = document.getElementById('lightboxCounter');
  const titleEl       = document.getElementById('lightboxTitle');
  const categoryEl    = document.getElementById('lightboxCategory');

  /* ── Estado ── */
  let images  = [];   // array de URLs del trabajo activo
  let current = 0;    // índice de la imagen activa

  /* ── Abrir lightbox ── */
  function open(item) {
    const raw = item.dataset.lightboxImages || '';
    images  = raw.split(',').map(s => s.trim()).filter(Boolean);
    current = 0;

    titleEl.textContent    = item.dataset.lightboxTitle    || '';
    categoryEl.textContent = item.dataset.lightboxCategory || '';

    buildDots();
    loadImage(current);

    lightbox.removeAttribute('hidden');
    document.body.style.overflow = 'hidden';

    // rAF doble: asegura que el hidden se elimina antes de añadir la clase
    requestAnimationFrame(() => requestAnimationFrame(() => {
      lightbox.classList.add('is-open');
    }));

    closeBtn.focus();
  }

  /* ── Cerrar lightbox ── */
  function close() {
    lightbox.classList.remove('is-open');
    lightbox.addEventListener('transitionend', function handler() {
      lightbox.setAttribute('hidden', '');
      lightbox.removeEventListener('transitionend', handler);
    });
    document.body.style.overflow = '';
  }

  /* ── Cargar imagen con fade ── */
  function loadImage(index) {
    const src = images[index];
    if (!src) return;

    img.classList.add('is-fading');
    loader.classList.add('is-loading');

    const tmp = new Image();
    tmp.onload = () => {
      img.src = src;
      img.alt = titleEl.textContent + ' — imagen ' + (index + 1);
      img.classList.remove('is-fading');
      loader.classList.remove('is-loading');
      updateUI();
    };
    tmp.onerror = () => {
      img.classList.remove('is-fading');
      loader.classList.remove('is-loading');
    };
    tmp.src = src;
  }

  /* ── Construir dots ── */
  function buildDots() {
    dotsWrap.innerHTML = '';
    images.forEach((_, index) => {
      const dot = document.createElement('button');
      dot.className = 'lightbox-dot' + (index === current ? ' active' : '');
      dot.setAttribute('data-index', index);
      dot.setAttribute('aria-label', `Imagen ${index + 1} de ${images.length}`);
      dotsWrap.appendChild(dot);
    });
  }

  /* ── Actualizar UI ── */
  function updateUI() {
    counter.textContent = `${current + 1} / ${images.length}`;
    dotsWrap.querySelectorAll('.lightbox-dot').forEach((dot, index) => {
      dot.classList.toggle('active', index === current);
    });
  }

  /* ── Eventos ── */
  document.addEventListener('click', (e) => {
    const item = e.target.closest('.galeria-item');
    if (item) {
      open(item);
    }
  });

  closeBtn.addEventListener('click', close);
  overlay.addEventListener('click', close);

  prevBtn.addEventListener('click', () => {
    current = (current - 1 + images.length) % images.length;
    loadImage(current);
  });

  nextBtn.addEventListener('click', () => {
    current = (current + 1) % images.length;
    loadImage(current);
  });

  // Keyboard navigation
  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('is-open')) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') {
      current = (current - 1 + images.length) % images.length;
      loadImage(current);
    } else if (e.key === 'ArrowRight') {
      current = (current + 1) % images.length;
      loadImage(current);
    }
  });

  // Dots navigation
  dotsWrap.addEventListener('click', (e) => {
    if (e.target.matches('.lightbox-dot')) {
      const index = parseInt(e.target.dataset.index);
      current = index;
      loadImage(current);
    }
  });

})();
const form = document.getElementById('contactForm');
const formSuccess = document.getElementById('formSuccess');

const fields = {
  nombre: { el: document.getElementById('nombre'), errEl: document.getElementById('nombreError') },
  telefono: { el: document.getElementById('telefono'), errEl: document.getElementById('telefonoError') },
  mensaje: { el: document.getElementById('mensaje'), errEl: document.getElementById('mensajeError') },
};

// Helpers
function showError(field) {
  fields[field].el.classList.add('error');
  fields[field].errEl.classList.add('show');
}

function clearError(field) {
  fields[field].el.classList.remove('error');
  fields[field].errEl.classList.remove('show');
}

// Real-time validation on blur
fields.nombre.el.addEventListener('blur', () => {
  if (fields.nombre.el.value.trim().length >= 2) clearError('nombre');
  else showError('nombre');
});

fields.telefono.el.addEventListener('blur', () => {
  const tel = fields.telefono.el.value.replace(/\s/g, '');
  if (/^[0-9]{9}$/.test(tel)) clearError('telefono');
  else showError('telefono');
});

fields.mensaje.el.addEventListener('blur', () => {
  if (fields.mensaje.el.value.trim().length >= 10) clearError('mensaje');
  else showError('mensaje');
});

// Submit
form.addEventListener('submit', (e) => {
  e.preventDefault();

  let valid = true;

  // Validate nombre
  if (fields.nombre.el.value.trim().length < 2) {
    showError('nombre');
    valid = false;
  } else {
    clearError('nombre');
  }

  // Validate telefono (9 digits, optional spaces)
  const tel = fields.telefono.el.value.replace(/\s/g, '');
  if (!/^[0-9]{9}$/.test(tel)) {
    showError('telefono');
    valid = false;
  } else {
    clearError('telefono');
  }

  // Validate mensaje
  if (fields.mensaje.el.value.trim().length < 10) {
    showError('mensaje');
    valid = false;
  } else {
    clearError('mensaje');
  }

  if (!valid) return;

  // Simulate form submission (replace with real backend/API call)
  const submitBtn = form.querySelector('.btn-submit');
  submitBtn.textContent = 'Enviando...';
  submitBtn.disabled = true;

  setTimeout(() => {
    form.style.display = 'none';
    formSuccess.classList.add('show');
  }, 1200);
});


// ——————————————————————————————————
// 5. SMOOTH ACTIVE NAV LINK HIGHLIGHT on scroll
// ——————————————————————————————————
const sections = document.querySelectorAll('section[id]');
const navAnchors = document.querySelectorAll('.nav-links a[href^="#"]');

const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navAnchors.forEach(a => {
          a.style.color = a.getAttribute('href') === `#${id}`
            ? 'var(--gold)'
            : '';
        });
      }
    });
  },
  { rootMargin: '-50% 0px -50% 0px' }
);

sections.forEach(s => sectionObserver.observe(s));


// Animación de entrada suave al hacer scroll
const observer = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.style.opacity = '1';
      e.target.style.transform = 'translateY(0)';
    } else {
      e.target.style.opacity = '0';
      e.target.style.transform = 'translateY(20px)';
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.hero-grid').forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(20px)';
  el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
  observer.observe(el);
});