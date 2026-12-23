// Guests: guest list and editor, event settings, team, calendar file, invite links and messages.
let activeGuestFilter = 'all';
const statusLabels = { attending: 'Gelecek', declined: 'Gelmeyecek', pending: 'Cevap bekleniyor' };
const messageStatusLabels = { pending: 'Onay bekliyor', approved: 'Yayında', hidden: 'Gizli' };
function approvedMessageCount(messages) {
  return messages.filter(item => !item.status || item.status === 'approved').length;
}
function normalizedEmail(value) {
  return value.trim().toLocaleLowerCase('tr-TR');
}
function renderGuestTable() {
  const data = readData(),
    query = (document.getElementById('guestSearchInput').value || '')
      .trim()
      .toLocaleLowerCase('tr-TR');
  const personal = currentEventMeta().invite_mode === 'personal';
  const counts = {
    all: data.guests.length,
    attending: 0,
    declined: 0,
    pending: 0,
    external: 0,
    unopened: 0,
  };
  data.guests.forEach(g => {
    counts[g.status]++;
    if (g.source === 'external') counts.external++;
    if (LumaInviteSender.needsReminder(g)) counts.unopened++;
  });
  ['All', 'Attending', 'Declined', 'Pending', 'External', 'Unopened'].forEach(key => {
    const el = document.getElementById(`filter${key}Count`);
    if (el) el.textContent = counts[key.toLowerCase()];
  });
  document
    .querySelector('#guestFilters [data-filter="unopened"]')
    ?.classList.toggle('hidden', !personal);
  document.querySelectorAll('.invite-col').forEach(el => el.classList.toggle('hidden', !personal));
  if (!personal && activeGuestFilter === 'unopened') activeGuestFilter = 'all';
  const visible = data.guests.filter(
    g =>
      (activeGuestFilter === 'all' ||
        g.status === activeGuestFilter ||
        (activeGuestFilter === 'external' && g.source === 'external') ||
        (activeGuestFilter === 'unopened' && LumaInviteSender.needsReminder(g))) &&
      (!query ||
        `${g.name} ${g.email} ${g.phone || ''} ${g.group_name || ''} ${g.table_name || ''}`
          .toLocaleLowerCase('tr-TR')
          .includes(query)),
  );
  const body = document.getElementById('guestTableBody'),
    empty = document.getElementById('guestEmptyState');
  body.innerHTML = visible
    .map(
      g =>
        `<tr><td><div class="guest-identity"><strong>${escapeHtml(g.name)}</strong><small>${escapeHtml(g.email)}</small>${g.phone ? `<small>${escapeHtml(g.phone)}</small>` : ''}${g.dietary_requirements ? `<small>Beslenme: ${escapeHtml(g.dietary_requirements)}</small>` : ''}${g.notes ? `<small>Not: ${escapeHtml(g.notes)}</small>` : ''}</div></td><td>${escapeHtml(g.group_name || '—')}<br><small>${escapeHtml(g.table_name || '—')}</small></td><td><span class="status-badge status-${g.status}">${statusLabels[g.status]}</span></td><td class="invite-col${personal ? '' : ' hidden'}">${LumaInviteSender.badge(g, escapeHtml)}</td><td><span class="source-badge source-${g.source}">${g.source === 'external' ? 'Davet linkinden' : 'Yönetici ekledi'}</span></td><td>${g.people || 1}</td><td><div class="guest-row-actions">${personal ? `<button type="button" class="guest-edit guest-whatsapp" data-whatsapp="${g.id}" title="${g.phone ? 'WhatsApp ile gönder' : 'WhatsApp açılır, kişiyi siz seçersiniz'}">WhatsApp</button>` : ''}<button type="button" class="guest-edit" data-rsvp-link="${g.id}">Kişisel link${currentEventMeta().invite_mode === 'personal' && g.device_count ? ` · ${g.device_count} cihaz` : ''}</button><button type="button" class="guest-edit" data-edit-guest="${g.id}">Düzenle</button><button type="button" class="guest-delete" data-delete-guest="${g.id}" aria-label="Misafiri sil">×</button></div></td></tr>`,
    )
    .join('');
  empty.classList.toggle('hidden', visible.length > 0);
  body
    .querySelectorAll('[data-whatsapp]')
    .forEach(
      button =>
        (button.onclick = () =>
          sendInviteWhatsApp(readData().guests.find(g => g.id === button.dataset.whatsapp))),
    );
  body
    .querySelectorAll('[data-rsvp-link]')
    .forEach(
      button =>
        (button.onclick = () =>
          openRsvpLink(readData().guests.find(g => g.id === button.dataset.rsvpLink))),
    );
  body
    .querySelectorAll('[data-edit-guest]')
    .forEach(
      button =>
        (button.onclick = () =>
          openGuestEditor(readData().guests.find(guest => guest.id === button.dataset.editGuest))),
    );
  body.querySelectorAll('[data-delete-guest]').forEach(
    button =>
      (button.onclick = async () => {
        try {
          await LumaEventData.deleteGuest(currentEventToken(), button.dataset.deleteGuest);
          await refreshGuestViews();
          toast('Misafir listeden kaldırıldı.');
        } catch {
          toast('Misafir silinemedi.');
        }
      }),
  );
}
function openGuestEditor(guest) {
  if (!guest) return;
  document.querySelector('.modal-card').classList.remove('media-viewer-card');
  delete modal.dataset.viewer;
  content.innerHTML = `<p class="invite-kicker">Misafir düzenle</p><h2 id="guestEditTitle">Misafir</h2><p>Katılım durumunu, kişi sayısını veya iletişim bilgilerini güncelleyin.</p><form id="guestEditForm" class="form-grid"><div class="field full"><label for="edit-guestName">Ad soyad</label><input id="edit-guestName" name="guestName" required></div><div class="field full"><label for="edit-guestEmail">E-posta</label><input id="edit-guestEmail" name="guestEmail" type="email" required></div><div class="field"><label for="edit-guestStatus">Durum</label><select id="edit-guestStatus" name="guestStatus"><option value="attending">Gelecek</option><option value="declined">Gelmeyecek</option><option value="pending">Cevap bekleniyor</option></select></div><div class="field"><label for="edit-guestPeople">Kişi sayısı</label><input id="edit-guestPeople" name="guestPeople" type="number" min="1" max="20" required></div><div class="field full"><label for="guestDietary">Beslenme gereksinimleri</label><textarea id="guestDietary" name="dietary_requirements" maxlength="1000" aria-describedby="guestDietaryNote"></textarea><small class="field-hint" id="guestDietaryNote">${LumaDietaryConsent.plannerNote}</small></div><div class="field full"><label for="guestNotes">Ek not</label><textarea id="guestNotes" name="notes" maxlength="2000"></textarea></div><button class="submit-btn" type="submit">Kaydet</button></form>`;
  document.getElementById('guestEditTitle').textContent = guest.name;
  const form = document.getElementById('guestEditForm');
  const dietary = form.elements.dietary_requirements.closest('.field');
  const seating = document.createElement('div');
  seating.className = 'field full';
  seating.innerHTML =
    '<label>Grup / masa</label><div class="form-grid"><input name="group_name" maxlength="255" placeholder="Grup"><input name="table_name" maxlength="255" placeholder="Masa"></div>';
  dietary.before(seating);
  const phoneField = document.createElement('div');
  phoneField.className = 'field full';
  phoneField.innerHTML =
    '<label for="edit-guestPhone">Telefon (WhatsApp için, isteğe bağlı)</label><input id="edit-guestPhone" name="phone" type="tel" inputmode="tel" maxlength="32" placeholder="0532 123 45 67" autocomplete="tel">';
  seating.before(phoneField);
  form.guestName.value = guest.name;
  form.guestEmail.value = guest.email;
  form.guestStatus.value = guest.status;
  form.guestPeople.value = guest.people || 1;
  form.elements.dietary_requirements.value = guest.dietary_requirements || '';
  form.elements.notes.value = guest.notes || '';
  form.elements.group_name.value = guest.group_name || '';
  form.elements.table_name.value = guest.table_name || '';
  form.elements.phone.value = guest.phone || '';
  modal.classList.remove('hidden');
  form.onsubmit = async e => {
    e.preventDefault();
    const form = e.currentTarget;
    const token = currentEventToken();
    if (!token) {
      toast('Etkinlik seçilmedi.');
      return;
    }
    try {
      await LumaEventData.updateGuest(token, guest.id, {
        name: form.guestName.value.trim(),
        email: normalizedEmail(form.guestEmail.value),
        status: form.guestStatus.value,
        people: Number(form.guestPeople.value),
        dietary_requirements: form.elements.dietary_requirements.value.trim(),
        notes: form.elements.notes.value.trim(),
        group_name: form.elements.group_name.value.trim(),
        table_name: form.elements.table_name.value.trim(),
        phone: form.elements.phone.value.trim(),
      });
      await refreshGuestViews();
      modal.classList.add('hidden');
      toast('Misafir bilgileri güncellendi.');
    } catch (err) {
      toast(err?.message || 'Misafir güncellenemedi.');
    }
  };
}
function loadEventSettingsForm() {
  const meta = currentEventMeta();
  const nameEl = document.getElementById('eventSettingsName');
  const activeEl = document.getElementById('eventSettingsActive');
  const uploadsEl = document.getElementById('eventSettingsUploads');
  const slugEl = document.getElementById('eventSettingsSlug');
  if (!nameEl || !meta?.private_token) return;
  nameEl.textContent = meta.name || 'Etkinlik';
  activeEl.checked = meta.is_active !== false;
  uploadsEl.checked = meta.uploads_enabled !== false;
  document.getElementById('eventSettingsAlbumPublic').checked = meta.album_public !== false;
  document.getElementById('eventSettingsRetentionEnabled').checked = Boolean(meta.memory_delete_at);
  document.getElementById('eventSettingsRetentionDate').value = meta.memory_delete_at
    ? LumaDates.toLocalInput(meta.memory_delete_at)
    : '';
  document.getElementById('eventSettingsRetentionConfirm').checked = false;
  document.getElementById('eventSettingsAccessCode').value = '';
  document.getElementById('eventSettingsRemoveCode').checked = false;
  const inviteMode = meta.invite_mode || 'open';
  document.querySelectorAll('input[name="eventInviteMode"]').forEach(input => {
    input.checked = input.value === inviteMode;
  });
  document.getElementById('eventSettingsResetUploadKey').checked = false;
  document.getElementById('eventInviteModeStatus').textContent =
    inviteMode === 'personal'
      ? 'Misafirlerin bağlantılarını Misafirler sayfasında her misafirin "Kişisel link" düğmesinden alın.'
      : 'Herkese açık bağlantı Misafirler sayfasındaki "Davet bağlantısını kopyala" düğmesinde.';
  document.getElementById('eventAccessCodeStatus').textContent = meta.access_code_enabled
    ? 'Erişim kodu etkin. Yeni kod, önceki erişimleri kapatır.'
    : 'Erişim kodu kapalı.';
  ensureAdvancedEventSettings();
  document.getElementById('eventSettingsPublishAt').value = meta.publish_at
    ? LumaDates.toLocalInput(meta.publish_at)
    : '';
  document.getElementById('eventSettingsReminderAt').value = meta.rsvp_reminder_at
    ? LumaDates.toLocalInput(meta.rsvp_reminder_at)
    : '';
  document.getElementById('eventReminderStatus').textContent = meta.rsvp_reminder_sent_at
    ? 'Hatırlatma gönderildi.'
    : 'Yalnızca henüz yanıt vermeyen misafirlere gönderilir.';
  slugEl.value = meta.slug || meta.id || '';
  renderEventTeam();
}
function ensureAdvancedEventSettings() {
  const form = document.getElementById('eventSettingsForm');
  if (document.getElementById('eventSettingsPublishAt')) return;
  const wrap = document.createElement('div');
  wrap.className = 'advanced-event-settings';
  wrap.innerHTML =
    '<label><span>Yayın tarihi (isteğe bağlı)</span><input id="eventSettingsPublishAt" type="datetime-local"></label><p>Boşsa hemen yayınlanır.</p><label><span>RSVP hatırlatma tarihi (isteğe bağlı)</span><input id="eventSettingsReminderAt" type="datetime-local"></label><p id="eventReminderStatus"></p>';
  form.querySelector('button[type="submit"]').before(wrap);
  const card = document.createElement('section');
  card.className = 'settings-card';
  card.id = 'eventTeamCard';
  card.innerHTML =
    '<h2>Etkinlik ekibi</h2><p>Sahip, düzenleyici ve yalnızca görüntüleyen rollerini yönetin.</p><form id="eventTeamForm" class="contact-form"><label><span>Yönetici e-postası</span><input id="eventTeamEmail" type="email" required></label><label><span>ROL</span><select id="eventTeamRole"><option value="editor">Düzenleyici</option><option value="viewer">Görüntüleyen</option></select></label><button class="create-btn" type="submit">Ekibe Ekle</button></form><div id="eventTeamList" class="contact-list"></div>';
  {
    const grid = document.querySelector('#settingsView .settings-grid');
    grid.insertBefore(card, grid.querySelector('.account-export-card'));
  }
  card.querySelector('form').onsubmit = async e => {
    e.preventDefault();
    try {
      await LumaEventData.addMember(currentEventToken(), {
        email: document.getElementById('eventTeamEmail').value.trim(),
        role: document.getElementById('eventTeamRole').value,
      });
      e.currentTarget.reset();
      await renderEventTeam();
      toast('Ekip üyesi eklendi.');
    } catch (err) {
      toast(err.message);
    }
  };
}
async function renderEventTeam() {
  const list = document.getElementById('eventTeamList');
  if (!list) return;
  const meta = currentEventMeta();
  try {
    const members = await LumaEventData.listMembers(currentEventToken());
    list.innerHTML = members
      .map(
        m =>
          `<div class="contact-row"><div><strong>${escapeHtml(m.display_name || m.email)}</strong><small>${escapeHtml(m.email)} · ${m.role === 'owner' ? 'Sahip' : m.role === 'editor' ? 'Düzenleyici' : 'Görüntüleyen'}</small></div>${m.role !== 'owner' && meta.role === 'owner' ? `<button type="button" data-remove-member="${m.id}">Kaldır</button>` : ''}</div>`,
      )
      .join('');
    list.querySelectorAll('[data-remove-member]').forEach(
      b =>
        (b.onclick = async () => {
          await LumaEventData.removeMember(currentEventToken(), b.dataset.removeMember);
          await renderEventTeam();
        }),
    );
    document.getElementById('eventTeamForm').classList.toggle('hidden', meta.role !== 'owner');
  } catch {
    list.textContent = 'Ekip bilgileri yüklenemedi.';
  }
}
function formatIcsDate(date) {
  return date
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}Z$/, 'Z');
}
function escapeIcsText(value) {
  return String(value || '')
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}
function downloadCalendarEvent() {
  const inv = LumaEventData.cache.invitation;
  const meta = currentEventMeta();
  const raw = inv?.event_date || meta.date;
  if (!raw) {
    toast('Etkinlik tarihi ayarlanmamış. Davetiye editöründen tarih ekleyin.');
    return;
  }
  const start = LumaDates.parse(raw);
  if (Number.isNaN(start.getTime())) {
    toast('Geçerli bir etkinlik tarihi bulunamadı.');
    return;
  }
  const end = new Date(start.getTime() + 3 * 3600000);
  const title = inv?.name || meta.name || 'Etkinlik';
  const venue = inv?.venue || meta.venue || '';
  const city = inv?.city || meta.city || '';
  const location = [venue, city].filter(Boolean).join(', ');
  const token = currentEventToken() || LumaConfig.publicEventToken();
  const description = token ? `Davetiye: ${LumaConfig.inviteUrl(token)}` : '';
  const uid = `luma-${meta.slug || meta.id || 'event'}-${start.getTime()}@luma.planner`;
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Liora Planner//TR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${formatIcsDate(new Date())}`,
    `DTSTART:${formatIcsDate(start)}`,
    `DTEND:${formatIcsDate(end)}`,
    `SUMMARY:${escapeIcsText(title)}`,
    location ? `LOCATION:${escapeIcsText(location)}` : null,
    description ? `DESCRIPTION:${escapeIcsText(description)}` : null,
    'END:VEVENT',
    'END:VCALENDAR',
  ]
    .filter(Boolean)
    .join('\r\n');
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${(meta.slug || 'etkinlik').replace(/[^a-z0-9-]+/gi, '-')}.ics`;
  link.click();
  URL.revokeObjectURL(url);
  toast('Takvim dosyası indirildi.');
}
document.getElementById('addGuestForm').onsubmit = async e => {
  e.preventDefault();
  const form = e.currentTarget;
  const name = document.getElementById('guestNameInput').value.trim(),
    email = normalizedEmail(document.getElementById('guestEmailInput').value);
  const token = await ensureEventToken();
  if (!token) {
    toast('Misafir eklemek için önce giriş yapın ve üstten bir etkinlik seçin.');
    return;
  }
  try {
    await LumaEventData.createGuest(token, {
      name,
      email,
      status: 'pending',
      people: 1,
      source: 'admin',
      group_name: document.getElementById('guestGroupInput').value.trim(),
      table_name: document.getElementById('guestTableInput').value.trim(),
      phone: document.getElementById('guestPhoneInput').value.trim(),
    });
    form.reset();
    await refreshGuestViews();
    await refreshActivities();
    toast('Misafir eklendi ve cevap bekleniyor listesine alındı.');
  } catch (err) {
    toast(err.message || 'Misafir eklenemedi.');
  }
};
document.querySelectorAll('#guestFilters [data-filter]').forEach(
  button =>
    (button.onclick = () => {
      activeGuestFilter = button.dataset.filter;
      document
        .querySelectorAll('#guestFilters button')
        .forEach(x => x.classList.toggle('active', x === button));
      renderGuestTable();
    }),
);
document.getElementById('guestSearchInput').addEventListener('input', renderGuestTable);
document.getElementById('storyImageBtn').onclick = async () => {
  if (!currentEventToken()) {
    toast('Önce bir etkinlik seçin.');
    return;
  }
  if (!LumaEventData.cache.invitation) await refreshEventData().catch(() => {});
  const inv = LumaEventData.cache.invitation;
  if (!inv?.name) {
    toast('Önce davetiyenizi kaydedin; görsel kayıtlı davetiyeden hazırlanır.');
    return;
  }
  LumaStoryImage.open(inv);
};
document.getElementById('copyInviteLinkBtn').onclick = async () => {
  if (currentEventMeta().invite_mode === 'personal') {
    toast(
      'Bu davetiye kişiye özel: her misafirin bağlantısını listedeki "Kişisel link" düğmesinden kopyalayın.',
    );
    return;
  }
  const link = LumaConfig.inviteUrl(currentEventToken());
  try {
    await navigator.clipboard.writeText(link);
    toast('Bu etkinliğe özel davet bağlantısı kopyalandı.');
  } catch {
    window.prompt('Etkinliğe özel davet bağlantısını kopyalayın:', link);
  }
};
window.onGalleryPhotoDeleted = async () => {
  LumaGallery.forgetPhotos();
  readData._uploads = Math.max(0, (readData._uploads || 0) - 1);
  readData._approvedUploads = Math.max(0, (readData._approvedUploads || 0) - 1);
  updateDashboard();
  if (!invitation.classList.contains('hidden'))
    await LumaGallery.renderPublicCollage(currentEventToken() || LumaConfig.publicEventToken());
};
window.onGalleryPhotoUpdated = async () => {
  LumaGallery.forgetPhotos();
  await syncPhotoCounts();
  updateDashboard();
  if (!invitation.classList.contains('hidden'))
    await LumaGallery.renderPublicCollage(currentEventToken() || LumaConfig.publicEventToken());
};
function openMessageDetail(id) {
  const item = readData().messages.find(message => message.id === id);
  if (!item) return;
  document.querySelector('.modal-card').classList.remove('media-viewer-card');
  delete modal.dataset.viewer;
  content.innerHTML = `<div class="message-detail"><div class="message-detail-mark">“</div><blockquote>${escapeHtml(item.message)}</blockquote><div class="message-detail-meta"><strong>${escapeHtml(item.name)}</strong><small>${trDate(new Date(item.created_at || item.createdAt), { dateStyle: 'long', timeStyle: 'short' })}</small></div></div>`;
  modal.classList.remove('hidden');
}
function renderAdminMessages() {
  const data = readData(),
    list = document.getElementById('adminMessageList'),
    empty = document.getElementById('adminMessageEmpty');
  list.innerHTML = data.messages
    .slice()
    .reverse()
    .map(item => {
      const status = item.status || 'approved';
      return `<article class="admin-message-card" data-view-message="${item.id}" tabindex="0" role="button" aria-label="${escapeHtml(item.name)} tarafından bırakılan mesajı aç"><blockquote>“${escapeHtml(item.message)}”</blockquote><div class="admin-message-meta"><div><strong>${escapeHtml(item.name)}</strong><small><span class="photo-status-badge status-${escapeHtml(status)}">${messageStatusLabels[status] || status}</span> · ${trDate(new Date(item.created_at || item.createdAt), { dateStyle: 'short', timeStyle: 'short' })}</small></div><div class="message-actions">${status !== 'approved' ? `<button type="button" class="photo-action approve" data-approve-message="${item.id}">Onayla</button>` : ''}${status !== 'hidden' ? `<button type="button" class="photo-action hide" data-hide-message="${item.id}">Gizle</button>` : ''}<button type="button" class="manager-delete" data-delete-message="${item.id}">Sil</button></div></div></article>`;
    })
    .join('');
  empty.classList.toggle('hidden', data.messages.length > 0);
  list.querySelectorAll('[data-view-message]').forEach(card => {
    card.onclick = e => {
      if (e.target.closest('button')) return;
      openMessageDetail(card.dataset.viewMessage);
    };
    card.onkeydown = e => {
      if (e.target === card && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        openMessageDetail(card.dataset.viewMessage);
      }
    };
  });
  list.querySelectorAll('[data-approve-message]').forEach(
    button =>
      (button.onclick = async e => {
        e.stopPropagation();
        try {
          await LumaEventData.updateMessage(currentEventToken(), button.dataset.approveMessage, {
            status: 'approved',
          });
          await refreshEventData();
          await refreshPublicMemories();
          renderAdminMessages();
          toast('Mesaj onaylandı.');
        } catch {
          toast('Mesaj onaylanamadı.');
        }
      }),
  );
  list.querySelectorAll('[data-hide-message]').forEach(
    button =>
      (button.onclick = async e => {
        e.stopPropagation();
        try {
          await LumaEventData.updateMessage(currentEventToken(), button.dataset.hideMessage, {
            status: 'hidden',
          });
          await refreshEventData();
          await refreshPublicMemories();
          renderAdminMessages();
          toast('Mesaj gizlendi.');
        } catch {
          toast('Mesaj gizlenemedi.');
        }
      }),
  );
  list.querySelectorAll('[data-delete-message]').forEach(
    button =>
      (button.onclick = e => {
        e.stopPropagation();
        const item = readData().messages.find(
          message => message.id === button.dataset.deleteMessage,
        );
        LumaGallery.openDeleteConfirmation(
          'Mesaj silinsin mi?',
          `${item?.name || 'Bu misafir'} tarafından bırakılan mesaj kalıcı olarak kaldırılacak.`,
          async () => {
            try {
              await LumaEventData.deleteMessage(currentEventToken(), button.dataset.deleteMessage);
              await refreshPublicMemories();
              renderAdminMessages();
              toast('Mesaj anı defterinden silindi.');
            } catch {
              toast('Mesaj silinemedi.');
            }
          },
        );
      }),
  );
}
function openGuestUploadEntry() {
  if (!LumaConfig.publicEventToken() || !LumaConfig.shouldOpenUploadModal()) return;
  if (!LumaEventData.uploadsEnabled()) {
    toast('Bu etkinlik için fotoğraf yükleme kapalı.');
    document.getElementById('closeInvite')?.classList.add('hidden');
    loadSavedMusic().finally(() => openInvitation());
    return;
  }
  document.getElementById('authScreen')?.classList.add('hidden');
  document.getElementById('dashboard')?.classList.add('hidden');
  document.getElementById('closeInvite')?.classList.add('hidden');
  document.body.classList.add('guest-upload-entry');
  document.body.style.overflow = 'hidden';
  openModal('upload');
}
