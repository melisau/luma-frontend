// Shared page shell: icons, guest draft mode, invitation preview, sidebar and view switching.
const icons = {
  grid: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>',
  heart:
    '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8z"/>',
  users:
    '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
  image:
    '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/>',
  book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
  qr: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3zM18 18h3v3h-3zM18 14h3M14 18v3"/>',
  settings:
    '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2.8 2.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.2h-4V21a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1L4.2 17l.1-.1a1.7 1.7 0 0 0 .3-1.9A1.7 1.7 0 0 0 3 14H2.8v-4H3a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9L4.2 7 7 4.2l.1.1a1.7 1.7 0 0 0 1.9.3A1.7 1.7 0 0 0 10 3V2.8h4V3a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1L19.8 7l-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1h.2v4H21a1.7 1.7 0 0 0-1.6 1z"/>',
  eye: '<path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/>',
  bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0"/>',
  chevron: '<polyline points="6 9 12 15 18 9"/>',
  menu: '<path d="M3 12h18M3 6h18M3 18h18"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  check: '<path d="m20 6-11 11-5-5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4z"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
  userplus:
    '<path d="M15 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M8 11a4 4 0 1 0 0-8M19 8v6M22 11h-6"/>',
  pin: '<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="2.5"/>',
  sparkle: '<path d="m12 3 1.5 5.5L19 10l-5.5 1.5L12 17l-1.5-5.5L5 10l5.5-1.5zM19 3v4M21 5h-4"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
};
document.querySelectorAll('[data-icon]').forEach(el => {
  el.outerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${icons[el.dataset.icon] || icons.heart}</svg>`;
});

const { escapeHtml, trDate, toast } = Luma;
const dashboard = document.getElementById('dashboard'),
  invitation = document.getElementById('invitation'),
  sidebar = document.querySelector('.sidebar');
let guestDraftSnapshot = null,
  guestDraftPending = false;
let reviewedEditorSignature = null,
  activeEditorPreviewSignature = null;
// A sample invitation opened from the home page (/app.html?ornek=kapi). Someone who is signed in sees it too, and
// their own event stays out of it.
let sampleOpen = !LumaConfig.publicEventToken() && isSampleRequest();
function hasAdminSession() {
  return !sampleOpen && Boolean(sessionStorage.getItem('lumaAdminJwt'));
}
function isGuestDraft() {
  return !LumaConfig.publicEventToken() && !hasAdminSession();
}
function captureGuestDraft() {
  const form = document.getElementById('inviteEditorForm');
  return {
    fields: [...form.querySelectorAll('input,textarea,select')]
      .filter(field => field.id && field.type !== 'file')
      .map(field => [field.id, field.type === 'checkbox' ? field.checked : field.value]),
    layers: LumaVisualLayers.items.map(item => ({ ...item })),
    palette: LumaInvitationColors.readEditor(),
    confirmations: { ...LumaPresentation.confirmations },
    cover: pendingCover,
    memoryCover: pendingMemoryCover,
    music: pendingMusicFile,
  };
}
function restoreGuestDraft(snapshot) {
  if (!snapshot) return;
  for (const [id, value] of snapshot.fields) {
    const field = document.getElementById(id);
    if (!field) continue;
    if (field.type === 'checkbox') field.checked = value;
    else field.value = value;
  }
  LumaVisualLayers.items = snapshot.layers.map(item => {
    if (!item.file) return item;
    const src = URL.createObjectURL(item.file);
    LumaVisualLayers.urls.push(src);
    return { ...item, src };
  });
  LumaVisualLayers.renderEditor();
  LumaInvitationColors.fillEditor(snapshot.palette, document.getElementById('contentTheme').value);
  LumaPresentation.confirmations = { ...snapshot.confirmations };
  pendingCover = snapshot.cover;
  coverPreview.src = pendingCover;
  pendingMemoryCover = snapshot.memoryCover;
  pendingMusicFile = snapshot.music;
  if (pendingMemoryCover) memoryCoverPreview.src = pendingMemoryCover;
  if (pendingMusicFile) showMusicPreview(pendingMusicFile, pendingMusicFile.name);
  if (dateInput.value) updateDateContent(new Date(dateInput.value));
  LumaInvitationProgress.render();
  LumaEditorPreview.schedule();
}
function showGuestDraft() {
  document.body.classList.add('guest-draft');
  document.getElementById('authScreen').classList.add('hidden');
  dashboard.classList.remove('hidden');
  showView('invite');
  document.querySelector('#inviteEditorForm .editor-actions span').textContent =
    'Davetiyeni önizle, ardından son adıma geç.';
  document.querySelector('#inviteEditorForm button[type="submit"]').textContent =
    'Davetiyeyi kaydet';
  document.querySelector('.invitation-progress-note').textContent =
    'Adımları tamamlayıp davetiyeni önizleyebilirsin.';
  // A fresh draft shows the memory section with the same starting title a saved invitation gets.
  ensureMemoryCopyFields();
  const memoryTitleInput = document.getElementById('contentMemoryTitle');
  if (memoryTitleInput && !memoryTitleInput.value.trim()) {
    memoryTitleInput.value = 'Gözünden bizim hikâyemiz.';
    memoryTitleInput.dispatchEvent(new Event('input', { bubbles: true }));
  }
}
function beginGuestAuth(mode = 'register') {
  guestDraftSnapshot = captureGuestDraft();
  guestDraftPending = true;
  document.body.classList.remove('guest-draft');
  dashboard.classList.add('hidden');
  document.getElementById('authScreen').classList.remove('hidden');
  document.getElementById('backToDraftBtn').classList.remove('hidden');
  setAuthMode(mode);
  document.getElementById('authEmail').focus();
}
document.getElementById('backToDraftBtn').onclick = () => {
  document.getElementById('authPassword').value = '';
  showGuestDraft();
  restoreGuestDraft(guestDraftSnapshot);
};
document.getElementById('guestDraftLoginBtn').onclick = () => beginGuestAuth('login');
document.getElementById('guestDraftRegisterBtn').onclick = () => beginGuestAuth('register');
// The envelope shows the date picked in the editor; a draft without a date shows none rather than today.
function openingDate() {
  const value = document.getElementById('eventDateInput')?.value,
    parsed = value ? new Date(value) : null;
  return parsed && !Number.isNaN(parsed.getTime()) ? parsed : isGuestDraft() ? null : eventDate;
}
function openInvitation() {
  invitation.classList.remove('hidden');
  invitation.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  invitation.scrollTo({ top: 0, behavior: 'instant' });
  if (isGuestDraft()) {
    invitation.querySelectorAll('#memories [data-modal]').forEach(button => {
      if (button.disabled) {
        button.disabled = false;
        button.dataset.guestPreviewDisabled = 'true';
      }
      button.classList.remove('hidden');
      button.title = 'Kayıt olup davetiyeyi kaydettikten sonra kullanılabilir';
    });
    document.getElementById('uploadDisabledNote')?.classList.add('hidden');
  }
  LumaVisualLayers.refresh();
  if (invitation.dataset.scene) LumaScenes.attach(invitation);
  LumaLookStickers.attach(invitation);
  const style = document.getElementById('openingStyle').value;
  if (style === 'envelope') {
    LumaEnvelope.show({
      name: document.getElementById('contentCoupleNames').value || currentEventMeta().name,
      date: openingDate(),
      appearance: LumaEnvelope.readEditor(),
      onOpen: playInvitationMusic,
      guestName: window.LumaGuestAccess?.guest?.name,
    });
  } else if (LumaScenes.has(style)) {
    LumaScenes.show(LumaEnvelope, {
      name: document.getElementById('contentCoupleNames').value || currentEventMeta().name,
      appearance: LumaEnvelope.readEditor(),
      onOpen: playInvitationMusic,
      guestName: window.LumaGuestAccess?.guest?.name,
      lang: document.documentElement.lang,
    });
  } else {
    playInvitationMusic();
  }
}
function closeInvitation() {
  if (sampleOpen) {
    leaveSampleInvitation();
    return;
  }
  if (activeEditorPreviewSignature && !invitation.classList.contains('hidden'))
    reviewedEditorSignature = activeEditorPreviewSignature;
  activeEditorPreviewSignature = null;
  invitation
    .querySelectorAll('#memories [data-modal][data-guest-preview-disabled]')
    .forEach(button => {
      button.disabled = true;
      delete button.dataset.guestPreviewDisabled;
    });
  invitation
    .querySelectorAll('#memories [data-modal][title]')
    .forEach(button => button.removeAttribute('title'));
  LumaVisualLayers.context?.revert();
  LumaVisualLayers.context = null;
  LumaVisualLayers.motionReady = false;
  LumaEnvelope.close();
  invitation.classList.add('hidden');
  invitation.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  if (typeof invitationAudio !== 'undefined') invitationAudio.pause();
}
document.getElementById('previewBtn').onclick = openInvitation;
// Phones: the small preview sits mid-form, so the sticky bar offers the full-screen one with the latest edits.
document.getElementById('editorFullPreview')?.addEventListener('click', () => {
  applyInvitationContent(invitationContentFromForm());
  openInvitation();
});
document.getElementById('closeInvite').onclick = closeInvitation;
document.getElementById('openInvite').onclick = openInvitation;
const menuButton = document.getElementById('menuBtn'),
  sidebarBackdrop = document.getElementById('sidebarBackdrop');
function setSidebarOpen(open, { restoreFocus = false } = {}) {
  sidebar.classList.toggle('open', open);
  sidebarBackdrop.hidden = !open;
  menuButton.setAttribute('aria-expanded', String(open));
  document.body.classList.toggle('sidebar-open', open);
  if (!open && restoreFocus) menuButton.focus();
}
menuButton.onclick = () => setSidebarOpen(!sidebar.classList.contains('open'));
sidebarBackdrop.onclick = () => setSidebarOpen(false, { restoreFocus: true });
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && sidebar.classList.contains('open'))
    setSidebarOpen(false, { restoreFocus: true });
});
window.addEventListener('resize', () => {
  if (window.innerWidth > 1050) setSidebarOpen(false);
});

const labels = {
  invite: ['Davetiye', 'Temanızı, içerikleri ve müziği canlı önizleme ile düzenleyin.'],
  guests: ['Misafirler', 'Katılım cevaplarını ve toplam kişi sayısını tek yerden yönetin.'],
  gallery: ['Galeri', 'Misafirlerinizin yüklediği fotoğraf ve videolar burada toplanır.'],
  guestbook: [
    'Anı Defteri',
    'Sevdiklerinizin bıraktığı yazılı, sesli ve görüntülü mesajları okuyun.',
  ],
  qr: ['QR Kodlar', 'Fotoğraf yükleme QR kodunuzu indirin ve baskıya hazırlayın.'],
  settings: ['Ayarlar', 'Hesap, etkinlik tercihleri ve planınızı yönetin.'],
};
function showView(view) {
  if (
    ['overview', 'invite', 'guests', 'gallery', 'guestbook', 'qr', 'settings', 'profile'].includes(
      view,
    )
  )
    sessionStorage.setItem('lumaAdminView', view);
  document
    .querySelectorAll('.nav-item')
    .forEach(x => x.classList.toggle('active', x.dataset.view === view));
  document.getElementById('overviewView').classList.toggle('hidden', view !== 'overview');
  document.getElementById('inviteEditorView').classList.toggle('hidden', view !== 'invite');
  document.getElementById('guestsView').classList.toggle('hidden', view !== 'guests');
  document.getElementById('galleryView').classList.toggle('hidden', view !== 'gallery');
  document.getElementById('guestbookView').classList.toggle('hidden', view !== 'guestbook');
  document.getElementById('qrView').classList.toggle('hidden', view !== 'qr');
  document.getElementById('settingsView').classList.toggle('hidden', view !== 'settings');
  document.getElementById('profileView').classList.toggle('hidden', view !== 'profile');
  document
    .getElementById('placeholderView')
    .classList.toggle(
      'hidden',
      [
        'overview',
        'invite',
        'guests',
        'gallery',
        'guestbook',
        'qr',
        'settings',
        'profile',
      ].includes(view),
    );
  if (view === 'guests') renderGuestTable();
  if (view === 'gallery') LumaGallery.renderAdminGallery();
  if (view === 'guestbook') {
    renderAdminMessages();
    refreshEventData().then(() => {
      if (!document.getElementById('guestbookView').classList.contains('hidden'))
        renderAdminMessages();
    });
  }
  if (view === 'settings') loadEventSettingsForm();
  if (view === 'profile') {
    renderProfileEvents();
    if (window._lumaContacts) renderContactList();
    loadContacts().catch(() => {});
  }
  if (view === 'qr') LumaQr.render();
  if (
    !['overview', 'invite', 'guests', 'gallery', 'guestbook', 'settings', 'profile'].includes(view)
  ) {
    document.getElementById('emptyTitle').textContent = labels[view][0];
    document.getElementById('emptyText').textContent = labels[view][1];
    document.getElementById('openInvite').style.display = 'none';
  }
  setSidebarOpen(false);
}
document.querySelector('#adminSidebar .brand').addEventListener('click', event => {
  if (!sessionStorage.getItem('lumaAdminJwt') || LumaConfig.publicEventToken()) return;
  event.preventDefault();
  showView('overview');
  document.querySelector('.main').scrollTop = 0;
  window.scrollTo(0, 0);
});
document
  .querySelectorAll('[data-view]')
  .forEach(b => b.addEventListener('click', () => showView(b.dataset.view)));
document.getElementById('backOverview').onclick = () => showView('overview');
