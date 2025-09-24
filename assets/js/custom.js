// assets/js/custom.js
(() => {
  "use strict";

  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const html = document.documentElement;

  // -------- Search overlay --------
  const openers   = $$('.js-search-open');
  const overlay   = $('#search-overlay');
  const closeBtn  = overlay ? $('.js-search-close', overlay) : null;
  const searchInp = overlay ? (overlay.querySelector('input[type="search"], input[type="text"]')) : null;

  function openSearch(e) {
    if (e) e.preventDefault();
    if (!overlay) return;
    overlay.removeAttribute('hidden');
    overlay.setAttribute('aria-hidden', 'false');
    overlay.classList.add('is-open');
    html.style.overflow = 'hidden';
    setTimeout(() => searchInp && searchInp.focus(), 0);
  }

  function closeSearch() {
    if (!overlay) return;
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
    overlay.setAttribute('hidden', '');
    if (!$('#primary-menu')?.classList.contains('is-open')) {
      html.style.overflow = '';
    }
  }

  openers.forEach(btn => btn.addEventListener('click', openSearch));
  closeBtn && closeBtn.addEventListener('click', closeSearch);
  overlay  && overlay.addEventListener('click', (e) => { if (e.target === overlay) closeSearch(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay?.classList.contains('is-open')) closeSearch();
  });

  // -------- Mobile nav toggle --------
  const navToggle = $('.js-nav-toggle'); // button
  const nav       = $('#primary-menu');  // <nav id="primary-menu">

  function toggleNav() {
    if (!nav) return;
    const isOpen = nav.classList.toggle('is-open');
    navToggle?.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    html.style.overflow = (isOpen || overlay?.classList.contains('is-open')) ? 'hidden' : '';
  }

  navToggle && navToggle.addEventListener('click', (e) => {
    e.preventDefault();
    toggleNav();
  });

  // Close menu if resizing to desktop
  window.addEventListener('resize', () => {
    if (window.innerWidth > 768 && nav?.classList.contains('is-open')) {
      nav.classList.remove('is-open');
      navToggle?.setAttribute('aria-expanded', 'false');
      html.style.overflow = overlay?.classList.contains('is-open') ? 'hidden' : '';
    }
  });
})();