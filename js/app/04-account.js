// Account: modals, profile, sign-in and sign-up forms, password, data export and deletion, music, event settings.
function openModal(type) {
  if (isGuestDraft() && !invitation.classList.contains('hidden') && type !== 'event') return;
  if (type === 'upload' && !LumaEventData.uploadsEnabled()) {
    toast('Bu etkinlik için fotoğraf yükleme kapalı.');
    return;
  }
  document.querySelector('.modal-card').classList.remove('media-viewer-card');
  delete modal.dataset.viewer;
  content.innerHTML = modalTemplates[type];
  content.querySelectorAll('[data-icon]').forEach(el => {
    el.outerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">${icons[el.dataset.icon]}</svg>`;
  });
  modal.classList.remove('hidden');
  const form = content.querySelector('form');
  if (type === 'rsvp') {
    const email = form.querySelector('input[type="email"]');
    email.required = true;
    email.value = LumaRsvpAccess.email();
    email.previousElementSibling.textContent = 'E-posta';
    const linkGuest = LumaGuestAccess.guest;
    if (linkGuest) {
      form.elements.guestName.value = linkGuest.name || '';
      email.value = linkGuest.email || '';
      email.readOnly = true;
      email.title = 'Davetiye bu e-posta adresine özeldir.';
      if (linkGuest.people) form.elements.people.value = linkGuest.people;
    }
  }
  if (type === 'event')
    form.querySelector('[name="eventDate"]').value = LumaDates.toLocalInput(
      new Date(Date.now() + 30 * 864e5),
    );
  if (type === 'upload') {
    form.insertAdjacentHTML(
      'afterbegin',
      '<div class="field full"><label>Ad soyad</label><input name="uploaderName" required placeholder="Adınız ve soyadınız"></div>',
    );
    LumaUpload.bindUploadForm(form, async (result, uploaderName) => {
      if (sessionStorage.getItem('lumaAdminJwt')) {
        readData._uploads = (readData._uploads || 0) + result.uploaded.length;
        await refreshEventData();
        await refreshActivities();
      } else {
        toast('Fotoğraflarınız alındı. Onaylandıktan sonra davetiyede görünecek.');
      }
      updateDashboard();
      renderGuestTable();
    });
  }
  if (form && type !== 'upload')
    form.onsubmit = async e => {
      e.preventDefault();
      const data = readData();
      const token = currentEventToken() || LumaConfig.publicEventToken();
      if (type === 'event') {
        const value = name => form.querySelector(`[name="${name}"]`).value.trim(),
          eventName = value('eventName');
        if (!sessionStorage.getItem('lumaAdminJwt')) {
          toast('Oturum bulunamadı. Lütfen tekrar giriş yapın.');
          logout();
          return;
        }
        const dateRaw = value('eventDate'),
          parsed = dateRaw ? new Date(dateRaw) : null;
        if (!parsed || Number.isNaN(parsed.getTime())) {
          toast('Geçerli bir tarih seçin.');
          return;
        }
        const submitBtn = form.querySelector('.submit-btn');
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = 'Oluşturuluyor...';
        }
        try {
          const created = await LumaEventData.createEvent({
            name: eventName,
            event_date: parsed.toISOString(),
            venue: value('eventVenue'),
            city: value('eventCity'),
          });
          sessionStorage.setItem('lumaActiveEventSlug', created.id);
          window._lumaEvents = await LumaEventData.listEvents();
          await refreshEventData();
          hydrateEventUI();
          modal.classList.add('hidden');
          toast('Yeni etkinlik oluşturuldu ve aktif edildi.');
          updateDashboard();
          renderGuestTable();
        } catch (err) {
          const msg = err?.message || 'Etkinlik oluşturulamadı.';
          toast(msg);
          if (msg.includes('Oturum')) logout();
        } finally {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Etkinliği Oluştur';
          }
        }
        return;
      } else if (type === 'rsvp') {
        const values = new FormData(form),
          button = form.querySelector('.submit-btn'),
          feedback = form.querySelector('#rsvpFeedback');
        if (button.disabled) return;
        const payload = {
          name: String(values.get('guestName')).trim(),
          email: normalizedEmail(values.get('email')),
          status: values.get('status'),
          people: Number(values.get('people')),
          ...LumaDietaryConsent.payload(
            values.get('dietary_requirements'),
            values.get('dietary_consent') === 'yes',
          ),
          notes: String(values.get('notes')).trim(),
        };
        const dietaryTyped = String(values.get('dietary_requirements') || ''),
          dietaryConsented = values.get('dietary_consent') === 'yes';
        if (!payload.name) {
          feedback.textContent = 'Lütfen adınızı ve soyadınızı girin.';
          return;
        }
        if (!token) {
          feedback.textContent = 'Davetiye bağlantısı bulunamadı.';
          return;
        }
        button.disabled = true;
        button.textContent = 'Gönderiliyor...';
        feedback.textContent = '';
        try {
          const receipt = await LumaEventData.submitRsvp(token, payload);
          feedback.textContent =
            'Katılım yanıtınız kaydedildi. Teşekkür ederiz!' +
            (LumaDietaryConsent.wasDropped(dietaryTyped, dietaryConsented, receipt)
              ? ' ' + LumaDietaryConsent.droppedText
              : '');
          button.textContent = 'Yanıt kaydedildi';
          form.querySelectorAll('input,textarea').forEach(input => (input.disabled = true));
          if (receipt.edit_token)
            LumaRsvpAccess.showLink(feedback, token, payload.email, receipt.edit_token);
          if (sessionStorage.getItem('lumaAdminJwt')) {
            refreshGuestViews().catch(() => {});
            refreshActivities().catch(() => {});
          }
        } catch (err) {
          feedback.textContent =
            err.message || 'Katılım yanıtı gönderilemedi. Lütfen tekrar deneyin.';
          button.disabled = false;
          button.textContent = 'Yanıtımı Gönder';
        }
        return;
      } else {
        const name = form.querySelector('input[required]').value.trim(),
          message = form.querySelector('textarea[required]').value.trim();
        try {
          await LumaEventData.submitMessage(token, { name, message });
          if (sessionStorage.getItem('lumaAdminJwt')) {
            await refreshEventData();
            await refreshActivities();
            await refreshPublicMemories();
          } else {
            await refreshPublicMemories();
          }
          updateDashboard();
          modal.classList.add('hidden');
          toast(
            sessionStorage.getItem('lumaAdminJwt')
              ? 'Mesaj anı defterine eklendi.'
              : 'Mesajınız alındı. Onaylandıktan sonra davetiyede görünecek.',
          );
        } catch (err) {
          toast(err.message || 'Mesaj gönderilemedi.');
        }
        return;
      }
      if (type !== 'event') {
        updateDashboard();
        renderGuestTable();
      }
      modal.classList.add('hidden');
    };
}
window.closeModal = function () {
  const wasMediaViewer = modal.dataset.viewer === 'media';
  modal.classList.add('hidden');
  document
    .querySelector('.modal-card')
    .classList.remove('media-viewer-card', 'slideshow-editor-card');
  delete modal.dataset.viewer;
  if (wasMediaViewer && !document.getElementById('galleryView').classList.contains('hidden'))
    LumaGallery.renderAdminGallery();
};
const GUEST_DRAFT_MEMORY_NOTE =
  'Bu bir deneme: anı eklemek için önce kayıt olup davetiyenizi kaydedin. Sonra misafirleriniz bu bölümden fotoğraf ve mesaj bırakabilir.';
document.querySelectorAll('[data-modal]').forEach(
  b =>
    (b.onclick = () => {
      if (isGuestDraft() && b.closest('#memories')) {
        toast(GUEST_DRAFT_MEMORY_NOTE);
        return;
      }
      openModal(b.dataset.modal);
    }),
);
document.querySelectorAll('[data-close-modal]').forEach(b => (b.onclick = closeModal));
document.querySelectorAll('[data-new-event]').forEach(
  button =>
    (button.onclick = () => {
      setSidebarOpen(false);
      openModal('event');
    }),
);
function adminAccount() {
  return sessionStorage.getItem('lumaAdminSession')
    ? { email: sessionStorage.getItem('lumaAdminSession') }
    : null;
}
function formatNameFromEmail(email) {
  if (!email) return 'Yönetici';
  const local = email
    .split('@')[0]
    .replace(/[._-]+/g, ' ')
    .trim();
  if (!local) return 'Yönetici';
  return local
    .split(/\s+/)
    .map(
      part => part.charAt(0).toLocaleUpperCase('tr-TR') + part.slice(1).toLocaleLowerCase('tr-TR'),
    )
    .join(' ');
}
function adminInitials(name) {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toLocaleUpperCase('tr-TR');
  const compact = String(name || 'LU').replace(/\s+/g, '');
  return (compact.slice(0, 2) || 'LU').toLocaleUpperCase('tr-TR');
}
function applyAdminProfile(profile) {
  const email = profile?.email || sessionStorage.getItem('lumaAdminSession') || '';
  const name = (profile?.display_name || '').trim() || formatNameFromEmail(email);
  if (email) sessionStorage.setItem('lumaAdminSession', email);
  if (profile?.display_name) sessionStorage.setItem('lumaAdminDisplayName', profile.display_name);
  else sessionStorage.removeItem('lumaAdminDisplayName');
  const greeting = document.getElementById('dashboardGreetingName');
  if (greeting) greeting.textContent = name;
  const sidebarName = document.getElementById('sidebarUserName');
  if (sidebarName) sidebarName.textContent = name;
  const settingsEmail = document.getElementById('settingsEmail');
  if (settingsEmail) settingsEmail.textContent = email;
  const settingsEmailDisplay = document.getElementById('settingsEmailDisplay');
  if (settingsEmailDisplay) settingsEmailDisplay.value = email;
  const settingsDisplayName = document.getElementById('settingsDisplayName');
  if (settingsDisplayName) settingsDisplayName.value = profile?.display_name || '';
  const initials = adminInitials(name);
  const sidebarAvatar = document.getElementById('sidebarAvatar');
  if (sidebarAvatar) sidebarAvatar.textContent = initials;
  const settingsAvatar = document.getElementById('settingsAvatar');
  if (settingsAvatar) settingsAvatar.textContent = initials;
}
async function refreshAdminProfile() {
  if (!sessionStorage.getItem('lumaAdminJwt')) return;
  try {
    const profile = await LumaEventData.fetchAdminProfile();
    applyAdminProfile(profile);
    renderVerifyBanner(profile);
  } catch {
    applyAdminProfile({ email: sessionStorage.getItem('lumaAdminSession') || '' });
  }
}
// Unverified owners can't publish invitations in production; tell them why and let them resend the link.
function renderVerifyBanner(profile) {
  let banner = document.getElementById('verifyEmailBanner');
  if (!profile || !('email_verified_at' in profile) || profile.email_verified_at) {
    banner?.remove();
    return;
  }
  if (!banner) {
    banner = document.createElement('div');
    banner.id = 'verifyEmailBanner';
    banner.className = 'verify-banner';
    banner.setAttribute('role', 'status');
    banner.innerHTML =
      '<span>E-posta adresinizi doğrulayana kadar davetiyeniz misafirlere açılmaz ve e-posta gönderilmez.</span><button type="button" class="text-btn">Bağlantıyı tekrar gönder</button>';
    document.body.prepend(banner);
  }
  const button = banner.querySelector('button');
  button.onclick = async () => {
    button.disabled = true;
    try {
      const response = await fetch(`${LumaConfig.apiBase}/api/admin/email-verification/request`, {
        method: 'POST',
        headers: LumaConfig.adminAuthHeaders(),
      });
      toast(
        response.ok ? 'Doğrulama bağlantısı e-postanıza gönderildi.' : 'Bağlantı gönderilemedi.',
      );
    } catch {
      toast('Bağlantı gönderilemedi.');
    } finally {
      button.disabled = false;
    }
  };
}
function showAuthFeedback(message, info = false) {
  const box = document.getElementById('authFeedback');
  box.textContent = message;
  box.classList.toggle('hidden', !message);
  box.classList.toggle('info', Boolean(info));
  box.setAttribute('role', info ? 'status' : 'alert');
}
let authMode = 'login';
function setAuthMode(mode) {
  authMode = mode;
  const isRegister = mode === 'register';
  document.getElementById('authTitle').textContent = isRegister
    ? 'Hesap oluştur'
    : 'Hesabına giriş yap';
  document.getElementById('authDescription').textContent = isRegister
    ? 'Birkaç saniyede hesabını aç, davetiyeni kaydet ve paylaş.'
    : 'Davetiyene kaldığın yerden devam et.';
  document.getElementById('authDisplayNameWrap').classList.toggle('hidden', !isRegister);
  document.getElementById('authTermsWrap').classList.toggle('hidden', !isRegister);
  document.getElementById('authTerms').required = isRegister;
  document.getElementById('authSubmitBtn').textContent = isRegister ? 'Kayıt Ol' : 'Giriş Yap';
  document.getElementById('authSwitchText').textContent = isRegister
    ? 'Zaten hesabınız var mı?'
    : 'Hesabınız yok mu?';
  document.getElementById('authSwitchBtn').textContent = isRegister ? 'Giriş yapın' : 'Kayıt olun';
  document.getElementById('authPassword').autocomplete = isRegister
    ? 'new-password'
    : 'current-password';
  showAuthFeedback('');
}
document.getElementById('authSwitchBtn').onclick = () =>
  setAuthMode(authMode === 'login' ? 'register' : 'login');
const forgotButton = document.createElement('button');
forgotButton.type = 'button';
forgotButton.className = 'text-btn';
forgotButton.textContent = 'Şifremi unuttum';
document.getElementById('authForm').after(forgotButton);
forgotButton.onclick = async () => {
  const email = document.getElementById('authEmail').value.trim();
  if (!email) {
    showAuthFeedback('Önce e-posta adresinizi girin.');
    return;
  }
  try {
    await fetch(`${LumaConfig.apiBase}/api/admin/password-reset/request`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    showAuthFeedback('Hesap varsa sıfırlama bağlantısı e-posta ile gönderildi.');
  } catch {
    showAuthFeedback('İstek gönderilemedi.');
  }
};
async function handleAccountLinks() {
  const params = new URLSearchParams(location.search),
    verify = params.get('verify_token'),
    reset = params.get('reset_token');
  if (verify) {
    const response = await fetch(`${LumaConfig.apiBase}/api/admin/email-verification/confirm`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: verify }),
    });
    const verifyMessage = response.ok
      ? 'E-posta adresiniz doğrulandı. Artık giriş yapabilirsiniz.'
      : 'Doğrulama bağlantısı geçersiz veya süresi dolmuş.';
    showAuthFeedback(verifyMessage, response.ok);
    toast(verifyMessage);
    history.replaceState({}, '', location.pathname);
  }
  if (reset) {
    document.querySelector('.modal-card').classList.remove('media-viewer-card');
    content.innerHTML =
      '<h2>Yeni parola belirle</h2><form id="resetPasswordForm" class="form-grid"><div class="field full"><label>Yeni parola</label><input name="password" type="password" minlength="8" required></div><button class="submit-btn">Parolayı güncelle</button></form>';
    modal.classList.remove('hidden');
    document.getElementById('resetPasswordForm').onsubmit = async e => {
      e.preventDefault();
      const response = await fetch(`${LumaConfig.apiBase}/api/admin/password-reset/confirm`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: reset, new_password: e.currentTarget.password.value }),
      });
      if (response.ok) {
        history.replaceState({}, '', location.pathname);
        modal.classList.add('hidden');
        showAuthFeedback('Parolanız güncellendi. Giriş yapabilirsiniz.');
        toast('Parolanız güncellendi. Giriş yapabilirsiniz.');
      } else toast('Bağlantı geçersiz veya süresi dolmuş.');
    };
  }
}
handleAccountLinks();
function initializeAccess() {
  const publicToken = LumaConfig.publicEventToken();
  const loggedIn = Boolean(sessionStorage.getItem('lumaAdminJwt'));
  if (publicToken) {
    document.getElementById('authScreen').classList.add('hidden');
    dashboard.classList.add('hidden');
    return;
  }
  document.getElementById('authScreen').classList.toggle('hidden', loggedIn || isGuestDraft());
  dashboard.classList.toggle('hidden', !loggedIn && !isGuestDraft());
  if (isGuestDraft()) {
    showGuestDraft();
    return;
  }
  document.body.classList.remove('guest-draft');
  document.querySelector('#mobilePreviewSection option[value="memories"]').hidden = false;
  if (loggedIn)
    applyAdminProfile({
      email: sessionStorage.getItem('lumaAdminSession') || '',
      display_name: sessionStorage.getItem('lumaAdminDisplayName') || '',
    });
  if (loggedIn) {
    window._lumaPendingView = sessionStorage.getItem('lumaAdminView') || 'overview';
  }
}
document.getElementById('authForm').onsubmit = async e => {
  e.preventDefault();
  showAuthFeedback('');
  const emailInput = document.getElementById('authEmail'),
    passwordInput = document.getElementById('authPassword');
  const email = emailInput.value.trim().toLowerCase(),
    password = passwordInput.value,
    button = document.getElementById('authSubmitBtn');
  const displayName = (document.getElementById('authDisplayName').value || '').trim();
  if (!emailInput.validity.valid) {
    showAuthFeedback('Lütfen geçerli bir e-posta adresi girin.');
    emailInput.focus();
    return;
  }
  if (password.length < 8) {
    showAuthFeedback('Şifre en az 8 karakter olmalıdır.');
    passwordInput.focus();
    return;
  }
  const isRegister = authMode === 'register';
  if (isRegister && !document.getElementById('authTerms').checked) {
    showAuthFeedback("Kayıt için Kullanım Koşulları'nı kabul etmeniz gerekir.");
    document.getElementById('authTerms').focus();
    return;
  }
  button.disabled = true;
  button.textContent = isRegister ? 'Kayıt oluşturuluyor...' : 'Giriş yapılıyor...';
  try {
    const result = isRegister
      ? await registerBackendAdmin(email, password, displayName)
      : await loginBackendAdmin(email, password);
    if (!result.ok) {
      if (result.reason === 'invalid')
        showAuthFeedback(
          isRegister ? 'Lütfen geçerli bilgiler girin.' : 'E-posta veya şifre hatalı.',
        );
      else if (result.reason === 'check_email') {
        setAuthMode('login');
        emailInput.value = email;
        passwordInput.value = '';
        showAuthFeedback(
          'E-posta adresinize bir bağlantı gönderdik. Bağlantıya tıklayıp adresinizi doğrulayın, sonra bu sayfaya dönüp giriş yapın. Hazırladığınız taslak bu sekmede bekliyor.',
          true,
        );
      } else if (result.reason === 'unverified')
        showAuthFeedback(
          'Giriş için önce e-posta adresinizi doğrulayın. Size yeni bir doğrulama bağlantısı gönderdik.',
        );
      else if (result.reason === 'exists')
        showAuthFeedback('Bu e-posta adresi zaten kayıtlı. Giriş yapmayı deneyin.');
      else if (result.reason === 'rate_limit')
        showAuthFeedback('Çok fazla deneme. Lütfen bir dakika bekleyin.');
      else if (result.reason === 'network')
        showAuthFeedback('Sunucuya bağlanılamadı. Backend çalışıyor mu?');
      else
        showAuthFeedback(
          isRegister
            ? 'Kayıt şu an tamamlanamadı. Lütfen tekrar deneyin.'
            : 'Giriş şu an tamamlanamadı. Lütfen tekrar deneyin.',
        );
      return;
    }
    initializeAccess();
    await refreshAdminProfile();
    await loadContacts();
    if (guestDraftPending) {
      showView('invite');
      restoreGuestDraft(guestDraftSnapshot);
      document.querySelector('#inviteEditorForm button[type="submit"]').textContent =
        'Değişiklikleri Kaydet';
      document.querySelector('#inviteEditorForm .editor-actions span').textContent =
        'Kaydettiğinde davetiyen hesabında yeni etkinlik olarak oluşturulur.';
      document.querySelector('.invitation-progress-note').textContent =
        'İlerleme, “Değişiklikleri Kaydet” düğmesine bastığında hesabında saklanır.';
      toast('Taslağın hazır. Kaydettiğinde etkinlik hesabında oluşturulacak.');
    } else showView(window._lumaPendingView || 'overview');
    await syncPhotoCount();
    updateDashboard();
    renderGuestTable();
    toast(
      isRegister
        ? 'Hesabınız oluşturuldu. Yönetici paneline hoş geldiniz.'
        : 'Yönetici paneline giriş yapıldı.',
    );
  } catch {
    showAuthFeedback(
      isRegister
        ? 'Kayıt işlenemedi. Tarayıcı depolama iznini kontrol edin.'
        : 'Giriş işlenemedi. Tarayıcı depolama iznini kontrol edin.',
    );
  } finally {
    button.disabled = false;
    button.textContent = isRegister ? 'Kayıt Ol' : 'Giriş Yap';
  }
};
document.getElementById('passwordChangeForm').onsubmit = async e => {
  e.preventDefault();
  const form = e.currentTarget;
  const current = e.currentTarget.currentPassword.value,
    next = e.currentTarget.newPassword.value,
    confirm = e.currentTarget.confirmPassword.value;
  if (next !== confirm) {
    toast('Yeni şifreler eşleşmiyor.');
    return;
  }
  if (next.length < 8) {
    toast('Yeni şifre en az 8 karakter olmalı.');
    return;
  }
  try {
    await LumaEventData.changePassword(current, next);
    form.reset();
    toast('Şifreniz başarıyla güncellendi.');
  } catch (err) {
    toast(typeof err.message === 'string' ? err.message : 'Şifre güncellenemedi.');
  }
};
// Data export (KVKK m.11): download everything about this account as one JSON file.
document.getElementById('accountExportBtn').onclick = async e => {
  const button = e.currentTarget;
  button.disabled = true;
  try {
    const { blob, filename } = await LumaEventData.exportAccount();
    const url = URL.createObjectURL(blob),
      link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast('Verileriniz indirildi.');
  } catch (err) {
    toast(typeof err.message === 'string' ? err.message : 'Veriler indirilemedi.');
  } finally {
    button.disabled = false;
  }
};
// Account deletion: typed "SİL" + password, then one last browser confirmation.
document.getElementById('accountDeleteForm').onsubmit = async e => {
  e.preventDefault();
  const form = e.currentTarget,
    button = form.querySelector('button');
  if (form.confirmWord.value.trim().toLocaleUpperCase('tr-TR') !== 'SİL') {
    toast('Onaylamak için kutuya SİL yazın.');
    return;
  }
  if (
    !window.confirm(
      'Hesabınız ve tüm etkinlikleriniz kalıcı olarak silinecek. Bu işlem geri alınamaz. Devam edilsin mi?',
    )
  )
    return;
  button.disabled = true;
  try {
    await LumaEventData.deleteAccount(form.password.value);
    try {
      Object.keys(localStorage)
        .filter(key => key.startsWith('luma'))
        .forEach(key => localStorage.removeItem(key));
    } catch {}
    toast('Hesabınız silindi.');
    setTimeout(logout, 1500);
  } catch (err) {
    toast(typeof err.message === 'string' ? err.message : 'Hesap silinemedi.');
    button.disabled = false;
  }
};
function logout() {
  sessionStorage.removeItem('lumaAdminSession');
  sessionStorage.removeItem('lumaAdminJwt');
  sessionStorage.removeItem('lumaAdminDisplayName');
  sessionStorage.removeItem('lumaActiveEventSlug');
  sessionStorage.removeItem('lumaAdminView');
  window._lumaEvents = [];
  location.assign('/');
}
document.getElementById('logoutBtn').onclick = logout;
document.getElementById('adminProfileForm').onsubmit = async e => {
  e.preventDefault();
  const displayName = document.getElementById('settingsDisplayName').value.trim();
  if (!displayName) {
    toast('Görünen ad boş bırakılamaz.');
    return;
  }
  try {
    const profile = await LumaEventData.updateAdminProfile({ display_name: displayName });
    applyAdminProfile(profile);
    toast('Profiliniz kaydedildi.');
  } catch (err) {
    toast(err?.message || 'Profil kaydedilemedi.');
  }
};
const userPopup = document.getElementById('userPopupMenu'),
  userMenuButton = document.getElementById('userMenuBtn');
userMenuButton.onclick = e => {
  e.stopPropagation();
  userPopup.classList.toggle('hidden');
  userMenuButton.setAttribute('aria-expanded', !userPopup.classList.contains('hidden'));
};
document.getElementById('profileBtn').onclick = () => showView('profile');
document.querySelector('[data-profile-action]').onclick = () => {
  userPopup.classList.add('hidden');
  showView('profile');
};
document.querySelector('[data-logout-action]').onclick = logout;
document.addEventListener('click', e => {
  if (!document.getElementById('userCard').contains(e.target)) {
    userPopup.classList.add('hidden');
    userMenuButton.setAttribute('aria-expanded', 'false');
  }
});
const invitationAudio = document.getElementById('invitationAudio'),
  musicButton = document.getElementById('musicBtn');
async function playInvitationMusic() {
  if (!invitationAudio.src) {
    musicButton.classList.add('hidden');
    return;
  }
  musicButton.classList.remove('hidden');
  try {
    await invitationAudio.play();
    musicButton.classList.add('playing');
    musicButton.classList.remove('needs-interaction');
    musicButton.querySelector('small').textContent = 'Çalıyor';
  } catch {
    musicButton.classList.add('needs-interaction');
    musicButton.querySelector('small').textContent = 'Müziği başlat';
  }
}
musicButton.onclick = async () => {
  if (!invitationAudio.src) {
    toast('Bu davetiye için müzik seçilmemiş.');
    return;
  }
  if (invitationAudio.paused) {
    await playInvitationMusic();
  } else {
    invitationAudio.pause();
    musicButton.classList.remove('playing', 'needs-interaction');
    musicButton.querySelector('small').textContent = 'Müzik';
    toast('Müzik durduruldu');
  }
};
document.getElementById('calendarBtn').onclick = () => downloadCalendarEvent();
document.getElementById('eventSettingsForm').onsubmit = async e => {
  e.preventDefault();
  const token = currentEventToken();
  if (!token) {
    toast('Aktif etkinlik bulunamadı.');
    return;
  }
  const slug = document.getElementById('eventSettingsSlug').value.trim().toLocaleLowerCase('tr-TR');
  if (slug && !/^[a-z0-9-]+$/.test(slug)) {
    toast('Slug yalnızca küçük harf, rakam ve tire içerebilir.');
    return;
  }
  const button = e.currentTarget.querySelector('button[type="submit"]');
  if (button) {
    button.disabled = true;
    button.textContent = 'Kaydediliyor...';
  }
  try {
    const retention = memoryRetentionPayload();
    await LumaEventData.updateEvent(token, {
      ...retention,
      invite_mode:
        document.querySelector('input[name="eventInviteMode"]:checked')?.value || undefined,
      reset_upload_key: document.getElementById('eventSettingsResetUploadKey').checked || undefined,
      is_active: document.getElementById('eventSettingsActive').checked,
      uploads_enabled: document.getElementById('eventSettingsUploads').checked,
      album_public: document.getElementById('eventSettingsAlbumPublic').checked,
      publish_at: document.getElementById('eventSettingsPublishAt')?.value
        ? new Date(document.getElementById('eventSettingsPublishAt').value).toISOString()
        : null,
      rsvp_reminder_at: document.getElementById('eventSettingsReminderAt')?.value
        ? new Date(document.getElementById('eventSettingsReminderAt').value).toISOString()
        : null,
      ...(document.getElementById('eventSettingsRemoveCode').checked
        ? { access_code: '' }
        : document.getElementById('eventSettingsAccessCode').value
          ? { access_code: document.getElementById('eventSettingsAccessCode').value }
          : {}),
      ...(slug ? { slug } : {}),
    });
    window._lumaEvents = await LumaEventData.listEvents();
    loadEventSettingsForm();
    setupEventSwitcher();
    applyUploadVisibility();
    await refreshEventData();
    await refreshPublicMemories();
    toast('Etkinlik ayarları kaydedildi.');
  } catch (err) {
    toast(err?.message || 'Etkinlik ayarları kaydedilemedi.');
  } finally {
    if (button) {
      button.disabled = false;
      button.textContent = 'Etkinlik Ayarlarını Kaydet';
    }
  }
};
document.addEventListener('keydown', e => {
  if (document.documentElement.classList.contains('envelope-locked')) {
    if (
      ['Escape', 'Tab', 'PageDown', 'PageUp', 'Home', 'End', 'ArrowDown', 'ArrowUp'].includes(e.key)
    )
      e.preventDefault();
    return;
  }
  if (
    !modal.classList.contains('hidden') &&
    modal.dataset.viewer === 'media' &&
    e.key === 'ArrowLeft'
  )
    LumaGallery.showMediaAt(LumaGallery.activeMediaIndex - 1);
  if (
    !modal.classList.contains('hidden') &&
    modal.dataset.viewer === 'media' &&
    e.key === 'ArrowRight'
  )
    LumaGallery.showMediaAt(LumaGallery.activeMediaIndex + 1);
  if (e.key === 'Escape') {
    if (!modal.classList.contains('hidden')) closeModal();
    else if (!invitation.classList.contains('hidden')) closeInvitation();
  }
});
