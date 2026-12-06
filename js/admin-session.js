// Keeps the admin panel session alive (B6). The backend JWT lasts ADMIN_TOKEN_MINUTES (30).
// While the owner is active the token is renewed quietly via POST /api/admin/refresh;
// after inactivity a banner warns before expiry and offers "Oturumu uzat".
(function (root) {
  const KEY = 'lumaAdminJwt';
  const RENEW_BEFORE = 5 * 60;   // seconds left when an active session is renewed
  const WARN_BEFORE = 2 * 60;    // seconds left when an idle owner is warned
  const ACTIVE_WINDOW = 10 * 60; // seconds of recent activity that count as "active"

  function tokenExpiry(token) {
    try {
      const part = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      const exp = JSON.parse(atob(part.padEnd(part.length + (4 - part.length % 4) % 4, '='))).exp;
      return typeof exp === 'number' ? exp : null;
    } catch (_) { return null; }
  }

  // Pure decision: 'none' | 'renew' | 'warn' | 'expired'
  function decide(secondsLeft, secondsSinceActivity) {
    if (secondsLeft == null) return 'none';
    if (secondsLeft <= 0) return 'expired';
    if (secondsLeft <= RENEW_BEFORE && secondsSinceActivity <= ACTIVE_WINDOW) return 'renew';
    if (secondsLeft <= WARN_BEFORE) return 'warn';
    return 'none';
  }

  const api = { tokenExpiry, decide };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }

  let lastActivity = Date.now();
  let busy = false;
  let banner = null;
  ['pointerdown', 'keydown', 'input', 'scroll'].forEach((ev) =>
    root.addEventListener(ev, () => { lastActivity = Date.now(); }, { passive: true, capture: true }));

  function hideBanner() { if (banner) { banner.remove(); banner = null; } }
  function showBanner(text, withButton) {
    if (!banner) {
      banner = document.createElement('div');
      banner.className = 'admin-session-banner';
      banner.setAttribute('role', 'alert');
      banner.style.cssText = 'position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:10000;' +
        'background:#1f2937;color:#fff;padding:12px 16px;border-radius:12px;box-shadow:0 8px 24px rgba(0,0,0,.25);' +
        'display:flex;gap:12px;align-items:center;font:14px/1.4 system-ui,sans-serif;max-width:calc(100% - 32px)';
      document.body.appendChild(banner);
    }
    banner.textContent = '';
    const span = document.createElement('span');
    span.textContent = text;
    banner.appendChild(span);
    if (withButton) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = 'Oturumu uzat';
      btn.style.cssText = 'min-height:44px;padding:0 16px;border:0;border-radius:8px;background:#fff;color:#1f2937;font-weight:600;cursor:pointer';
      btn.addEventListener('click', () => { lastActivity = Date.now(); refresh(); });
      banner.appendChild(btn);
    }
  }

  async function refresh() {
    const token = sessionStorage.getItem(KEY);
    if (!token || busy) return;
    busy = true;
    try {
      const res = await fetch(`${root.LumaConfig.apiBase}/api/admin/refresh`, {
        method: 'POST', headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        if (data && data.access_token && sessionStorage.getItem(KEY) === token) {
          sessionStorage.setItem(KEY, data.access_token);
        }
        hideBanner();
      }
    } catch (_) { /* network: try again on the next tick */ } finally { busy = false; }
  }

  function tick() {
    const token = sessionStorage.getItem(KEY);
    if (!token) { hideBanner(); return; }
    const exp = tokenExpiry(token);
    const now = Date.now() / 1000;
    const action = decide(exp == null ? null : exp - now, (Date.now() - lastActivity) / 1000);
    if (action === 'renew') refresh();
    else if (action === 'warn') showBanner(`Oturumunuz ${Math.max(1, Math.ceil((exp - now) / 60))} dakika içinde sona erecek.`, true);
    else if (action === 'expired') showBanner('Oturumunuz sona erdi. Devam etmek için tekrar giriş yapın.', false);
    else hideBanner();
  }

  root.LumaAdminSession = api;
  root.setInterval(tick, 20000);
  root.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
})(typeof window !== 'undefined' ? window : globalThis);
