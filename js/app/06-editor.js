// Invitation editor: form to invitation content, cover, memory image, music, preview and save.
LumaInvitationColors.init();
LumaLooks.init();
LumaWording.init();
LumaVisualLayers.init();
LumaGatePortrait.init();
LumaPresentation.init();
LumaEditorPreview.init();
LumaInvitationProgress.init();
LumaEditorSteps.init();
LumaInvitationProgress.render();
function invitationContentFromForm() {
  return {
    presentation: LumaPresentation.readEditor(),
    visual_layers: LumaVisualLayers.readEditor(),
    palette: LumaInvitationColors.readEditor(),
    ...Object.fromEntries(
      ['address', 'transport_notes', 'contact_info', 'schedule'].map(key => [
        key,
        document.getElementById('content_' + key).value.trim(),
      ]),
    ),
    ...LumaEnvelope.readEditor(),
    opening_style: document.getElementById('openingStyle').value,
    names: document.getElementById('contentCoupleNames').value.trim(),
    tagline: document.getElementById('contentTagline').value.trim(),
    storyTitle: document.getElementById('contentStoryTitle').value.trim(),
    storyText: document.getElementById('contentStoryText').value.trim(),
    signatureText: document.getElementById('contentSignature').value.trim(),
    memoryTitle: document.getElementById('contentMemoryTitle').value.trim(),
    memoryText: document.getElementById('contentMemoryText').value.trim(),
    language: document.getElementById('contentLanguage').value,
    designTheme: document.getElementById('contentTheme').value,
    venue: document.getElementById('contentVenue').value.trim(),
    location: document.getElementById('contentLocation').value.trim(),
    guestNote: document.getElementById('contentGuestNote').value.trim(),
  };
}
function applyInvitationContent(data) {
  LumaVisualLayers.apply(data.visual_layers || [], pendingCover);
  const meta = currentEventMeta();
  const names = (data.names || (isGuestDraft() ? 'Davetiyenizin adı' : meta.name) || '').trim();
  const tagline = (data.tagline || '').trim();
  const storyTitle = (data.storyTitle || '').trim();
  const storyText = (data.storyText || '').trim();
  const venue = (data.venue || '').trim();
  const location = (data.location || '').trim();
  const guestNote = (data.guestNote || '').trim();
  const signatureText = (data.signatureText || '').trim();
  const memoryTitle = (data.memoryTitle || '').trim(),
    memoryText = (data.memoryText || '').trim(),
    memorySection = document.getElementById('memories');
  memorySection.querySelector('h2').textContent = memoryTitle;
  memorySection.querySelector('div>p:nth-of-type(2)').textContent = memoryText;
  memorySection.querySelector('h2').classList.toggle('hidden', !memoryTitle);
  memorySection.querySelector('div>p:nth-of-type(2)').classList.toggle('hidden', !memoryText);
  for (const key of ['address', 'transport_notes', 'contact_info', 'schedule']) {
    const target = document.getElementById('detail_' + key);
    target.textContent = data[key] || '';
    target.closest('article').classList.toggle('hidden', !target.textContent);
  }
  const heroPlace = [venue, location].filter(Boolean).join(' · ');
  document.getElementById('inviteNames').textContent = names;
  document.getElementById('inviteTagline').textContent = tagline;
  document.getElementById('inviteTagline').classList.toggle('hidden', !tagline);
  document.getElementById('inviteHeroPlace').textContent = heroPlace.toLocaleUpperCase('tr-TR');
  document.getElementById('inviteHeroPlace').classList.toggle('hidden', !heroPlace);
  document.getElementById('inviteStoryTitle').textContent = storyTitle;
  document.getElementById('inviteStoryText').textContent = storyText;
  document
    .getElementById('story')
    .classList.toggle(
      'hidden',
      !storyTitle &&
        !storyText &&
        !signatureText &&
        !data.visual_layers?.some(layer => layer.position === 'sticker-story'),
    );
  const signature = document.querySelector('.signature');
  signature.textContent = signatureText;
  signature.classList.toggle('hidden', !signatureText);
  invitation.dataset.theme = data.designTheme || 'romantic';
  LumaInvitationColors.apply(invitation, data.palette || {}, data.designTheme || 'romantic');
  document.documentElement.lang = data.language || 'tr';
  applyInvitationLanguage(data.language || 'tr');
  const venueArticle = document.getElementById('detailVenueArticle');
  const venueParagraph = venueArticle?.querySelector('p');
  if (venueParagraph) {
    venueParagraph.replaceChildren();
    if (venue) venueParagraph.appendChild(document.createTextNode(venue));
    if (venue && location) venueParagraph.appendChild(document.createElement('br'));
    if (location) venueParagraph.appendChild(document.createTextNode(location));
  }
  venueArticle?.classList.toggle('hidden', !venue && !location);
  const guestNoteArticle = document.getElementById('detailGuestNoteArticle');
  const guestNoteParagraph = guestNoteArticle?.querySelector('p');
  if (guestNoteParagraph) guestNoteParagraph.textContent = guestNote;
  guestNoteArticle?.classList.toggle('hidden', !guestNote);
  const footerName = document.getElementById('footerEventName');
  const footerDate = document.getElementById('footerDate');
  if (footerName) {
    footerName.textContent = names || '';
    footerName.classList.toggle('hidden', !names);
  }
  // The guest sees the couple's monogram in the corner, not the product name.
  const monogram = inviteMonogram(data.names || (isGuestDraft() ? '' : meta.name) || '');
  document
    .querySelectorAll('#invitation .invite-brand')
    .forEach(el => (el.textContent = monogram || 'Liora'));
  if (footerDate && !hasEventDate()) footerDate.textContent = '';
  else if (footerDate && !footerDate.textContent && eventDate && !Number.isNaN(eventDate.getTime()))
    footerDate.textContent = new Intl.DateTimeFormat(
      invitationLanguage === 'en' ? 'en-GB' : 'tr-TR',
      {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      },
    ).format(eventDate);
  document
    .getElementById('detailDate')
    ?.closest('article')
    ?.classList.toggle('hidden', !hasEventDate());
  LumaPresentation.apply(data.presentation || {});
  LumaScenes.apply(data);
  LumaLookStickers.apply(data.presentation);
}
// A new invitation opens with the sealed envelope; one the owner has already saved keeps its own choice.
function defaultOpeningStyle(inv) {
  return inv && (inv.name || inv.presentation?.editor_saved === true)
    ? inv.opening_style || 'classic'
    : 'envelope';
}
function setOpeningStyle(inv) {
  const select = document.getElementById('openingStyle');
  LumaLooks.setOpening(defaultOpeningStyle(inv));
  select.dataset.loaded = select.value;
}
function loadInvitationContentEditor() {
  const meta = currentEventMeta(),
    inv = LumaEventData.cache.invitation;
  if (!inv && !meta.id) {
    setOpeningStyle(null);
    LumaPresentation.fillEditor({});
    LumaPresentation.apply({});
    LumaVisualLayers.fillEditor([]);
    LumaVisualLayers.apply([], pendingCover);
    LumaInvitationProgress.markSaved();
    return;
  }
  const data = {
    names: inv?.name || meta.name || '',
    tagline: inv?.tagline || '',
    storyTitle: inv?.story_title || '',
    storyText: inv?.story_text || '',
    venue: inv?.venue || meta.venue || '',
    location: inv?.city || meta.city || '',
    guestNote: inv?.guest_note || '',
    signatureText: inv?.signature_text || '',
    memoryTitle: inv?.memory_title || 'Gözünden bizim hikâyemiz.',
    memoryText: inv?.memory_text || '',
    language: inv?.language || 'tr',
    designTheme: inv?.design_theme || 'romantic',
    presentation: inv?.presentation || {},
    visual_layers: inv?.visual_layers || [],
    palette: inv?.palette || {},
  };
  setOpeningStyle(inv);
  LumaEnvelope.fillEditor(inv || {});
  LumaVisualLayers.fillEditor(data.visual_layers);
  LumaPresentation.fillEditor(data.presentation);
  LumaInvitationColors.fillEditor(data.palette, data.designTheme);
  for (const key of ['address', 'transport_notes', 'contact_info', 'schedule']) {
    data[key] = inv?.[key] || '';
    document.getElementById('content_' + key).value = data[key];
  }
  document.getElementById('contentCoupleNames').value = data.names;
  document.getElementById('contentTagline').value = data.tagline;
  document.getElementById('contentStoryTitle').value = data.storyTitle;
  document.getElementById('contentStoryText').value = data.storyText;
  document.getElementById('contentVenue').value = data.venue;
  document.getElementById('contentLocation').value = data.location;
  document.getElementById('contentGuestNote').value = data.guestNote;
  document.getElementById('contentSignature').value = data.signatureText;
  document.getElementById('contentMemoryTitle').value = data.memoryTitle;
  document.getElementById('contentMemoryText').value = data.memoryText;
  document.getElementById('contentLanguage').value = data.language;
  document.getElementById('contentTheme').value = data.designTheme;
  applyInvitationContent(data);
  if (inv?.event_date) {
    dateInput.value = LumaDates.toLocalInput(inv.event_date);
    eventDate = LumaDates.parse(inv.event_date);
    updateDateContent(eventDate);
  } else if (meta.date) {
    dateInput.value = LumaDates.toLocalInput(meta.date);
    eventDate = LumaDates.parse(meta.date);
    updateDateContent(eventDate);
  }
  if (inv?.cover_url) {
    pendingCover = inv.cover_url;
    coverPreview.src = pendingCover;
    if (
      !data.visual_layers.some(layer =>
        ['hero-background', 'invitation-background'].includes(layer.position),
      )
    )
      document.getElementById('inviteCoverImage').src = pendingCover;
    document.querySelector('.event-thumb').style.backgroundImage = `url("${pendingCover}")`;
  }
  const memorySrc = inv?.memory_cover_url || currentDefaultCover();
  memoryCoverPreview.src = memorySrc;
  document.getElementById('publicMemoryFallback').src = memorySrc;
  LumaInvitationProgress.markSaved();
}
let invitationLanguage = 'tr';
function applyInvitationLanguage(language) {
  const english = language === 'en';
  const changed = invitationLanguage !== (english ? 'en' : 'tr');
  invitationLanguage = english ? 'en' : 'tr';
  const labels = {
    rsvp: english ? 'RSVP' : 'Katılım Bildir',
    upload: english ? 'Upload Photos' : 'Fotoğraf Yükle',
    message: english ? 'Leave a Message' : 'Mesaj Bırak',
    memories: english ? 'CREATE MEMORIES' : 'ANI BİRİKTİR',
    countdown: english ? 'COUNTDOWN TO OUR DAY' : 'BÜYÜK GÜNE KALAN',
    scroll: english ? 'SCROLL TO EXPLORE' : 'KEŞFETMEK İÇİN KAYDIR',
  };
  document.querySelectorAll('.rsvp-nav,.hero-rsvp').forEach(el => {
    if (el.classList.contains('hero-rsvp')) el.firstChild.textContent = labels.rsvp + ' ';
    else el.textContent = labels.rsvp;
  });
  const upload = document.querySelector('[data-upload-action]');
  if (upload) upload.lastChild.textContent = labels.upload;
  const message = document.querySelector('#memories [data-modal="message"]');
  if (message) message.lastChild.textContent = labels.message;
  const kicker = document.querySelector('#memories .invite-kicker');
  if (kicker) kicker.textContent = labels.memories;
  const countdown = document.querySelector('.invite-countdown>p');
  if (countdown) countdown.textContent = labels.countdown;
  const scroll = document.querySelector('.scroll-note');
  if (scroll) scroll.lastChild.textContent = labels.scroll;
  // The rest of the invitation's own texts (forms, notices, errors) follow the same language.
  window.LumaAppI18n?.setInvitationLanguage?.(invitationLanguage);
  if (changed && hasEventDate()) updateDateContent(eventDate);
}
function updateDateContent(date) {
  if (Number.isNaN(date.getTime())) return;
  const dayMonthYear = trDate(date, { day: 'numeric', month: 'long', year: 'numeric' }),
    weekday = trDate(date, { weekday: 'long' }),
    time = trDate(date, { hour: '2-digit', minute: '2-digit' }),
    capitalWeekday = weekday.charAt(0).toUpperCase() + weekday.slice(1);
  document.getElementById('selectedDatePreview').textContent =
    `${dayMonthYear}, ${capitalWeekday} · ${time}`;
  document.getElementById('dashboardDate').textContent = `${dayMonthYear} · ${capitalWeekday}`;
  document.getElementById('heroDate').textContent = [
    date.getDate(),
    date.getMonth() + 1,
    date.getFullYear(),
  ]
    .map((x, i) => (i < 2 ? String(x).padStart(2, '0') : x))
    .join(' · ');
  // The invitation shows the date in its own language; the panel stays Turkish.
  const english = invitationLanguage === 'en';
  const inviteDate = options =>
    english ? new Intl.DateTimeFormat('en-GB', options).format(date) : trDate(date, options);
  const inviteDay = inviteDate({ day: 'numeric', month: 'long', year: 'numeric' }),
    inviteWeekday = inviteDate({ weekday: 'long' });
  document.getElementById('detailDate').textContent = english
    ? `${inviteWeekday}, ${inviteDay}`
    : `${inviteDay}, ${inviteWeekday.charAt(0).toUpperCase() + inviteWeekday.slice(1)}`;
  document.getElementById('detailTime').textContent = english ? `At ${time}` : `Saat ${time}`;
  document.getElementById('footerDate').textContent = inviteDay;
  tick();
}
function setCover(src) {
  pendingCover = src;
  coverPreview.src = src;
}
function readCover(file) {
  if (!file) return;
  if (!file.type.startsWith('image/')) {
    toast('Lütfen bir görsel dosyası seçin.');
    return;
  }
  if (file.size > 3 * 1024 * 1024) {
    toast('Görsel en fazla 3 MB olabilir.');
    return;
  }
  const reader = new FileReader();
  reader.onload = () => setCover(reader.result);
  reader.readAsDataURL(file);
}
dateInput.addEventListener('input', () => updateDateContent(new Date(dateInput.value)));
coverInput.addEventListener('change', () => readCover(coverInput.files[0]));
['dragenter', 'dragover'].forEach(type =>
  dropzone.addEventListener(type, e => {
    e.preventDefault();
    dropzone.classList.add('dragging');
  }),
);
['dragleave', 'drop'].forEach(type =>
  dropzone.addEventListener(type, e => {
    e.preventDefault();
    dropzone.classList.remove('dragging');
  }),
);
dropzone.addEventListener('drop', e => readCover(e.dataTransfer.files[0]));
document.getElementById('resetCoverBtn').onclick = () => setCover(currentDefaultCover());
const memoryCoverInput = document.getElementById('memoryCoverInput'),
  memoryCoverPreview = document.getElementById('memoryCoverPreview');
let pendingMemoryCover,
  removePendingMemoryCover = false;
memoryCoverInput.onchange = () => {
  const file = memoryCoverInput.files[0];
  if (!file) return;
  if (!file.type.startsWith('image/') || file.size > 3 * 1024 * 1024) {
    toast('Anı görseli JPG, PNG veya WebP ve en fazla 3 MB olmalı.');
    return;
  }
  pendingMemoryCover = file;
  removePendingMemoryCover = false;
  memoryCoverPreview.src = URL.createObjectURL(file);
  showMemoryCoverInInvitation(memoryCoverPreview.src);
};
// The chosen memory image shows in the invitation and the phone preview right away (saved with "Kaydet").
function showMemoryCoverInInvitation(src) {
  const fallback = document.getElementById('publicMemoryFallback');
  if (fallback) fallback.src = src;
  window.LumaEditorPreview?.schedule?.();
}
// Preset previews belong to the editor; guests opening an invitation never download them.
if (!LumaConfig.publicEventToken())
  document.querySelectorAll('.memory-preset-grid img[data-src]').forEach(img => {
    img.src = img.dataset.src;
    img.removeAttribute('data-src');
  });
document.querySelectorAll('[data-memory-preset]').forEach(
  button =>
    (button.onclick = async () => {
      try {
        const response = await fetch(button.dataset.memoryPreset);
        if (!response.ok) throw new Error();
        const blob = await response.blob();
        pendingMemoryCover = new File([blob], button.dataset.memoryPreset.split('/').pop(), {
          type: blob.type || 'image/png',
        });
        removePendingMemoryCover = false;
        memoryCoverPreview.src = button.dataset.memoryPreset;
        showMemoryCoverInInvitation(button.dataset.memoryPreset);
        document
          .querySelectorAll('[data-memory-preset]')
          .forEach(item => item.classList.toggle('selected', item === button));
        toast('Hazır görsel seçildi. Kaydettiğinizde davetiyeye uygulanacak.');
      } catch {
        toast('Hazır görsel yüklenemedi.');
      }
    }),
);
document.getElementById('resetMemoryCoverBtn').onclick = () => {
  pendingMemoryCover = undefined;
  removePendingMemoryCover = true;
  memoryCoverInput.value = '';
  memoryCoverPreview.src = currentDefaultCover();
  showMemoryCoverInInvitation(currentDefaultCover());
};
// A photo the owner has not picked follows the event type: a couple has no place on a birthday.
function syncDefaultCovers() {
  if (LumaConfig.isDefaultCover(pendingCover)) {
    setCover(currentDefaultCover());
    LumaVisualLayers.apply(LumaVisualLayers.readEditor(), pendingCover);
  }
  if (LumaConfig.isDefaultCover(memoryCoverPreview.src)) {
    memoryCoverPreview.src = currentDefaultCover();
    showMemoryCoverInInvitation(currentDefaultCover());
  }
}
document.getElementById('eventTypeSelect').addEventListener('change', () => {
  syncDefaultCovers();
  window.LumaEditorPreview?.schedule?.();
});
const musicInput = document.getElementById('musicFileInput'),
  musicFileName = document.getElementById('musicFileName'),
  musicAdminPreview = document.getElementById('musicAdminPreview'),
  musicPreviewAudio = document.getElementById('musicPreviewAudio');
let pendingMusicFile,
  removePendingMusic = false,
  pendingMusicPreviewUrl = '';
function clearMusicPreviewUrl() {
  if (pendingMusicPreviewUrl) {
    URL.revokeObjectURL(pendingMusicPreviewUrl);
    pendingMusicPreviewUrl = '';
  }
}
function showMusicPreview(file, fileName) {
  clearMusicPreviewUrl();
  pendingMusicPreviewUrl = URL.createObjectURL(file);
  musicFileName.textContent = fileName;
  musicPreviewAudio.src = pendingMusicPreviewUrl;
  invitationAudio.src = pendingMusicPreviewUrl;
  musicAdminPreview.classList.remove('hidden');
  musicButton.classList.remove('hidden');
}
function showMusicFromUrl(url, fileName) {
  clearMusicPreviewUrl();
  musicFileName.textContent = fileName || 'Davetiye müziği';
  musicPreviewAudio.src = url;
  invitationAudio.src = url;
  musicAdminPreview.classList.remove('hidden');
  musicButton.classList.remove('hidden');
}
function hideMusicPreview() {
  clearMusicPreviewUrl();
  musicFileName.textContent = 'Müzik dosyası seç';
  musicPreviewAudio.removeAttribute('src');
  musicPreviewAudio.load();
  invitationAudio.removeAttribute('src');
  invitationAudio.load();
  musicAdminPreview.classList.add('hidden');
  musicButton.classList.add('hidden');
}
async function loadSavedMusic() {
  const inv = LumaEventData.cache.invitation;
  if (inv?.music_url) showMusicFromUrl(inv.music_url, inv.music_filename || 'Davetiye müziği');
  else hideMusicPreview();
}
musicInput.onchange = () => {
  const file = musicInput.files[0];
  if (!file) return;
  if (file.size > 15 * 1024 * 1024) {
    toast('Müzik dosyası en fazla 15 MB olabilir.');
    musicInput.value = '';
    return;
  }
  pendingMusicFile = file;
  removePendingMusic = false;
  showMusicPreview(file, file.name);
};
document.getElementById('removeMusicBtn').onclick = () => {
  pendingMusicFile = undefined;
  removePendingMusic = true;
  musicInput.value = '';
  hideMusicPreview();
  toast('Müzik kaldırılmak üzere işaretlendi.');
};
function editorStateSignature() {
  const { visual_layers, ...content } = invitationContentFromForm();
  const layers = LumaVisualLayers.items.map(({ file, src, ...item }) => ({
    ...item,
    src: file ? `file:${file.name}:${file.size}:${file.lastModified}` : src,
  }));
  const fileKey = file =>
    file ? `${file.name || ''}:${file.size || 0}:${file.lastModified || 0}` : '';
  return JSON.stringify({
    content,
    layers,
    date: dateInput.value,
    cover: pendingCover,
    memoryCover: fileKey(pendingMemoryCover),
    music: fileKey(pendingMusicFile),
    removePendingMemoryCover,
    removePendingMusic,
    confirmations: LumaPresentation.confirmations,
  });
}
async function previewEditorInvitation() {
  const signature = editorStateSignature();
  document.getElementById('inviteCoverImage').src = pendingCover;
  if (dateInput.value) updateDateContent(new Date(dateInput.value));
  applyInvitationContent(invitationContentFromForm());
  if (!isGuestDraft()) await refreshPublicMemories();
  activeEditorPreviewSignature = signature;
  openInvitation();
}
document.getElementById('editorPreviewBtn').onclick = previewEditorInvitation;
document.getElementById('inviteEditorForm').onsubmit = async e => {
  e.preventDefault();
  if (reviewedEditorSignature !== editorStateSignature()) {
    toast(
      'Önce davetiyenin son hâlini incele. Önizlemeyi kapattıktan sonra kaydetmeye devam edebilirsin.',
    );
    await previewEditorInvitation();
    return;
  }
  if (isGuestDraft()) {
    beginGuestAuth('register');
    return;
  }
  const form = e.currentTarget,
    button = form.querySelector('button[type="submit"]');
  if (button?.disabled) return;
  const contentData = invitationContentFromForm(),
    date = new Date(dateInput.value);
  if (Number.isNaN(date.getTime())) {
    toast('Lütfen geçerli bir etkinlik tarihi seçin.');
    return;
  }
  const cover = pendingCover,
    musicFile = pendingMusicFile,
    removeMusic = removePendingMusic;
  const originalLabel = button?.textContent;
  if (button) {
    button.disabled = true;
    button.textContent = 'Kaydediliyor...';
  }
  try {
    if (!sessionStorage.getItem('lumaAdminJwt'))
      throw new Error('Oturumunuz sona ermiş. Lütfen tekrar giriş yapın.');
    let token = guestDraftPending ? '' : await ensureEventToken();
    if (!token) {
      if (eventSyncError) throw new Error(eventSyncError);
      if (eventList().length && !guestDraftPending)
        throw new Error('Etkinlik bilgileri eksik. Sayfayı yenileyip tekrar deneyin.');
      if (!contentData.names) throw new Error('Lütfen etkinlik veya ev sahibi adını girin.');
      const created = await LumaEventData.createEvent({
        name: contentData.names,
        event_date: date.toISOString(),
        venue: contentData.venue,
        city: contentData.location,
      });
      window._lumaEvents = [...eventList(), created];
      sessionStorage.setItem('lumaActiveEventSlug', created.id);
      token = created.private_token;
      setupEventSwitcher();
    }
    contentData.visual_layers = await LumaVisualLayers.persist(token);
    const savePayload = {
      ...contentData,
      event_date: date.toISOString(),
      city: contentData.location,
    };
    if (!savePayload.names) savePayload.names = currentEventMeta().name || '';
    await LumaEventData.saveInvitation(token, savePayload);
    if (LumaConfig.isDefaultCover(cover)) await LumaEventData.removeCover(token);
    else if (typeof cover === 'string' && (cover.startsWith('data:') || cover.startsWith('blob:')))
      await LumaEventData.uploadCover(token, cover);
    if (removeMusic) await LumaEventData.removeMusic(token);
    else if (musicFile) await LumaEventData.uploadMusic(token, musicFile);
    if (removePendingMemoryCover) await LumaEventData.removeMemoryCover(token);
    else if (pendingMemoryCover) await LumaEventData.uploadMemoryCover(token, pendingMemoryCover);
    await loadSavedMusic();
    eventDate = date;
    updateDateContent(date);
    applyInvitationContent(contentData);
    pendingMusicFile = undefined;
    removePendingMusic = false;
    pendingMemoryCover = undefined;
    removePendingMemoryCover = false;
    guestDraftPending = false;
    guestDraftSnapshot = null;
    document.getElementById('publicMemoryFallback').src =
      LumaEventData.cache.invitation?.memory_cover_url || currentDefaultCover();
    LumaInvitationProgress.markSaved();
    updateStorageCard();
    updateDashboard();
    toast('Davetiye içeriği ve görünümü kaydedildi.');
  } catch (err) {
    toast(err?.message || 'Davetiye ayarları kaydedilemedi.');
  } finally {
    if (button) {
      button.disabled = false;
      button.textContent = originalLabel;
    }
  }
};

// The landing page's sample invitations (/app.html?ornek=kapi): a filled-in draft that opens the way a guest
// sees it, in the look the visitor picked.
// Nothing is saved. Closing it leads back to the home page; "Bu tasarımla başla" keeps the sample in the editor.
const SAMPLE_INVITATION = {
  names: 'Elif & Deniz',
  tagline: 'Birlikte, en sevdiklerimizle',
  storyTitle: 'Bir yaz akşamı başladı',
  storyText:
    'Bir arkadaş sofrasında tanıştık; o akşamdan beri her güzel anı birlikte biriktiriyoruz. Şimdi en güzelini sizinle paylaşmak istiyoruz.',
  signature: 'Elif & Deniz',
  venue: 'Zeytin Bahçesi',
  location: 'Bodrum, Muğla',
  guestNote: 'Kıyafet: yazlık şıklık. Akşam serin olabilir, ince bir şal iyi gelir.',
  schedule: '19:00 Karşılama\n20:00 Nikâh\n21:00 Akşam yemeği ve dans',
};
// A corporate sample speaks of an event, not of two people.
const SAMPLE_EVENT = {
  names: 'Yarının Şirketleri Zirvesi',
  tagline: 'Sizi aramızda görmekten memnuniyet duyarız',
  storyTitle: 'Bir gün, on iki konuşmacı',
  storyText:
    'Sektörün karar vericilerini aynı salonda buluşturuyoruz. Yapay zekâdan sürdürülebilir üretime, önümüzdeki on yılı belirleyecek konuları birlikte konuşacağız.',
  signature: '',
  venue: 'Haliç Kongre Merkezi',
  location: 'İstanbul',
  guestNote: 'Kayıt 08.30’da başlar. Girişte adınızı söylemeniz yeterli.',
  schedule:
    '08:30 Kayıt ve kahve\n09:30 Açılış konuşması\n11:00 Paneller\n13:00 Öğle yemeği\n17:30 Kokteyl',
};
const SAMPLE_EVENTS = {
  'kart-grafit': {
    names: 'Yılın Ödülleri 2027',
    storyTitle: 'Emeğin sahneye çıktığı gece',
    storyText:
      'Bir yıl boyunca fark yaratan ekipleri ve projeleri aynı sahnede alkışlıyoruz. Bu gecede sizi de aramızda görmek istiyoruz.',
    guestNote: 'Koyu renk takım veya gece kıyafeti.',
    schedule: '19:00 Karşılama\n20:00 Yemek\n21:00 Ödül töreni\n22:30 Müzik',
  },
  'kart-petrol': {
    names: 'Mavi Ekonomi Konferansı',
    storyTitle: 'Denizden gelen fikirler',
    storyText:
      'Araştırmacılar, girişimciler ve belediyeler bir günlüğüne buluşuyor. Temiz enerjiden kıyı turizmine, uygulanmış örnekleri yerinde dinleyeceğiz.',
  },
  'perde-gece': {
    names: 'Yıl Sonu Galası',
    storyTitle: 'Yılı birlikte kapatıyoruz',
    storyText:
      'Bir yılın emeğini, güzel bir sofra ve canlı müzikle kutluyoruz. Yerinizi ayırdık, sizi bekliyoruz.',
    guestNote: 'Koyu renk takım veya gece kıyafeti.',
    schedule: '19:00 Karşılama\n20:00 Yemek\n21:30 Canlı müzik',
  },
};
// Birthday samples: the same party, with a name and a line that suit each theme.
const SAMPLE_BIRTHDAY = {
  tagline: 'Kutlamaya davetlisiniz',
  storyTitle: 'Bir yaş daha büyüyoruz',
  storyText:
    'Oyunlar, müzik ve kocaman bir pasta hazırladık. Güzel dileklerinizi yanınıza alın, gerisini bize bırakın. Sizi aramızda görmek en güzel hediye olacak.',
  signature: '',
  venue: 'Bahçe Evi',
  location: 'Muğla',
  guestNote: 'Rahat kıyafetlerle gelin; bahçede oynayacağız.',
  schedule: '14:00 Karşılama\n14:30 Oyunlar\n16:00 Pasta\n17:00 Hediyeler',
};
const SAMPLE_PARTIES = {
  'pasta-cilek': { names: 'Ela 5 Yaşında' },
  'fisek-renkli': {
    names: 'Deniz’in Doğum Günü',
    storyTitle: 'Gece yarısı yeni bir yaş',
    storyText:
      'Deniz kenarında uzun bir masa, sevdiğimiz şarkılar ve gece yarısı havai fişekler. Bu geceyi sizinle paylaşmak istiyoruz.',
    guestNote: 'Akşam serin olabilir, yanınıza bir hırka alın.',
    schedule: '20:00 Karşılama\n21:00 Yemek\n23:00 Dans\n00:00 Havai fişek',
  },
  'sato-pembe': {
    names: 'Lina 6 Yaşında',
    tagline: 'Şatomuzda bir kutlama var',
    guestNote: 'Taçlar ve pelerinler serbest, hatta bekleniyor.',
  },
  'yaris-kirmizi': {
    names: 'Kerem 7 Yaşında',
    tagline: 'Motorlar çalışıyor, hazır mısınız?',
    storyTitle: 'Yedinci tura giriyoruz',
  },
  'orman-gelincik': {
    names: 'Defne’nin Doğum Günü',
    storyTitle: 'Ağaçların altında bir öğleden sonra',
    storyText:
      'Örtüleri çimlere serdik, limonata hazır. Kuş sesleri ve sevdiklerimizle yeni yaşı doğada karşılıyoruz.',
  },
  'altin-siyah': {
    names: 'Selin 30 Yaşında',
    storyTitle: 'Yeni bir on yıl',
    storyText:
      'Otuz yılı güldüren, ağlatan, yanından hiç ayrılmayan herkesle kutlamak istiyorum. Şık giyinin, gece uzun.',
    guestNote: 'Siyah ve altın tonlarında şık kıyafet.',
    schedule: '20:00 Karşılama\n21:00 Yemek\n22:30 Pasta\n23:00 Dans',
  },
};
// Samples of the other kinds of event: each one is complete, with its own type, words and hour.
const SAMPLE_NIGHT = {
  signature: '',
  venue: 'Liman Sahnesi',
  location: 'İzmir',
};
const SAMPLE_TRIP = {
  type: 'travel',
  signature: '',
  storyTitle: 'Birlikte yola çıkıyoruz',
  location: 'Muğla',
};
const SAMPLE_CARD = {
  type: 'greeting',
  venue: '',
  location: '',
  guestNote: '',
  schedule: '',
};
const SAMPLE_OTHERS = {
  'yilbasi-cam': {
    ...SAMPLE_NIGHT,
    type: 'new_year',
    names: '2027’ye Merhaba',
    tagline: 'Yeni yıla birlikte girelim',
    storyTitle: 'Gece yarısına az kaldı',
    storyText:
      'Bir yılı güzel bir sofrayla uğurluyoruz. Müzik, sıcak içecekler ve gece yarısı için geri sayım hazır; eksik olan bir tek sizsiniz.',
    venue: 'Çatı Katı',
    guestNote: 'Küçük bir hediye getirin, çekilişle dağıtacağız.',
    schedule: '20:00 Karşılama\n21:00 Yemek\n23:00 Çekiliş\n00:00 Geri sayım',
    date: [11, 31],
  },
  'halloween-mor': {
    ...SAMPLE_NIGHT,
    type: 'halloween',
    names: 'Cadılar Gecesi',
    tagline: 'Bu gece ışıklar sönüyor',
    storyTitle: 'Karanlık çökünce buluşuyoruz',
    storyText:
      'Balkabakları oyuldu, mumlar yakıldı. En ürkütücü kostümünüzü giyin; kapıyı çaldığınızda sizi bir şeker ya da bir şaka bekliyor.',
    venue: 'Eski Konak',
    guestNote: 'Kostümsüz gelen balkabağı oyar.',
    schedule: '20:00 Kapılar açılır\n21:00 Hikâyeler\n22:30 Kostüm yarışması',
    date: [9, 31],
  },
  'uzay-kirmizi': {
    ...SAMPLE_NIGHT,
    type: 'birthday',
    names: 'Aras 6 Yaşında',
    tagline: 'Geri sayım başladı',
    storyTitle: 'Yeni bir gezegene gidiyoruz',
    storyText:
      'Roketimiz hazır, mürettebat aranıyor. Oyunlar, yıldız kurabiyeleri ve Ay kadar kocaman bir pasta sizi bekliyor.',
    venue: 'Gökyüzü Bahçesi',
    guestNote: 'Astronot kıyafetleri serbest.',
    schedule: '14:00 Mürettebat toplanır\n14:30 Görevler\n16:00 Pasta',
  },
  'bebek-pembe': {
    ...SAMPLE_NIGHT,
    type: 'baby_shower',
    names: 'Hoş Geldin Mina',
    tagline: 'Minik bir mucize yolda',
    storyTitle: 'Onu birlikte bekliyoruz',
    storyText:
      'Minik ayak sesleri çok yakında evimizi dolduracak. Bu güzel bekleyişi, tatlı bir öğleden sonrada sevdiklerimizle kutlamak istiyoruz.',
    venue: 'Papatya Bahçesi',
    guestNote: 'Mina’ya bir dilek yazmanız için defter hazırladık.',
    schedule: '14:00 Karşılama\n15:00 Oyunlar\n16:00 Tatlı masası',
  },
  'tur-gemi': {
    ...SAMPLE_TRIP,
    names: 'Ege Adaları Turu',
    tagline: 'Üç gün, dört ada, tek gemi',
    storyText:
      'Sabah denize, akşam başka bir limana uyanacağız. Güvertede kahvaltı, koylarda yüzme molası ve gün batımında uzun sofralar var.',
    venue: 'Bodrum Yolcu Limanı',
    guestNote: 'Hafif bir hırka ve kaymayan ayakkabı alın.',
    schedule: '08:30 Limanda buluşma\n10:00 Hareket\n13:00 İlk koy',
  },
  'tur-otobus': {
    ...SAMPLE_TRIP,
    names: 'Karadeniz Yayla Turu',
    tagline: 'Pencere kenarını kapan kapana',
    storyText:
      'Yol boyunca şarkılar, çay molaları ve her virajda başka bir manzara. Beş gün boyunca yaylaları birlikte gezeceğiz.',
    venue: 'Meydan Durağı',
    location: 'Trabzon',
    guestNote: 'Yağmurluk şart, güneş kremi de.',
    schedule: '07:30 Buluşma\n08:00 Hareket\n12:30 Öğle molası',
  },
  'tur-sahil': {
    ...SAMPLE_TRIP,
    names: 'Yaz Kaçamağı',
    tagline: 'Havlunu al, gel',
    storyText:
      'Telefonları çantaya, ayakları kuma. Bir hafta sonu boyunca deniz, güneş ve uzun kahvaltılar dışında planımız yok.',
    venue: 'Kumsal Evi',
    guestNote: 'Şemsiye ve şezlong bizden.',
    schedule: '10:00 Kahvaltı\n12:00 Deniz\n20:00 Kumsalda ateş',
  },
  'tur-tarih': {
    ...SAMPLE_TRIP,
    names: 'Antik Kentler Gezisi',
    tagline: 'İki bin yıl geriye bir gün',
    storyText:
      'Taşların anlattığı hikâyeleri rehberimizle birlikte dinleyeceğiz. Gün batımını sütunların arasında karşılıyoruz.',
    venue: 'Müze Kapısı',
    guestNote: 'Rahat ayakkabı ve şapka alın.',
    schedule: '09:00 Buluşma\n10:00 Antik kent\n19:30 Gün batımı',
  },
  'tur-kis': {
    ...SAMPLE_TRIP,
    names: 'Karda Üç Gün',
    tagline: 'Dağ evi hazır, soba yanıyor',
    storyText:
      'Gündüz pistler, akşam şömine başında sıcak çikolata. Kar yağarken camdan bakmak bile bu tatile yeter.',
    venue: 'Teleferik İstasyonu',
    location: 'Uludağ, Bursa',
    guestNote: 'Eldiven ve kar botu unutulmasın.',
    schedule: '09:00 Buluşma\n10:00 Teleferik\n19:00 Şömine başı',
    date: [0, 22],
  },
  'disko-renkli': {
    ...SAMPLE_NIGHT,
    type: 'party',
    names: 'Disko Gecesi',
    tagline: 'Müziği açıyoruz, siz de gelin',
    storyTitle: 'Bu gece dans var',
    storyText:
      'Işıklar kısık, ses yüksek. Yetmişlerden bugüne sevdiğimiz şarkıları bir listede topladık; pistte yeriniz hazır.',
    guestNote: 'Parlayan bir şey giyin.',
    schedule: '21:00 Kapılar açılır\n22:00 Dans\n00:00 Sürpriz şarkı',
  },
  'konser-mor': {
    ...SAMPLE_NIGHT,
    type: 'concert',
    names: 'Yaz Konseri',
    tagline: 'Sahne ışıkları yanıyor',
    storyTitle: 'Bu şarkılar sizinle güzel',
    storyText:
      'Aylardır üzerinde çalıştığımız şarkıları ilk kez sizin önünüzde çalacağız. Ön sıralar erken gelenlerin.',
    venue: 'Açık Hava Sahnesi',
    guestNote: 'Akşam serin olabilir, yanınıza bir hırka alın.',
    schedule: '19:30 Kapılar açılır\n20:30 Ön grup\n21:30 Konser',
  },
  'tebrik-cicek': {
    ...SAMPLE_CARD,
    names: 'Canım Annem',
    tagline: 'Bu kart sana',
    storyTitle: 'İyi ki varsın',
    storyText:
      'Bazı şeyleri her gün söylemiyorum ama bilmeni isterim: öğrendiğim en güzel şeyleri senden öğrendim. Yüzünden gülümseme hiç eksik olmasın.',
    signature: 'Kızın Zeynep',
  },
  'tebrik-kalp': {
    ...SAMPLE_CARD,
    names: 'Sevgilim',
    tagline: 'Beşinci yılımıza',
    storyTitle: 'Seninle her gün',
    storyText:
      'İlk kahvemizi hatırlıyorum, elimi nereye koyacağımı bilemiyordum. Beş yıl sonra hâlâ en sevdiğim yer yanın.',
    signature: 'Mert',
  },
  'tebrik-kutlama': {
    ...SAMPLE_CARD,
    names: 'Tebrikler Ece',
    tagline: 'Başardın',
    storyTitle: 'Bu günü hak ettin',
    storyText:
      'Uykusuz gecelerin, vazgeçmediğin sabahların karşılığı bugün. Seninle ne kadar gurur duyduğumuzu bilmeni istiyoruz.',
    signature: 'Ailen',
  },
  'tebrik-resmi': {
    ...SAMPLE_CARD,
    names: 'Tebrikler Deniz',
    tagline: 'Yeni görevin kutlu olsun',
    storyTitle: 'Yeni bir başlangıç',
    storyText:
      'Bu göreve emeğinle, sabrınla ve titizliğinle geldin. Yeni işinde başarılarının devamını diliyor, seninle çalışmış olmaktan gurur duyuyoruz.',
    signature: 'Çalışma arkadaşların',
  },
};
function openSampleInvitation() {
  const set = (id, value) => {
    const field = document.getElementById(id);
    if (!field) return;
    field.value = value;
    field.dispatchEvent(new Event('input', { bubbles: true }));
  };
  const look = sampleLook(),
    corporate = LumaLooks.find(look)?.types[0] === 'corporate',
    birthday = SAMPLE_PARTIES[look],
    sample =
      SAMPLE_OTHERS[look] ||
      (birthday
        ? { ...SAMPLE_BIRTHDAY, ...birthday }
        : corporate
          ? { ...SAMPLE_EVENT, ...SAMPLE_EVENTS[look] }
          : SAMPLE_INVITATION),
    type = sample.type || (corporate ? 'corporate' : birthday ? 'birthday' : ''),
    [month, day] = sample.date || [5, 20];
  set('contentCoupleNames', sample.names);
  set('contentTagline', sample.tagline);
  set('contentStoryTitle', sample.storyTitle);
  set('contentStoryText', sample.storyText);
  set('contentSignature', sample.signature);
  set('contentVenue', sample.venue);
  set('contentLocation', sample.location);
  set('contentGuestNote', sample.guestNote);
  set('content_schedule', sample.schedule);
  const date = new Date(
    new Date().getFullYear() + 1,
    month,
    day,
    corporate ? 9 : Number(sample.schedule.slice(0, 2)) || 12,
    corporate ? 30 : Number(sample.schedule.slice(3, 5)) || 0,
  );
  eventDate = date;
  set('eventDateInput', LumaDates.toLocalInput(date));
  if (type) set('eventTypeSelect', type);
  syncDefaultCovers();
  if (!LumaLooks.find(look)?.opening) LumaLooks.setOpening('envelope');
  LumaLooks.apply(look);
  document.body.classList.add('sample-open');
  document.getElementById('sampleBar').hidden = false;
  previewEditorInvitation();
}
// Back to where the visitor chose it: the same page at the same place when they came from there. Links inside the
// invitation can add steps to the history, so those are skipped as well.
const sampleDepth = history.length;
function leaveSampleInvitation() {
  invitationAudio?.pause();
  let fromHome = false;
  try {
    const from = new URL(document.referrer);
    fromHome = from.origin === location.origin && /^\/(index\.html)?$/.test(from.pathname);
  } catch {}
  const home = () => location.replace('/#invitations');
  if (!fromHome || sampleDepth < 2) {
    home();
    return;
  }
  const late = setTimeout(home, 900);
  addEventListener('pagehide', () => clearTimeout(late), { once: true });
  history.go(sampleDepth - history.length - 1);
}
document.getElementById('sampleClose').onclick = leaveSampleInvitation;
document.getElementById('sampleUse').onclick = () => {
  sampleOpen = false;
  // Someone signed in goes to the looks of their own event.
  if (hasAdminSession()) {
    location.href = '/app.html#looks';
    return;
  }
  document.documentElement.classList.remove('sample-loading');
  document.body.classList.remove('sample-open');
  document.getElementById('sampleBar').hidden = true;
  try {
    history.replaceState(null, '', location.pathname);
  } catch {}
  closeInvitation();
  scrollTo({ top: 0, behavior: 'instant' });
};
