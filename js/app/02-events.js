// Events and data: modal templates, event selection, sign-in API calls, data refresh and dashboard.
const modal = document.getElementById('modal'),
  content = document.getElementById('modalContent');
const modalTemplates = {
  rsvp: `<p class="invite-kicker">Katılım bildir</p><h2>Sizi aramızda görecek miyiz?</h2><p>Yanıtınız hazırlıklarımıza yardımcı olacak. Bilgileriniz yalnızca etkinlik yöneticisiyle paylaşılır.</p><form id="rsvpForm" class="form-grid"><div class="field full"><label for="rsvpName">Ad soyad</label><input id="rsvpName" name="guestName" required maxlength="255" autocomplete="name"></div><fieldset class="field full"><legend>Katılım durumu</legend><div class="choice-row"><label><input type="radio" name="status" value="attending" checked>Katılacağım</label><label><input type="radio" name="status" value="declined">Katılamayacağım</label><label><input type="radio" name="status" value="pending">Henüz emin değilim</label></div></fieldset><div class="field"><label for="rsvpPeople">Kişi sayısı (siz dahil)</label><input id="rsvpPeople" name="people" type="number" min="1" max="20" step="1" value="1" required></div><div class="field"><label for="rsvpEmail">E-posta</label><input id="rsvpEmail" name="email" type="email" required maxlength="255" autocomplete="email"></div>${LumaDietaryConsent.fieldMarkup()}<div class="field full"><label for="rsvpNotes">Ek not (isteğe bağlı)</label><textarea id="rsvpNotes" name="notes" maxlength="2000" placeholder="Bize iletmek istediğiniz bir not..."></textarea></div><div class="field full" role="status" id="rsvpFeedback" aria-live="polite"></div><button class="submit-btn" type="submit">Yanıtımı Gönder</button><p class="form-notice">Yanıtınız ve bilgileriniz bu etkinliğin sahibiyle paylaşılır ve size onay e-postası göndermek için kullanılır. Ayrıntılar: <a href="/aydinlatma" target="_blank" rel="noopener">Aydınlatma Metni</a>.</p></form>`,
  upload: `<p class="invite-kicker">Anı paylaş</p><h2>Fotoğraflarını bizimle paylaş 💌</h2><p>Etkinlikte çektiğin fotoğrafları güvenle yükleyebilirsin. Aynı anda birden fazla fotoğraf seçebilir veya tek tek ekleyebilirsin.</p><form id="uploadForm" class="form-grid"><label class="dropzone field full"><i data-icon="upload"></i><p>Fotoğraf ekle</p><small>Birden fazla seçilebilir · JPG, PNG, WebP, HEIC · Her biri en fazla 15 MB · Büyük görseller optimize edilerek saklanır.</small><input id="fileInput" type="file" multiple accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.jpg,.jpeg,.png,.webp,.heic,.heif" hidden></label><div class="field full"><label for="uploadCaption">Açıklama (isteğe bağlı)</label><textarea id="uploadCaption" placeholder="Bu güzel an hakkında birkaç kelime..."></textarea></div><p class="form-notice">Yüklediğiniz fotoğraflar etkinlik sahibine iletilir; sahip onaylarsa diğer misafirler de görebilir. Fotoğraflar etkinlik sahibinin belirlediği süre sonunda otomatik silinir. Fotoğraftaki kişilerin paylaşıma itirazı olmadığından emin olun. Ayrıntılar: <a href="/aydinlatma" target="_blank" rel="noopener">Aydınlatma Metni</a>.</p><button class="submit-btn">Gönder</button></form>`,
  message: `<p class="invite-kicker">Anı defteri</p><h2>Bize bir not bırak.</h2><p>Yıllar sonra yeniden okumaktan mutluluk duyacağımız birkaç güzel kelime...</p><form id="messageForm" class="form-grid"><div class="field full"><label for="messageName">Ad soyad</label><input id="messageName" required autocomplete="name" placeholder="Adınız ve soyadınız"></div><div class="field full"><label for="messageText">Mesajınız</label><textarea id="messageText" required placeholder="Bir ömür boyu mutluluklar..." style="min-height:130px"></textarea></div><p class="form-notice">Mesajınız ve adınız etkinlik sahibine iletilir; sahip onaylarsa diğer misafirler de görebilir.</p><button class="submit-btn">Mesajı Bırak ♡</button></form>`,
};
modalTemplates.event = `<p class="invite-kicker">Yeni etkinlik</p><h2>Yeni bir etkinlik oluştur.</h2><p>Temel bilgileri girin. Etkinlik oluşturulduğunda aktif olarak seçilecektir.</p><form id="eventForm" class="form-grid"><div class="field full"><label>Etkinlik adı</label><input name="eventName" required placeholder="Örn. Düğünümüz"></div><div class="field"><label>Tarih ve saat</label><input name="eventDate" type="datetime-local" required></div><div class="field"><label>Mekân (isteğe bağlı)</label><input name="eventVenue" placeholder="Örn. Esma Sultan Yalısı"></div><div class="field full"><label>Şehir (isteğe bağlı)</label><input name="eventCity" placeholder="Örn. İstanbul"></div><button class="submit-btn">Etkinliği Oluştur</button></form>`;
const defaultEvent = {
  id: '',
  slug: '',
  private_token: '',
  name: 'Etkinlik yükleniyor...',
  date: null,
  venue: '',
  city: '',
};
function eventList() {
  return window._lumaEvents || [];
}
function isAdminPanelRoute() {
  return !LumaConfig.publicEventToken();
}
function currentEventId() {
  if (sessionStorage.getItem('lumaAdminJwt') && isAdminPanelRoute()) {
    const events = eventList();
    const stored = sessionStorage.getItem('lumaActiveEventSlug');
    if (stored && events.some(item => item.id === stored)) return stored;
    return events[0]?.id || '';
  }
  const publicToken = LumaConfig.publicEventToken();
  if (publicToken) {
    const match = eventList().find(item => item.private_token === publicToken);
    if (match) return match.id;
  }
  const events = eventList();
  const stored = sessionStorage.getItem('lumaActiveEventSlug');
  if (stored && events.some(item => item.id === stored)) return stored;
  return events[0]?.id || '';
}
function currentEventMeta() {
  return eventList().find(item => item.id === currentEventId()) || defaultEvent;
}
function currentEventToken() {
  if (sessionStorage.getItem('lumaAdminJwt') && isAdminPanelRoute())
    return currentEventMeta().private_token || '';
  const publicToken = LumaConfig.publicEventToken();
  if (publicToken) return publicToken;
  return currentEventMeta().private_token || '';
}
async function switchActiveEvent(eventId, { toastMessage = '' } = {}) {
  const events = eventList(),
    selected = events.find(item => item.id === eventId);
  if (!selected) return false;
  sessionStorage.setItem('lumaActiveEventSlug', selected.id);
  await refreshEventData();
  hydrateEventUI();
  updateDashboard();
  renderGuestTable();
  if (!document.getElementById('galleryView').classList.contains('hidden'))
    LumaGallery.renderAdminGallery();
  if (!document.getElementById('qrView').classList.contains('hidden')) LumaQr.render();
  if (!document.getElementById('profileView').classList.contains('hidden')) renderProfile();
  toast(toastMessage || `"${selected.name}" etkinliğine geçildi.`);
  return true;
}
window.switchActiveEvent = switchActiveEvent;
window.currentEventMeta = currentEventMeta;
LumaConfig.getEventToken = currentEventToken;
let _eventsSyncPromise = null;
let eventSyncError = '';
async function syncBackendEvents() {
  if (_eventsSyncPromise) return _eventsSyncPromise;
  _eventsSyncPromise = _syncBackendEventsImpl().finally(() => {
    _eventsSyncPromise = null;
  });
  return _eventsSyncPromise;
}
function clearAdminEventSession() {
  sessionStorage.removeItem('lumaActiveEventSlug');
  window._lumaEvents = [];
}
async function _syncBackendEventsImpl() {
  eventSyncError = '';
  try {
    await LumaEventData.migrateLegacyEventsOnce();
    const mapped = await LumaEventData.listEvents();
    window._lumaEvents = mapped;
    if (!mapped.length) {
      await LumaEventData.load('');
      sessionStorage.removeItem('lumaActiveEventSlug');
      return false;
    }
    const activeSlug = sessionStorage.getItem('lumaActiveEventSlug');
    const matched = activeSlug ? mapped.find(item => item.id === activeSlug) : null;
    const active = matched || mapped[0];
    if (!matched) sessionStorage.setItem('lumaActiveEventSlug', active.id);
    await refreshEventData();
    hydrateEventUI();
    if (!document.getElementById('qrView').classList.contains('hidden')) LumaQr.render();
    return Boolean(active?.private_token);
  } catch (err) {
    eventSyncError =
      err?.message || 'Etkinlikler yüklenemedi. Bağlantınızı kontrol edip tekrar deneyin.';
    window._lumaEvents = [];
    return false;
  }
}
window.syncBackendEvents = syncBackendEvents;
async function loginBackendAdmin(email, password) {
  try {
    const response = await fetch(`${LumaConfig.apiBase}/api/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    if (response.status === 401) return { ok: false, reason: 'invalid' };
    if (response.status === 403) return { ok: false, reason: 'unverified' };
    if (response.status === 429) return { ok: false, reason: 'rate_limit' };
    if (!response.ok) return { ok: false, reason: 'server' };
    const data = await response.json();
    sessionStorage.setItem('lumaAdminJwt', data.access_token);
    sessionStorage.setItem('lumaAdminSession', data.email || email);
    clearAdminEventSession();
    applyAdminProfile({ email: data.email || email, display_name: data.display_name });
    const synced = await syncBackendEvents();
    return { ok: true, synced, profile: data };
  } catch {
    return { ok: false, reason: 'network' };
  }
}
async function registerBackendAdmin(email, password, displayName) {
  try {
    const payload = { email, password, accept_terms: true };
    if (displayName) payload.display_name = displayName;
    const response = await fetch(`${LumaConfig.apiBase}/api/admin/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    // Production: the same answer for new and existing addresses; the account opens after the e-mail link.
    if (response.status === 202) return { ok: false, reason: 'check_email' };
    if (response.status === 409) return { ok: false, reason: 'exists' };
    if (response.status === 429) return { ok: false, reason: 'rate_limit' };
    if (response.status === 422) return { ok: false, reason: 'invalid' };
    if (!response.ok) return { ok: false, reason: 'server' };
    const data = await response.json();
    sessionStorage.setItem('lumaAdminJwt', data.access_token);
    sessionStorage.setItem('lumaAdminSession', data.email || email);
    clearAdminEventSession();
    applyAdminProfile({ email: data.email || email, display_name: data.display_name });
    const synced = await syncBackendEvents();
    return { ok: true, synced, profile: data };
  } catch {
    return { ok: false, reason: 'network' };
  }
}
async function ensureEventToken() {
  if (LumaConfig.publicEventToken()) return LumaConfig.publicEventToken();
  if (!sessionStorage.getItem('lumaAdminJwt')) return currentEventToken();
  const events = eventList();
  const activeId = currentEventId();
  const active = events.find(item => item.id === activeId);
  if (active?.private_token) return active.private_token;
  await syncBackendEvents();
  return currentEventToken();
}
window.ensureEventToken = ensureEventToken;
function scopedKey(base, id = currentEventId()) {
  return `${base}:${id}`;
}
const emptyData = { guests: [], uploads: 0, messages: [], activities: [] };
function readData() {
  const data = LumaEventData.getData();
  data.uploads = readData._uploads || 0;
  return { ...emptyData, ...data };
}
async function refreshActivities() {
  const token = currentEventToken();
  if (!token || !sessionStorage.getItem('lumaAdminJwt')) return;
  await LumaEventData.fetchActivities(token);
  updateDashboard();
}
async function refreshEventData() {
  const token = currentEventToken() || LumaConfig.publicEventToken();
  const admin = Boolean(sessionStorage.getItem('lumaAdminJwt')) && isAdminPanelRoute();
  const loaded = await LumaEventData.load(token, { admin });
  if (loaded && token && admin) {
    try {
      const preview = await fetch(
        `${LumaConfig.apiBase}/api/admin/events/${encodeURIComponent(token)}/access-preview`,
        { method: 'POST', headers: LumaConfig.adminAuthHeaders() },
      );
      if (!preview.ok) throw new Error();
    } catch {
      LumaEventData.loadErrors.push(
        'Misafir önizlemesi için erişim açılamadı. Lütfen tekrar deneyin.',
      );
    }
  }
  const feedback = document.getElementById('dataLoadFeedback');
  if (feedback) {
    feedback.textContent = LumaEventData.lastError || LumaEventData.loadErrors.join(' ');
    feedback.classList.toggle('hidden', !feedback.textContent);
  }
  return loaded;
}
window.refreshEventData = refreshEventData;
async function refreshGuestViews() {
  await refreshEventData();
  await syncPhotoCount();
  updateDashboard();
  renderGuestTable();
}
window.refreshGuestViews = refreshGuestViews;
async function syncPhotoCounts() {
  const token = currentEventToken() || LumaConfig.publicEventToken();
  if (!token) return readData._uploads || 0;
  const isAdmin = Boolean(sessionStorage.getItem('lumaAdminJwt')) && isAdminPanelRoute();
  try {
    if (isAdmin) {
      const all = await LumaGallery.fetchPhotos(token, { admin: true });
      readData._uploads = all.length;
      readData._approvedUploads = all.filter(item => item.status === 'approved').length;
    } else {
      const approved = await LumaGallery.fetchPhotos(token, { admin: false });
      readData._approvedUploads = approved.length;
      readData._uploads = approved.length;
    }
    return readData._uploads;
  } catch {
    return readData._uploads || 0;
  }
}
async function syncPhotoCount() {
  return syncPhotoCounts();
}
async function refreshPublicMemories() {
  await syncPhotoCounts();
  const token = currentEventToken() || LumaConfig.publicEventToken();
  if (token) await LumaGallery.renderPublicCollage(token);
  if (token && !sessionStorage.getItem('lumaAdminJwt')) showSlideshowLink(token);
  applyUploadVisibility();
  updateDashboard();
}
function applyUploadVisibility() {
  const expired = LumaEventData.memoriesExpired(),
    notice = document.getElementById('memoryPolicyNotice');
  const albumPublic = (LumaEventData.cache.event || currentEventMeta()).album_public !== false;
  document
    .querySelectorAll('[data-modal="message"]')
    .forEach(button => button.classList.toggle('hidden', expired));
  if (notice) {
    notice.textContent = expired
      ? 'Bu etkinliğin anı saklama süresi doldu.'
      : !albumPublic
        ? 'Paylaşılan fotoğrafları yalnızca etkinlik sahibi görebilir.'
        : '';
    notice.classList.toggle('hidden', !notice.textContent);
  }
  const enabled = LumaEventData.uploadsEnabled() && currentEventMeta().uploads_enabled !== false;
  document.querySelectorAll('[data-upload-action]').forEach(button => {
    button.classList.toggle('hidden', !enabled);
    button.disabled = !enabled;
  });
  const note = document.getElementById('uploadDisabledNote');
  if (note) note.classList.toggle('hidden', enabled);
}
function updateDashboard() {
  const data = readData(),
    groups = { attending: 0, declined: 0, pending: 0 };
  data.guests.forEach(item => (groups[item.status] += item.people || 1));
  const total = groups.attending + groups.declined + groups.pending,
    percent = value => (total ? Math.round((value / total) * 100) : 0),
    messageCount = data.messages.length;
  const adminPhotoCount = data.uploads,
    publicPhotoCount = readData._approvedUploads ?? adminPhotoCount;
  const adminMemories = adminPhotoCount + messageCount,
    publicMemories = publicPhotoCount + approvedMessageCount(data.messages);
  document.getElementById('totalGuestsStat').textContent = total;
  document.getElementById('attendingStat').textContent = groups.attending;
  document.getElementById('pendingStat').textContent = groups.pending;
  document.getElementById('memoriesStat').textContent = adminMemories;
  document.getElementById('totalGuestsNote').textContent = total
    ? 'Katılım formuna kaydedilen kişi sayısı'
    : 'Henüz davetli kaydı yok';
  document.getElementById('attendingNote').textContent = total
    ? `Kayıtlı kişilerin %${percent(groups.attending)}'i`
    : 'Henüz katılım yanıtı yok';
  document.getElementById('memoriesNote').textContent = adminMemories
    ? `${adminPhotoCount} dosya · ${messageCount} mesaj`
    : 'Henüz anı paylaşılmadı';
  document.getElementById('guestNavCount').textContent = total;
  document.getElementById('galleryNavCount').textContent = adminPhotoCount;
  document.getElementById('guestbookNavCount').textContent = messageCount;
  document.getElementById('publicMemoryCount').textContent = publicMemories;
  document.getElementById('albumSummary').textContent = adminPhotoCount
    ? `${adminPhotoCount} gerçek dosya kaydı`
    : 'Henüz yükleme yok';
  document.getElementById('rsvpTotalLabel').textContent = `Toplam ${total} kayıtlı kişi`;
  document.getElementById('totalPeopleLabel').textContent = `${total} kişi`;
  document.getElementById('companionLabel').textContent = total
    ? 'Katılım formlarındaki kişi sayısı dahil'
    : 'Kayıtlı refakatçi yok';
  document.getElementById('rsvpPercent').textContent = `${percent(groups.attending)}%`;
  [
    ['Attending', 'attending'],
    ['Declined', 'declined'],
    ['Pending', 'pending'],
  ].forEach(([id, key]) => {
    document.getElementById(`legend${id}`).textContent = groups[key];
    document.getElementById(`legend${id}Percent`).textContent = `${percent(groups[key])}%`;
  });
  const donut = document.getElementById('rsvpDonut'),
    a = percent(groups.attending),
    d = percent(groups.declined);
  donut.style.background = `conic-gradient(#628d72 0 ${a}%,#ae6d70 ${a}% ${a + d}%,#d5ae74 ${a + d}% 100%)`;
  donut.setAttribute('aria-label', `Yüzde ${a} katılım`);
  const list = document.getElementById('activityList');
  list.innerHTML = data.activities.length
    ? data.activities
        .map(
          item =>
            `<div class="activity"><span class="activity-icon green"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor">${icons[item.kind] || icons.check}</svg></span><div><p>${escapeHtml(item.text)}</p><small>${trDate(new Date(item.created_at || item.time), { dateStyle: 'short', timeStyle: 'short' })}</small></div></div>`,
        )
        .join('')
    : '<div class="activity-empty">Henüz gerçek bir etkinlik hareketi yok.</div>';
  updateStorageCard();
}
function formatBytes(bytes) {
  if (!bytes) return '0 KB';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'],
    index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1),
    value = bytes / 1024 ** index;
  return `${value.toLocaleString('tr-TR', { maximumFractionDigits: index > 1 ? 2 : 0 })} ${units[index]}`;
}
async function updateStorageCard() {
  const label = document.getElementById('storageUsageLabel'),
    bar = document.getElementById('storageProgress');
  try {
    let usage = 0,
      quota = 0;
    if (navigator.storage?.estimate) {
      const estimate = await navigator.storage.estimate();
      usage = estimate.usage || 0;
      quota = estimate.quota || 0;
    }
    label.textContent = quota
      ? `${formatBytes(usage)} / ${formatBytes(quota)} kullanılıyor`
      : `${formatBytes(usage)} uygulama verisi`;
    bar.style.width = `${quota ? Math.min(100, (usage / quota) * 100) : 0}%`;
  } catch {
    label.textContent = 'Depolama bilgisi alınamadı';
    bar.style.width = '0%';
  }
}
