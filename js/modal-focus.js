// Keyboard and screen-reader behaviour for #modal (RSVP, photo upload, message, viewers):
// focus moves into the window when it opens, Tab stays inside it, and focus returns to
// the button that opened it. Esc is already handled in js/app/04-account.js. The window itself takes
// focus (not the first field) so phones do not pop up the keyboard on open.
(function (root) {
  const SELECTOR = 'a[href],button:not([disabled]),input:not([disabled]):not([type=hidden]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

  // Pure: where Tab should go. Returns the index to focus, or -1 to let the browser move on.
  function wrapIndex(current, count, backwards) {
    if (!count) return -1;
    if (current < 0) return backwards ? count - 1 : 0;
    if (backwards && current === 0) return count - 1;
    if (!backwards && current === count - 1) return 0;
    return -1;
  }

  const api = { wrapIndex, SELECTOR };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }

  const modal = document.getElementById('modal');
  const card = modal?.querySelector('.modal-card');
  if (!modal || !card) return;
  card.setAttribute('tabindex', '-1');
  let opener = null;
  let wasOpen = !modal.classList.contains('hidden');

  const focusables = () => [...card.querySelectorAll(SELECTOR)].filter((el) => el.offsetParent !== null || el === document.activeElement);

  new MutationObserver(() => {
    const open = !modal.classList.contains('hidden');
    if (open === wasOpen) return;
    wasOpen = open;
    if (open) {
      const active = document.activeElement;
      opener = active && !card.contains(active) && active !== document.body ? active : null;
      requestAnimationFrame(() => { if (!card.contains(document.activeElement)) card.focus({ preventScroll: true }); });
    } else if (opener && document.contains(opener)) {
      opener.focus({ preventScroll: true });
      opener = null;
    }
  }).observe(modal, { attributes: true, attributeFilter: ['class'] });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Tab' || modal.classList.contains('hidden')) return;
    const items = focusables();
    const index = wrapIndex(items.indexOf(document.activeElement), items.length, event.shiftKey);
    if (index >= 0) { event.preventDefault(); items[index].focus(); }
  });

  root.LumaModalFocus = api;
})(typeof window !== 'undefined' ? window : globalThis);
