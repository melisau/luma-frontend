// Guest invitation: monogram, countdown, page start-up and public invitation errors.
function inviteMonogram(names) {
  const parts = String(names || '')
    .split(/\s*(?:&|\+|,|\s(?:ve|ile|and)\s)\s*/i)
    .map(part => part.trim())
    .filter(Boolean);
  if (!parts.length) return '';
  if (parts.length === 1) {
    const word = parts[0].split(/\s+/)[0];
    return word.length <= 12 ? word : word[0].toLocaleUpperCase('tr-TR');
  }
  return parts
    .slice(0, 2)
    .map(part => part[0].toLocaleUpperCase('tr-TR'))
    .join(' & ');
}
// An event may not have a date yet: then nothing pretends the day has come.
function hasEventDate(meta = currentEventMeta()) {
  return Boolean(
    (typeof dateInput !== 'undefined' && dateInput?.value) ||
    LumaEventData.cache.invitation?.event_date ||
    meta?.date,
  );
}
function greetingFor(hour) {
  return hour >= 5 && hour < 12
    ? 'Günaydın'
    : hour >= 12 && hour < 18
      ? 'İyi günler'
      : hour >= 18 && hour < 22
        ? 'İyi akşamlar'
        : 'İyi geceler';
}
function dashboardSummaryFor(dated, days, now = new Date(), date = null) {
  if (!dated) return 'Başlamak için etkinlik tarihini “Davetiye” bölümünden seçin.';
  if (date && date.toDateString() === now.toDateString())
    return 'Bugün büyük gün! Yanıtlar ve anılar burada toplanıyor.';
  if (days > 0) return `Etkinliğe ${days} gün kaldı. İşte bugünkü özet.`;
  return 'Etkinlik geride kaldı; misafirlerinizin anıları burada toplanmaya devam ediyor.';
}
function renderDashboardHeading(dated, days, date) {
  const now = new Date(),
    today = document.getElementById('dashboardToday');
  if (!today) return;
  today.textContent = trDate(now, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    weekday: 'long',
  }).toLocaleUpperCase('tr-TR');
  document.getElementById('dashboardGreeting').textContent = greetingFor(now.getHours());
  document.getElementById('dashboardSummary').textContent = dashboardSummaryFor(
    dated,
    days,
    now,
    date,
  );
}
function eventDateFor(meta) {
  return LumaDates.parse(meta.date || LumaEventData.cache.invitation?.event_date || Date.now());
}
function tick() {
  const meta = currentEventMeta(),
    dated = hasEventDate(meta),
    date = Number.isNaN(eventDate.getTime()) ? eventDateFor(meta) : eventDate,
    countdown = countdownValues(date);
  renderDashboardHeading(dated, countdown.diff ? countdown.days : 0, dated ? date : null);
  if (!dated) {
    document.getElementById('daysRemaining').textContent = 'Tarih henüz seçilmedi';
    document.getElementById('dashboardDateTime').textContent =
      `${meta.name || 'Etkinlik'} · Tarihi “Davetiye” bölümünden seçebilirsiniz`;
    document.getElementById('sidebarDaysRemaining').textContent = 'Etkinlik tarihini seçin.';
    document.getElementById('dashboardDate').textContent = 'Tarih seçilmedi';
    document
      .querySelectorAll('.mini-countdown b')
      .forEach(el => (el.childNodes[0].nodeValue = '–'));
    return;
  }
  document.getElementById('daysRemaining').textContent = countdown.diff
    ? `${countdown.days} gün kaldı`
    : 'Etkinlik günü geldi';
  document.getElementById('dashboardDateTime').textContent =
    `${meta.name || 'Etkinlik'} · ${trDate(date, { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}`;
  document.getElementById('sidebarDaysRemaining').textContent = countdown.diff
    ? `Etkinliğinize ${countdown.days} gün kaldı.`
    : 'Etkinlik günü geldi.';
  document
    .querySelectorAll('.mini-countdown b')
    .forEach((el, i) => (el.childNodes[0].nodeValue = countdown.nums[i]));
  document
    .querySelectorAll('#publicCountdown b')
    .forEach((el, i) => (el.textContent = countdown.nums[i]));
}
function countdownValues(date) {
  const diff = Math.max(0, date - new Date()),
    values = [
      Math.floor(diff / 864e5),
      Math.floor(diff / 36e5) % 24,
      Math.floor(diff / 6e4) % 60,
      Math.floor(diff / 1e3) % 60,
    ];
  return { diff, days: values[0], nums: values.map(value => String(value).padStart(2, '0')) };
}
LumaGallery.bindFavoriteFilter();
LumaGallery.bindStatusFilters();
if (sessionStorage.getItem('lumaAdminJwt')) document.documentElement.classList.add('luma-booting');
initializeAccess();
(async () => {
  try {
    if (LumaConfig.publicEventToken()) {
      const access = await LumaGuestAccess.prepare(LumaConfig.publicEventToken());
      if (!access.ok) {
        showGuestAccessProblem(access);
        return;
      }
      const loaded = await refreshEventData();
      if (!loaded) {
        showPublicLoadError();
        return;
      }
      hydrateEventUI();
    } else if (sessionStorage.getItem('lumaAdminJwt')) {
      await syncBackendEvents();
      await refreshAdminProfile();
      await loadContacts();
      showView(window._lumaPendingView || 'overview');
    } else {
      setupEventSwitcher();
    }
    await syncPhotoCounts();
    updateDashboard();
    renderGuestTable();
    tick();
    setInterval(tick, 1000);
    if (LumaConfig.publicEventToken()) {
      if (LumaConfig.shouldOpenUploadModal()) {
        if (LumaEventData.uploadsEnabled()) openGuestUploadEntry();
        else {
          document.getElementById('closeInvite')?.classList.add('hidden');
          toast('Bu etkinlik için fotoğraf yükleme kapalı.');
          loadSavedMusic().finally(() => openInvitation());
        }
      } else {
        document.getElementById('closeInvite').classList.add('hidden');
        loadSavedMusic().finally(() => openInvitation());
      }
    } else loadSavedMusic();
    if (isGuestDraft() && isSampleRequest()) openSampleInvitation();
  } finally {
    document.documentElement.classList.remove('luma-booting');
  }
})();

function showPublicLoadError() {
  document.getElementById('publicLoadError').classList.remove('hidden');
  document.getElementById('publicLoadErrorText').textContent =
    LumaEventData.lastError || 'Davetiye şu anda yüklenemedi.';
  document
    .getElementById('eventUnlockForm')
    .classList.toggle('hidden', !LumaEventData.accessRequired);
  document
    .getElementById('retryPublicLoad')
    .classList.toggle(
      'hidden',
      LumaEventData.accessRequired || LumaEventData.personalRequired || LumaEventData.notFound,
    );
}
// Personal links: a further device asks for the code sent to the guest's e-mail.
function showGuestAccessProblem(result) {
  const box = document.getElementById('publicLoadError'),
    form = document.getElementById('guestCodeForm');
  box.classList.remove('hidden');
  box.querySelector('h1').textContent = result.codeRequired
    ? 'Davetiyenizi doğrulayın'
    : 'Davetiye açılamadı';
  document.getElementById('publicLoadErrorText').textContent = result.codeRequired
    ? `${result.message} Kod ${result.emailHint} adresine gönderildi.`
    : result.error;
  form.classList.toggle('hidden', !result.codeRequired);
  document.getElementById('eventUnlockForm').classList.add('hidden');
  document
    .getElementById('retryPublicLoad')
    .classList.toggle('hidden', Boolean(result.codeRequired));
  if (result.codeRequired) document.getElementById('guestCode').focus();
}
document.getElementById('guestCodeForm').onsubmit = async e => {
  e.preventDefault();
  const button = e.currentTarget.querySelector('button[type="submit"]'),
    feedback = document.getElementById('guestCodeFeedback'),
    token = LumaConfig.publicEventToken();
  button.disabled = true;
  feedback.textContent = '';
  const result = await LumaGuestAccess.open(
    token,
    LumaGuestAccess.link,
    document.getElementById('guestCode').value.trim(),
  );
  if (result.ok) {
    location.replace(location.pathname + location.search);
    return;
  }
  feedback.textContent = result.message || result.error || 'Kod doğrulanamadı.';
  button.disabled = false;
};
document.getElementById('guestCodeResend').onclick = async e => {
  const button = e.currentTarget;
  button.disabled = true;
  const result = await LumaGuestAccess.open(LumaConfig.publicEventToken(), LumaGuestAccess.link);
  document.getElementById('guestCodeFeedback').textContent = result.ok
    ? ''
    : 'Yeni bir kod istendi. E-postanızı kontrol edin; bir dakika içinde gelmezse tekrar deneyin.';
  if (result.ok) {
    location.replace(location.pathname + location.search);
    return;
  }
  setTimeout(() => {
    button.disabled = false;
  }, 60000);
};
document.getElementById('retryPublicLoad').onclick = () => location.reload();
document.getElementById('exportGuestsBtn').onclick = async e => {
  const button = e.currentTarget;
  button.disabled = true;
  try {
    const token = await ensureEventToken();
    if (!token) throw new Error('Dışa aktarmak için bir etkinlik seçin.');
    const response = await fetch(
      `${LumaConfig.apiBase}/api/admin/events/${encodeURIComponent(token)}/guests.csv`,
      { headers: LumaConfig.adminAuthHeaders() },
    );
    if (!response.ok)
      throw new Error(
        response.status === 401
          ? 'Oturumunuz sona ermiş. Lütfen tekrar giriş yapın.'
          : 'Misafir listesi dışa aktarılamadı.',
      );
    const url = URL.createObjectURL(await response.blob()),
      link = document.createElement('a');
    link.href = url;
    link.download = 'luma-misafirler.csv';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch (err) {
    toast(err.message || 'Dışa aktarma başarısız.');
  } finally {
    button.disabled = false;
  }
};

function openRsvpLink(guest) {
  if (currentEventMeta().invite_mode === 'personal') return openPersonalLink(guest);
  document.querySelector('.modal-card').classList.remove('media-viewer-card');
  delete modal.dataset.viewer;
  content.innerHTML =
    '<h2>Kişisel RSVP bağlantısı</h2><p>Yeni bağlantı oluşturmak, bu misafirin önceki RSVP bağlantısını geçersiz kılar.</p><button type="button" id="issueRsvpLink">Yeni kişisel bağlantı oluştur</button><div id="rsvpLinkResult" role="status"></div>';
  modal.classList.remove('hidden');
  content.querySelector('h2').textContent = `${guest.name} · Kişisel RSVP bağlantısı`;
  document.getElementById('issueRsvpLink').onclick = async e => {
    const button = e.currentTarget;
    button.disabled = true;
    const result = document.getElementById('rsvpLinkResult');
    try {
      const token = await ensureEventToken();
      const response = await fetch(
        `${LumaConfig.apiBase}/api/admin/events/${encodeURIComponent(token)}/guests/${encodeURIComponent(guest.id)}/rsvp-link`,
        { method: 'POST', headers: LumaConfig.adminAuthHeaders() },
      );
      if (!response.ok) throw new Error('Kişisel bağlantı oluşturulamadı.');
      const data = await response.json();
      result.replaceChildren();
      LumaRsvpAccess.showLink(result, token, guest.email, data.edit_token);
      button.textContent = 'Bağlantı oluşturuldu';
    } catch (error) {
      result.textContent = error.message;
      button.disabled = false;
    }
  };
}

document.getElementById('downloadAlbumBtn').onclick = async e => {
  const button = e.currentTarget;
  button.disabled = true;
  button.textContent = 'Albüm hazırlanıyor...';
  try {
    const token = await ensureEventToken();
    if (!token) throw new Error('Önce bir etkinlik seçin.');
    const response = await fetch(
      `${LumaConfig.apiBase}/api/admin/events/${encodeURIComponent(token)}/album.zip`,
      { headers: LumaConfig.adminAuthHeaders() },
    );
    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.detail || 'Albüm indirilemedi.');
    }
    const url = URL.createObjectURL(await response.blob()),
      link = document.createElement('a');
    link.href = url;
    link.download = 'luma-album.zip';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch (error) {
    toast(error.message);
  } finally {
    button.disabled = false;
    button.textContent = 'Albümü indir (ZIP)';
  }
};

// Personal-link events: the guest's own link (stable until reset) and the devices that opened it.
async function openPersonalLink(guest) {
  document.querySelector('.modal-card').classList.remove('media-viewer-card');
  delete modal.dataset.viewer;
  content.innerHTML =
    '<h2 id="personalLinkTitle"></h2><p>Bu bağlantı yalnızca bu misafir içindir. İlk açıldığı cihazlara bağlanır; başka biri açmaya çalışırsa misafirin e-postasına gelen kod gerekir.</p><div id="personalLinkBody" role="status">Bağlantı hazırlanıyor...</div>';
  document.getElementById('personalLinkTitle').textContent =
    `${guest.name} · Kişisel davet bağlantısı`;
  modal.classList.remove('hidden');
  const token = await ensureEventToken(),
    body = document.getElementById('personalLinkBody');
  const render = data => {
    body.innerHTML =
      '<input id="personalLinkUrl" readonly aria-label="Kişisel davet bağlantısı" style="width:100%"><p id="personalLinkDevices"></p><label class="invite-message-field"><span>WhatsApp mesajı</span><textarea id="inviteMessageTemplate" rows="4" maxlength="1000"></textarea><small>{ad}, {etkinlik} ve {bağlantı} kendiliğinden doldurulur. Mesaj bu cihazda bu etkinlik için saklanır.</small></label><p id="inviteSentState" class="personal-link-note"></p><div class="personal-link-actions"><button type="button" id="whatsappPersonalLink" class="create-btn whatsapp-btn">WhatsApp\'tan gönder</button><button type="button" id="copyPersonalLink" class="ghost-btn">Bağlantıyı kopyala</button><button type="button" id="resetPersonalLink" class="ghost-btn">Bağlantıyı yenile</button></div><p class="personal-link-note">Yenilerseniz eski bağlantı ve onunla açılmış cihazlar hemen çalışmaz; misafire yeni bağlantıyı göndermeniz gerekir.</p>';
    document.getElementById('personalLinkUrl').value = data.url;
    document.getElementById('personalLinkDevices').textContent =
      `${data.device_count ? `${data.device_count} cihazda açıldı.` : 'Henüz açılmadı.'} İlk ${data.device_allowance} cihaz bağlantıyla doğrudan açılır; sonrası misafirin e-postasına gelen kodla.`;
    const templateInput = document.getElementById('inviteMessageTemplate');
    templateInput.value = LumaInviteSender.template(currentEventId());
    templateInput.oninput = () =>
      LumaInviteSender.saveTemplate(currentEventId(), templateInput.value);
    const sentState = () => {
      const current = readData().guests.find(g => g.id === guest.id) || guest;
      document.getElementById('inviteSentState').textContent =
        `Durum: ${LumaInviteSender.STATUS_LABELS[LumaInviteSender.status(current)]}${current.invite_sent_at ? ` · son gönderim ${new Date(current.invite_sent_at).toLocaleString('tr-TR', { dateStyle: 'short', timeStyle: 'short' })}` : ''}${current.phone ? '' : ' · Telefon eklemediyseniz WhatsApp açılınca kişiyi siz seçersiniz.'}`;
    };
    sentState();
    document.getElementById('whatsappPersonalLink').onclick = () =>
      sendInviteWhatsApp(
        readData().guests.find(g => g.id === guest.id) || guest,
        templateInput.value,
      ).then(sentState);
    document.getElementById('copyPersonalLink').onclick = async e => {
      const button = e.currentTarget;
      const text = LumaInviteSender.message(templateInput.value, {
        name: guest.name,
        eventName: currentEventMeta().name,
        url: data.url,
      });
      try {
        await navigator.clipboard.writeText(text);
        button.textContent = 'Mesaj kopyalandı';
        LumaInviteSender.markSent(token, guest.id)
          .then(() => refreshGuestViews())
          .then(sentState)
          .catch(() => {});
      } catch {
        document.getElementById('personalLinkUrl').select();
        button.textContent = 'Seçip kopyalayın';
      }
    };
    document.getElementById('resetPersonalLink').onclick = async e => {
      if (
        !confirm(`${guest.name} için yeni bağlantı oluşturulsun mu? Eski bağlantı hemen çalışmaz.`)
      )
        return;
      e.currentTarget.disabled = true;
      try {
        render(await LumaGuestAccess.adminLink(token, guest.id, true));
        toast('Yeni bağlantı oluşturuldu. Misafire gönderin.');
        refreshGuestViews().catch(() => {});
      } catch (error) {
        toast(error.message);
        e.currentTarget.disabled = false;
      }
    };
  };
  try {
    render(await LumaGuestAccess.adminLink(token, guest.id));
  } catch (error) {
    body.textContent = error.message;
  }
}

async function sendInviteWhatsApp(guest, template) {
  if (!guest) return;
  try {
    await LumaInviteSender.send(guest, {
      eventToken: await ensureEventToken(),
      eventId: currentEventId(),
      eventName: currentEventMeta().name,
      template,
      refresh: refreshGuestViews,
    });
    toast('WhatsApp açıldı. Mesajı gönderdiğinizde misafir “Gönderildi” olarak görünür.');
  } catch (error) {
    toast(error.message || 'WhatsApp açılamadı.');
  }
}

// Guests: the owner's slide show, when shared and not empty.
async function showSlideshowLink(token) {
  const link = document.getElementById('watchSlideshowBtn');
  if (!link || LumaGuestAccess.uploadOnly) return;
  try {
    const response = await fetch(
      `${LumaConfig.apiBase}/api/events/${encodeURIComponent(token)}/slideshow`,
    );
    const data = response.ok ? await response.json() : null;
    link.href = `/e/${encodeURIComponent(token)}/slayt`;
    link.classList.toggle('hidden', !(data && data.slides && data.slides.length));
  } catch {
    link.classList.add('hidden');
  }
}
document.getElementById('openSlideshowEditor').onclick = async () => {
  const token = await ensureEventToken();
  if (!token) {
    toast('Önce bir etkinlik seçin.');
    return;
  }
  LumaSlideshowEditor.open(token);
};

document.getElementById('eventUnlockForm').onsubmit = async e => {
  e.preventDefault();
  const button = e.currentTarget.querySelector('button'),
    feedback = document.getElementById('eventUnlockFeedback');
  button.disabled = true;
  feedback.textContent = '';
  try {
    const token = LumaConfig.publicEventToken();
    const response = await fetch(
      `${LumaConfig.apiBase}/api/events/${encodeURIComponent(token)}/unlock`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: document.getElementById('eventUnlockCode').value }),
      },
    );
    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(typeof error.detail === 'string' ? error.detail : 'Kod doğrulanamadı.');
    }
    document.getElementById('eventUnlockCode').value = '';
    location.reload();
  } catch (error) {
    feedback.textContent = error.message;
    button.disabled = false;
  }
};

function memoryRetentionPayload() {
  const meta = currentEventMeta(),
    enabled = document.getElementById('eventSettingsRetentionEnabled').checked;
  if (!enabled) return meta.memory_delete_at ? { memory_delete_at: null } : {};
  const input = document.getElementById('eventSettingsRetentionDate').value,
    date = new Date(input);
  if (!input || Number.isNaN(date.getTime())) throw new Error('Geçerli bir silme tarihi seçin.');
  if (meta.memory_delete_at && LumaDates.toLocalInput(meta.memory_delete_at) === input) return {};
  if (date.getTime() < Date.now() + 24 * 60 * 60 * 1000)
    throw new Error('Silme tarihi en az 24 saat sonrası olmalı.');
  if (!document.getElementById('eventSettingsRetentionConfirm').checked)
    throw new Error('Anıların kalıcı silinmesini onaylayın.');
  return { memory_delete_at: date.toISOString(), confirm_memory_deletion: true };
}
