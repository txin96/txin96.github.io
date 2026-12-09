// Loaded with `defer`, so the DOM is ready when this runs.

// Mobile menu: toggle open/closed, and close after a link is chosen.
const menuToggle = document.querySelector('.menu-toggle');
const mobileNav = document.querySelector('.mobile-nav');
if (menuToggle && mobileNav) {
  const setMenuOpen = open => {
    menuToggle.setAttribute('aria-expanded', String(open));
    mobileNav.hidden = !open;
  };
  menuToggle.addEventListener('click', () => {
    setMenuOpen(menuToggle.getAttribute('aria-expanded') !== 'true');
  });
  mobileNav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => setMenuOpen(false));
  });
}

// Back-to-top links scroll smoothly instead of jumping.
document.querySelectorAll('.back-top').forEach(link => {
  link.addEventListener('click', event => {
    event.preventDefault();
    window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  });
});

// Close the language popover when the user clicks elsewhere or presses Escape.
const languageMenu = document.querySelector('details.language-switch');
if (languageMenu) {
  document.addEventListener('pointerdown', event => {
    if (languageMenu.open && !languageMenu.contains(event.target)) languageMenu.open = false;
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && languageMenu.open) {
      languageMenu.open = false;
      languageMenu.querySelector('summary')?.focus();
    }
  });
}
