(() => {
  'use strict';
  // E-mailed account links sent before they pointed at /app.html: pass them on.
  if (/[?&](verify|reset)_token=/.test(location.search)) {
    location.replace('/app.html' + location.search);
    return;
  }
  // The cards open in place; the link under each one leads to the whole invitation.
  document.querySelectorAll('.theme-front').forEach(front => front.addEventListener('click', () => {
    const phone = front.closest('.theme-phone');
    phone.classList.add('is-open');
    front.disabled = true;
    front.closest('.theme').querySelector('.text-link').focus({ preventScroll: true });
    // Closes again once it is out of sight, so it can be opened again.
    const watch = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) return;
      watch.disconnect(); phone.classList.remove('is-open'); front.disabled = false;
    });
    watch.observe(phone);
  }));
  const menuButton = document.querySelector('.menu-toggle');
  const menu = document.querySelector('#mobile-menu');
  function updateMenuLabel() { menuButton.setAttribute('aria-expanded', String(!menu.hidden)); menuButton.setAttribute('aria-label', window.LumaLandingI18n.menuLabel(!menu.hidden)); }
  menuButton.addEventListener('click', () => { menu.hidden = !menu.hidden; updateMenuLabel(); });
  menu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => { menu.hidden = true; updateMenuLabel(); }));
  window.LumaLandingRefresh = () => {
    updateMenuLabel();
  };
  window.LumaLandingRefresh();
})();
