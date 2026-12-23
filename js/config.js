function resolveApiBase() {
  if (typeof window.__LUMA_API_BASE__ === 'string') return window.__LUMA_API_BASE__;
  // Frontend on port 5500 — point at the API on the same machine
  if (location.port === '5500') {
    return `${location.protocol}//${location.hostname}:8000`;
  }
  return '';
}

function appLocation() {
  try {
    return window.parent && window.parent !== window
      ? window.parent.location
      : window.location;
  } catch (_) {
    return window.location;
  }
}

window.LumaConfig = {
  apiBase: resolveApiBase(),
  // The photo an invitation shows until its owner picks one. The couple suits weddings and the like.
  defaultCover: '/assets/images/wedding-hero.webp',
  defaultCovers: {
    corporate: '/assets/images/covers/corporate.webp',
    birthday: '/assets/images/covers/birthday.webp',
    baby_shower: '/assets/images/covers/baby.webp',
    new_year: '/assets/images/covers/newyear.webp',
    halloween: '/assets/images/covers/halloween.webp',
    party: '/assets/images/covers/party.webp',
    concert: '/assets/images/covers/concert.webp',
    travel: '/assets/images/covers/travel.webp',
    greeting: '/assets/images/covers/greeting.webp',
  },
  // What each of those pictures shows.
  coverAlts: {
    corporate: 'Dolu bir salona bakan kürsü mikrofonu',
    birthday: 'Balonların önünde puanlı mumlu doğum günü pastası',
    baby: 'Bulutların arasında balonla yükselen oyuncak ayı',
    newyear: 'Çam dallarının altında gece yarısını gösteren saat',
    halloween: 'Ay ışığında yanan balkabakları',
    party: 'Işık saçan aynalı küre',
    concert: 'Işıkları yanan konser sahnesi ve seyirciler',
    travel: 'Açık denizde ilerleyen gemi',
    greeting: 'Güllerden bir buket',
  },
  coverFor(eventType) {
    return this.defaultCovers[eventType] || this.defaultCover;
  },
  isDefaultCover(src) {
    return /\/assets\/images\/(?:wedding-hero|covers\/[a-z]+)\.webp/.test(src || '');
  },
  coverAlt(src) {
    if (!this.isDefaultCover(src)) return '';
    const name = src.match(/\/covers\/([a-z]+)\.webp/)?.[1];
    if (Object.hasOwn(this.coverAlts, name || '')) return this.coverAlts[name];
    return 'Akdeniz bahçesinde yürüyen gelin ve damat';
  },

  /** @type {() => string} */
  getEventToken: () => '',

  adminAuthHeaders() {
    const token = sessionStorage.getItem('lumaAdminJwt');
    return token ? { Authorization: `Bearer ${token}` } : {};
  },

  eventApiUrl(token) {
    return `${this.apiBase}/api/events/${encodeURIComponent(token)}`;
  },

  photosUrl(token) {
    return `${this.eventApiUrl(token)}/photos`;
  },

  adminPhotosUrl(token) {
    return `${this.apiBase}/api/admin/events/${encodeURIComponent(token)}/photos`;
  },

  photoThumbnailUrl(photoId, token) {
    const q = token ? `?access=${encodeURIComponent(token)}` : '';
    return `${this.apiBase}/api/photos/${encodeURIComponent(photoId)}/thumbnail${q}`;
  },

  photoOriginalUrl(photoId, token) {
    const q = token ? `?access=${encodeURIComponent(token)}` : '';
    return `${this.apiBase}/api/photos/${encodeURIComponent(photoId)}${q}`;
  },

  publicEventToken() {
    const route = appLocation();
    const uploadMatch = route.pathname.match(/^\/e\/([^/]+)\/upload\/?$/);
    if (uploadMatch) return decodeURIComponent(uploadMatch[1]);
    const match = route.pathname.match(/^\/e\/([^/]+)\/?$/);
    return match ? decodeURIComponent(match[1]) : null;
  },

  shouldOpenUploadModal() {
    const route = appLocation();
    return /\/upload\/?$/.test(route.pathname)
      || new URLSearchParams(route.search).get('upload') === '1';
  },

  inviteUrl(token) {
    return `${location.origin}/e/${encodeURIComponent(token)}`;
  },

  uploadUrl(token) {
    const resolved = token || this.getEventToken();
    // Personal-link events: the venue QR link carries the upload key (upload only, event days).
    const meta = (window._lumaEvents || []).find(event => event.private_token === resolved);
    const key = meta && meta.invite_mode === 'personal' && meta.upload_key ? `#k=${encodeURIComponent(meta.upload_key)}` : '';
    return `${location.origin}/e/${encodeURIComponent(resolved)}/upload${key}`;
  },

  slugFromName(name) {
    return name
      .toLocaleLowerCase('tr-TR')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 64) || 'etkinlik';
  }
};

window.Luma = {
  escapeHtml(value) {
    return String(value).replace(/[&<>'"]/g, char => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
    }[char]));
  },

  trDate(date, options) {
    return new Intl.DateTimeFormat('tr-TR', options).format(date);
  },

  toast(msg) {
    const t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 3500);
  }
};

// Include the HttpOnly event-access cookie only for our API origin.
{
  const nativeFetch=window.fetch.bind(window);
  window.fetch=(input,options={})=>{
    const url=new URL(typeof input==='string'?input:input.url,location.href);
    const api=new URL(LumaConfig.apiBase||location.origin,location.href);
    return nativeFetch(input,url.origin===api.origin?{...options,credentials:'include'}:options);
  };
}
