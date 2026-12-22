// Runs before the page is drawn: the hero doors open once per visit, not on every page view.
try {
  if (sessionStorage.getItem('lioraDoors') || location.hash) document.documentElement.classList.add('doors-seen');
  sessionStorage.setItem('lioraDoors', '1');
} catch (_) {}
