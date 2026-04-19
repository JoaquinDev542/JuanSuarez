// ============================================================
// 1. NAVBAR — clase .scrolled al hacer scroll
// ============================================================
const navbar = document.getElementById('navbar');

window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 60);
}, { passive: true });


// ============================================================
// 2. HAMBURGER MENU
// ============================================================
const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('navLinks');

hamburger.addEventListener('click', () => {
  const isOpen = navLinks.classList.toggle('open');
  hamburger.classList.toggle('open', isOpen);
  hamburger.setAttribute('aria-expanded', isOpen.toString());
});

navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
  });
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && navLinks.classList.contains('open')) {
    navLinks.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
  }
});


// ============================================================
// 3. ACTIVE NAV LINK — resalta el enlace de la sección activa
// ============================================================
const sections   = document.querySelectorAll('section[id]');
const navAnchors = document.querySelectorAll('.nav-links a[href^="#"]');

const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navAnchors.forEach(a => {
          a.style.color = a.getAttribute('href') === `#${id}` ? 'var(--gold)' : '';
        });
      }
    });
  },
  { rootMargin: '-50% 0px -50% 0px' }
);

sections.forEach(s => sectionObserver.observe(s));


// ============================================================
// 4. CONTACT FORM — validación en tiempo real y envío
// ============================================================
const form        = document.getElementById('contactForm');
const formSuccess = document.getElementById('formSuccess');

const fields = {
  nombre:   { el: document.getElementById('nombre'),   errEl: document.getElementById('nombreError') },
  telefono: { el: document.getElementById('telefono'), errEl: document.getElementById('telefonoError') },
  mensaje:  { el: document.getElementById('mensaje'),  errEl: document.getElementById('mensajeError') },
};

function showError(field) {
  fields[field].el.classList.add('error');
  fields[field].errEl.classList.add('show');
}
function clearError(field) {
  fields[field].el.classList.remove('error');
  fields[field].errEl.classList.remove('show');
}

fields.nombre.el.addEventListener('blur', () => {
  fields.nombre.el.value.trim().length >= 2 ? clearError('nombre') : showError('nombre');
});
fields.telefono.el.addEventListener('blur', () => {
  /^[0-9]{9}$/.test(fields.telefono.el.value.replace(/\s/g, ''))
    ? clearError('telefono') : showError('telefono');
});
fields.mensaje.el.addEventListener('blur', () => {
  fields.mensaje.el.value.trim().length >= 10 ? clearError('mensaje') : showError('mensaje');
});

form.addEventListener('submit', e => {
  e.preventDefault();
  let valid = true;

  if (fields.nombre.el.value.trim().length < 2)
    { showError('nombre'); valid = false; } else clearError('nombre');
  if (!/^[0-9]{9}$/.test(fields.telefono.el.value.replace(/\s/g, '')))
    { showError('telefono'); valid = false; } else clearError('telefono');
  if (fields.mensaje.el.value.trim().length < 10)
    { showError('mensaje'); valid = false; } else clearError('mensaje');

  if (!valid) return;

  const submitBtn = form.querySelector('.btn-submit');
  submitBtn.textContent = 'Enviando…';
  submitBtn.disabled = true;

  setTimeout(() => {
    form.style.display = 'none';
    formSuccess.classList.add('show');
  }, 1200);
}); 

