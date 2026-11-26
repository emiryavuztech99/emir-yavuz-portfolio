const menuButton = document.querySelector('.menu-toggle');
const mobileNav = document.querySelector('.mobile-nav');

if (menuButton && mobileNav) {
  const menuLabel = isOpen => document.documentElement.lang === 'en'
    ? (isOpen ? 'Close menu' : 'Open menu')
    : (isOpen ? 'Menüyü kapat' : 'Menüyü aç');
  const closeMenu = () => {
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', menuLabel(false));
    mobileNav.classList.remove('is-open');
    document.body.classList.remove('menu-open');
  };
  menuButton.addEventListener('click', () => {
    const open = menuButton.getAttribute('aria-expanded') !== 'true';
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', menuLabel(open));
    mobileNav.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
  });
  mobileNav.addEventListener('click', event => {
    if (event.target.closest('a')) closeMenu();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeMenu();
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth >= 1100) closeMenu();
  });
}

document.querySelectorAll('.compare').forEach(compare => {
  const slider = compare.querySelector('input[type="range"]');
  const surface = compare.querySelector('.compare-images');
  if (!slider) return;
  const update = () => compare.style.setProperty('--split', `${slider.value}%`);
  slider.addEventListener('input', update);
  if (surface) {
    let dragging = false;
    const moveTo = event => {
      const bounds = surface.getBoundingClientRect();
      slider.value = String(Math.round(Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width)) * 100));
      update();
    };
    surface.addEventListener('pointerdown', event => {
      dragging = true;
      surface.setPointerCapture(event.pointerId);
      moveTo(event);
    });
    surface.addEventListener('pointermove', event => { if (dragging) moveTo(event); });
    surface.addEventListener('pointerup', () => { dragging = false; });
    surface.addEventListener('pointercancel', () => { dragging = false; });
  }
  update();
});

const galleryItems = [...document.querySelectorAll('[data-lightbox-src]')];
const lightbox = document.querySelector('.lightbox');
if (galleryItems.length && lightbox) {
  const image = lightbox.querySelector('.lightbox-image');
  const caption = lightbox.querySelector('.lightbox-caption');
  let current = 0;
  let opener = null;
  const render = () => {
    const item = galleryItems[current];
    image.src = item.dataset.lightboxSrc;
    image.alt = item.dataset.lightboxAlt;
    caption.textContent = item.dataset.lightboxCaption;
  };
  const step = direction => {
    current = (current + direction + galleryItems.length) % galleryItems.length;
    render();
  };
  galleryItems.forEach((item, index) => item.addEventListener('click', () => {
    opener = item;
    current = index;
    render();
    lightbox.showModal();
    document.body.classList.add('lightbox-open');
    lightbox.querySelector('.lightbox-close').focus();
  }));
  lightbox.querySelector('.lightbox-close').addEventListener('click', () => lightbox.close());
  lightbox.querySelector('.lightbox-prev').addEventListener('click', () => step(-1));
  lightbox.querySelector('.lightbox-next').addEventListener('click', () => step(1));
  lightbox.addEventListener('click', event => { if (event.target === lightbox) lightbox.close(); });
  lightbox.addEventListener('close', () => {
    document.body.classList.remove('lightbox-open');
    opener?.focus();
  });
  lightbox.addEventListener('keydown', event => {
    if (event.repeat) return;
    if (event.key === 'ArrowLeft') { event.preventDefault(); step(-1); }
    if (event.key === 'ArrowRight') { event.preventDefault(); step(1); }
  });
  let touchStart = null;
  image.addEventListener('pointerdown', event => { touchStart = event.clientX; });
  image.addEventListener('pointerup', event => {
    if (touchStart !== null && Math.abs(event.clientX - touchStart) > 50) step(event.clientX < touchStart ? 1 : -1);
    touchStart = null;
  });
}

const contactForm = document.querySelector('.contact-form');
if (contactForm) {
  const lang = document.documentElement.lang;
  const fields = [...contactForm.querySelectorAll('input, textarea')];
  const status = contactForm.querySelector('.form-status');
  const validate = field => {
    const value = field.value.trim();
    const error = document.getElementById(`${field.id}-error`);
    let message = '';
    if (!value) message = lang === 'tr' ? 'Bu alanı doldurun.' : 'Please fill in this field.';
    else if (field.type === 'email' && !field.validity.valid) message = lang === 'tr' ? 'Geçerli bir e-posta adresi yazın.' : 'Enter a valid email address.';
    field.setAttribute('aria-invalid', String(Boolean(message)));
    error.textContent = message;
    return !message;
  };
  fields.forEach(field => field.addEventListener('blur', () => validate(field)));
  contactForm.addEventListener('submit', event => {
    event.preventDefault();
    const invalid = fields.filter(field => !validate(field));
    if (invalid.length) {
      status.textContent = lang === 'tr' ? 'Formdaki işaretli alanları düzeltin.' : 'Correct the marked fields in the form.';
      invalid[0].focus();
      return;
    }
    status.textContent = lang === 'tr'
      ? 'Form doğrulandı. Bu demo mesaj göndermez veya saklamaz.'
      : 'Form validated. This demo does not send or store a message.';
  });
}
