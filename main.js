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


// ——————————————————————————————————
// 3. SCROLL REVEAL using IntersectionObserver
// ——————————————————————————————————
const revealEls = document.querySelectorAll('.reveal');

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target); // fire once
      }
    });
  },
  { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
);

revealEls.forEach(el => revealObserver.observe(el));


// ——————————————————————————————————
// 4. CONTACT FORM VALIDATION
// ——————————————————————————————————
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