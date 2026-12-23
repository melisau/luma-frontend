// Event header and profile page: event switcher, saved contacts and the event list.
// The default photo follows the event type picked in the editor.
const currentDefaultCover = () =>
  LumaConfig.coverFor(document.getElementById('eventTypeSelect')?.value);
let eventDate = new Date(),
  pendingCover = LumaConfig.defaultCover;
const dateInput = document.getElementById('eventDateInput'),
  coverInput = document.getElementById('coverImageInput'),
  coverPreview = document.getElementById('coverPreview'),
  dropzone = document.getElementById('coverDropzone');
function hydrateEventUI() {
  const meta = currentEventMeta();
  applyEventMeta(meta);
  setupEventSwitcher();
  const inv = LumaEventData.cache.invitation;
  const dateSource = inv?.event_date || meta.date;
  if (dateSource) {
    eventDate = LumaDates.parse(dateSource);
    if (dateInput) dateInput.value = LumaDates.toLocalInput(eventDate);
    updateDateContent(eventDate);
  }
  const cover = inv?.cover_url || LumaConfig.coverFor(inv?.presentation?.event_type);
  pendingCover = cover;
  if (coverPreview) coverPreview.src = cover;
  const inviteCover = document.getElementById('inviteCoverImage');
  if (inviteCover) inviteCover.src = cover;
  const thumb = document.querySelector('.event-thumb');
  if (thumb) thumb.style.backgroundImage = `url("${cover}")`;
  loadInvitationContentEditor();
  loadSavedMusic();
  applyUploadVisibility();
  void refreshPublicMemories();
  if (!document.getElementById('qrView').classList.contains('hidden')) LumaQr.render();
}
function applyEventMeta(meta) {
  if (!meta) return;
  document.querySelector('.hero-copy h1').textContent = meta.name;
  document.querySelector('.hero-place').textContent =
    `${meta.venue} · ${meta.city}`.toLocaleUpperCase('tr-TR');
  const venueText = document.querySelector('.detail-grid article:nth-child(2) p');
  venueText.replaceChildren(
    document.createTextNode(meta.venue),
    document.createElement('br'),
    document.createTextNode(meta.city),
  );
  const footer = document.querySelector('.invite-footer p'),
    footerDate = document.createElement('span');
  footerDate.id = 'footerDate';
  footer.replaceChildren(document.createTextNode(meta.name || ''), footerDate);
}
function setupEventSwitcher() {
  const select = document.getElementById('eventSelect'),
    events = eventList();
  if (!select) return;
  if (!events.length) {
    select.innerHTML = '<option value="">Etkinlik yok</option>';
    return;
  }
  select.innerHTML = events
    .map(item => `<option value="${escapeHtml(item.id)}">${escapeHtml(item.name)}</option>`)
    .join('');
  const activeId = currentEventId();
  select.value = events.some(item => item.id === activeId) ? activeId : events[0].id;
  select.disabled = Boolean(LumaConfig.publicEventToken());
  select.onchange = async () => {
    const selected = events.find(item => item.id === select.value);
    if (!selected || selected.id === currentEventId()) return;
    select.disabled = true;
    try {
      await switchActiveEvent(selected.id);
    } finally {
      select.disabled = Boolean(LumaConfig.publicEventToken());
    }
  };
}
function contactList() {
  return window._lumaContacts || [];
}
let _contactsLoadSeq = 0;
function upsertContact(contact) {
  _contactsLoadSeq++;
  window._lumaContacts = [contact, ...contactList().filter(item => item.id !== contact.id)];
  renderContactList();
  renderSavedContactSelect();
}
async function loadContacts() {
  const seq = ++_contactsLoadSeq;
  const contacts = await LumaEventData.loadContacts();
  if (seq !== _contactsLoadSeq) return window._lumaContacts || [];
  window._lumaContacts = contacts;
  renderContactList();
  renderSavedContactSelect();
  return contacts;
}
function saveContacts(contacts) {
  window._lumaContacts = contacts;
  renderSavedContactSelect();
}
function renderSavedContactSelect() {
  const select = document.getElementById('savedContactSelect'),
    contacts = contactList();
  select.innerHTML =
    '<option value="">Kişi seçin (isteğe bağlı)</option>' +
    contacts
      .map(
        contact =>
          `<option value="${contact.id}">${escapeHtml(contact.name)} · ${escapeHtml(contact.email)}</option>`,
      )
      .join('');
}
function renderContactList() {
  const contacts = contactList(),
    container = document.getElementById('contactList');
  if (!container) return;
  container.innerHTML = contacts
    .map(
      contact =>
        `<div class="contact-row"><div><strong>${escapeHtml(contact.name)}</strong><small>${escapeHtml(contact.email)}</small></div><button data-select-events="${contact.id}">Etkinlik seç</button><button class="contact-delete" data-delete-contact="${contact.id}">Sil</button></div>`,
    )
    .join('');
  document.getElementById('contactEmpty')?.classList.toggle('hidden', contacts.length > 0);
  container
    .querySelectorAll('[data-select-events]')
    .forEach(
      button =>
        (button.onclick = () =>
          openContactEventPicker(
            contacts.find(contact => contact.id === button.dataset.selectEvents),
          )),
    );
  container.querySelectorAll('[data-delete-contact]').forEach(
    button =>
      (button.onclick = async () => {
        try {
          await LumaEventData.deleteContact(button.dataset.deleteContact);
          window._lumaContacts = contactList().filter(
            contact => contact.id !== button.dataset.deleteContact,
          );
          renderContactList();
          renderSavedContactSelect();
          toast('Kişi rehberden kaldırıldı.');
        } catch (err) {
          toast(err?.message || 'Kişi silinemedi.');
        }
      }),
  );
}
async function guestMembershipForEvents(email) {
  const events = eventList(),
    membership = {};
  await Promise.all(
    events.map(async event => {
      if (!event.private_token) {
        membership[event.id] = false;
        return;
      }
      try {
        const guests =
          event.id === currentEventId()
            ? readData().guests
            : await LumaEventData.fetchGuests(event.private_token);
        membership[event.id] = guests.some(guest => normalizedEmail(guest.email) === email);
      } catch {
        membership[event.id] = false;
      }
    }),
  );
  return membership;
}
async function openContactEventPicker(contact) {
  const events = eventList(),
    email = normalizedEmail(contact.email),
    membership = await guestMembershipForEvents(email);
  document.querySelector('.modal-card').classList.remove('media-viewer-card');
  delete modal.dataset.viewer;
  content.innerHTML = `<p class="invite-kicker">Kişinin etkinlikleri</p><h2>Etkinlik seç</h2><p><strong>${escapeHtml(contact.name)}</strong> kişisinin katılabileceği etkinlikleri işaretleyin. İşareti kaldırılan etkinliklerden kişi çıkarılır.</p><div class="event-picker-list">${events
    .map(event => {
      const exists = membership[event.id];
      return `<label class="event-picker-option"><input type="checkbox" value="${event.id}" ${exists ? 'checked' : ''}><span><strong>${escapeHtml(event.name)}</strong><small>${exists ? 'Şu anda misafir listesinde' : trDate(eventDateFor(event), { day: 'numeric', month: 'long', year: 'numeric' })}</small></span></label>`;
    })
    .join(
      '',
    )}</div><div class="event-picker-actions"><button id="cancelEventPicker" class="confirm-cancel">Vazgeç</button><button id="confirmEventPicker" class="confirm-delete">Seçimleri Kaydet</button></div>`;
  modal.classList.remove('hidden');
  document.getElementById('cancelEventPicker').onclick = closeModal;
  document.getElementById('confirmEventPicker').onclick = async () => {
    let added = 0,
      removed = 0;
    for (const event of events) {
      const selected = content.querySelector(
          `.event-picker-option input[value="${event.id}"]`,
        ).checked,
        token = event.private_token;
      if (!token) continue;
      const existing = membership[event.id];
      if (selected && !existing) {
        try {
          await LumaEventData.createGuest(token, {
            name: contact.name,
            email,
            status: 'pending',
            people: 1,
            source: 'admin',
          });
          added++;
        } catch {}
      } else if (!selected && existing) {
        try {
          const guests =
            event.id === currentEventId()
              ? readData().guests
              : await LumaEventData.fetchGuests(token);
          const guest = guests.find(g => normalizedEmail(g.email) === email);
          if (guest) {
            await LumaEventData.deleteGuest(token, guest.id);
            removed++;
          }
        } catch {}
      }
    }
    await refreshGuestViews();
    await refreshActivities();
    closeModal();
    toast(
      added || removed
        ? `${added} etkinliğe eklendi, ${removed} etkinlikten çıkarıldı.`
        : 'Etkinlik seçimlerinde değişiklik yapılmadı.',
    );
  };
}
function renderProfileEvents() {
  const events = eventList(),
    eventContainer = document.getElementById('profileEventList');
  eventContainer.innerHTML = events.length
    ? events
        .map(
          event =>
            `<div class="profile-event-row"><button class="profile-event ${event.id === currentEventId() ? 'active' : ''}" data-profile-event="${event.id}"><strong>${escapeHtml(event.name)}</strong><small>${trDate(eventDateFor(event), { day: 'numeric', month: 'long', year: 'numeric' })} · ${escapeHtml(event.venue || 'Mekân belirtilmedi')}</small><small class="profile-event-link">${event.private_token ? `Davet: ${escapeHtml(LumaConfig.inviteUrl(event.private_token))}` : 'Davet bağlantısı senkronize ediliyor...'}</small><small class="profile-event-link">${event.private_token ? `Fotoğraf yükleme: ${escapeHtml(LumaConfig.uploadUrl(event.private_token))}` : ''}</small></button><div class="profile-event-actions"><button class="profile-event-qr" data-open-event-qr="${event.id}" ${event.private_token ? '' : 'disabled'}>QR kodu</button><button class="profile-event-delete" data-delete-event="${event.id}" aria-label="${escapeHtml(event.name)} etkinliğini sil">Sil</button></div></div>`,
        )
        .join('')
    : '<div class="guest-empty">Henüz etkinlik yok.</div>';
  eventContainer.querySelectorAll('[data-profile-event]').forEach(
    button =>
      (button.onclick = async () => {
        await switchActiveEvent(button.dataset.profileEvent);
      }),
  );
  eventContainer.querySelectorAll('[data-open-event-qr]').forEach(
    button =>
      (button.onclick = async () => {
        await switchActiveEvent(button.dataset.openEventQr);
        showView('qr');
      }),
  );
  eventContainer.querySelectorAll('[data-delete-event]').forEach(
    button =>
      (button.onclick = () => {
        const event = events.find(item => item.id === button.dataset.deleteEvent);
        if (!event?.private_token) return;
        LumaGallery.openDeleteConfirmation(
          'Etkinlik silinsin mi?',
          `"${event.name}" ve bağlı tüm misafir, fotoğraf ve anı defteri verileri kalıcı olarak silinecek.`,
          async () => {
            try {
              await LumaEventData.deleteEvent(event.private_token);
              const wasActive = event.id === currentEventId();
              window._lumaEvents = await LumaEventData.listEvents();
              if (!window._lumaEvents.length) sessionStorage.removeItem('lumaActiveEventSlug');
              else if (wasActive)
                sessionStorage.setItem('lumaActiveEventSlug', window._lumaEvents[0].id);
              await syncBackendEvents();
              renderProfile();
              updateDashboard();
              renderGuestTable();
              toast('Etkinlik silindi.');
            } catch (err) {
              toast(err?.message || 'Etkinlik silinemedi.');
              throw err;
            }
          },
        );
      }),
  );
}
function renderProfile() {
  renderProfileEvents();
  renderContactList();
}
document.getElementById('savedContactSelect').onchange = e => {
  const contact = contactList().find(item => item.id === e.currentTarget.value);
  if (!contact) return;
  document.getElementById('guestNameInput').value = contact.name;
  document.getElementById('guestEmailInput').value = contact.email;
};
document.getElementById('contactForm').onsubmit = async e => {
  e.preventDefault();
  const form = e.currentTarget;
  const name = document.getElementById('contactName').value.trim(),
    email = normalizedEmail(document.getElementById('contactEmail').value);
  const button = e.currentTarget.querySelector('button[type="submit"]');
  if (button) {
    button.disabled = true;
    button.textContent = 'Kaydediliyor...';
  }
  try {
    const created = await LumaEventData.createContact({ name, email });
    upsertContact(created);
    form.reset();
    toast('Kişi rehbere kaydedildi.');
  } catch (err) {
    toast(err.message || 'Kişi kaydedilemedi.');
  } finally {
    if (button) {
      button.disabled = false;
      button.textContent = 'Kişiyi Kaydet';
    }
  }
};
function ensureMemoryCopyFields() {
  if (document.getElementById('contentMemoryTitle')) return;
  const grid = document.querySelector('.memory-preset-grid');
  grid.closest('.editor-panel').querySelector('h2').textContent = 'Anı bölümü';
  const fields = document.createElement('div');
  fields.className = 'content-fields';
  fields.innerHTML =
    '<label class="editor-field full"><span>Anı bölümü başlığı</span><input id="contentMemoryTitle" maxlength="255" placeholder="Örn. Gözünden bu güzel gece"></label><label class="editor-field full"><span>Anı bölümü açıklaması</span><textarea id="contentMemoryText" maxlength="2000" placeholder="Fotoğraf paylaşım çağrınızı yazın"></textarea></label>';
  grid.before(fields);
}
ensureMemoryCopyFields();
