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
    const film = front.querySelector('video');
    phone.classList.add('is-open');
    front.disabled = true;
    if (film && matchMedia('(prefers-reduced-motion: reduce)').matches) showEnd(film);
    else film?.play().catch(() => {});
    front.closest('.theme').querySelector('.text-link').focus({ preventScroll: true });
    // Closes again once it is out of sight, so it can be opened again.
    const watch = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) return;
      watch.disconnect(); phone.classList.remove('is-open'); front.disabled = false;
      if (film) { film.pause(); film.currentTime = 0; }
    });
    watch.observe(phone);
  }));
  // The new openings are recordings of the invitations themselves. Each one loads once its card is in view.
  function showEnd(film) {
    const jump = () => { film.currentTime = film.duration; };
    if (film.readyState) jump(); else { film.addEventListener('loadedmetadata', jump, { once: true }); film.load(); }
  }
  const near = new IntersectionObserver(entries => entries.forEach(({ isIntersecting, target }) => {
    if (!isIntersecting) return;
    near.unobserve(target); target.preload = 'auto';
  }), { threshold: 0.5 });
  document.querySelectorAll('.theme-film').forEach(film => near.observe(film));
  // The covers of the other rows load only when their row is chosen, just before they come into view.
  const covers = new IntersectionObserver(entries => entries.forEach(({ isIntersecting, target }) => {
    if (!isIntersecting) return;
    covers.unobserve(target); target.poster = target.dataset.poster;
  }), { rootMargin: '400px 600px' });
  document.querySelectorAll('[data-poster]').forEach(film => covers.observe(film));
  const tabs = [...document.querySelectorAll('.theme-tabs [role=tab]')];
  // One row per event type. The arrows show only when the row is wider than the screen.
  const railButtons = document.querySelector('.rail-buttons');
  const rail = () => document.querySelector('.theme-list:not([hidden])');
  function updateRail() {
    const list = rail(), room = list.scrollWidth - list.clientWidth;
    railButtons.hidden = room < 8;
    railButtons.children[0].disabled = list.scrollLeft < 8;
    railButtons.children[1].disabled = list.scrollLeft > room - 8;
  }
  railButtons.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (button) rail().scrollBy({ left: button.dataset.rail * rail().clientWidth * 0.7, behavior: 'smooth' });
  });
  document.querySelectorAll('.theme-list').forEach(list => list.addEventListener('scroll', updateRail, { passive: true }));
  addEventListener('resize', updateRail);
  function pick(tab) {
    tabs.forEach(other => {
      const on = other === tab;
      other.setAttribute('aria-selected', String(on)); other.tabIndex = on ? 0 : -1;
      document.getElementById(other.getAttribute('aria-controls')).hidden = !on;
    });
    tab.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
    updateRail();
    // Coming back from a sample invitation shows the same kind of event again.
    try { history.replaceState({ ...history.state, tab: tab.id }, ''); } catch {}
  }
  const last = tabs.find(tab => tab.id === history.state?.tab);
  if (last && last !== tabs[0]) pick(last);
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => pick(tab));
    tab.addEventListener('keydown', event => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
      if (!step) return;
      event.preventDefault();
      const next = tabs[(index + step + tabs.length) % tabs.length];
      pick(next); next.focus();
    });
  });
  const menuButton = document.querySelector('.menu-toggle');
  const menu = document.querySelector('#mobile-menu');
  function updateMenuLabel() { menuButton.setAttribute('aria-expanded', String(!menu.hidden)); menuButton.setAttribute('aria-label', window.LumaLandingI18n.menuLabel(!menu.hidden)); }
  menuButton.addEventListener('click', () => { menu.hidden = !menu.hidden; updateMenuLabel(); });
  menu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => { menu.hidden = true; updateMenuLabel(); }));
  window.LumaLandingRefresh = () => { updateMenuLabel(); updateRail(); };
  window.LumaLandingRefresh();
})();
