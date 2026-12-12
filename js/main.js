const icons={grid:'<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>',heart:'<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8z"/>',users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',image:'<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/>',book:'<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',qr:'<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3zM18 18h3v3h-3zM18 14h3M14 18v3"/>',settings:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2.8 2.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.2h-4V21a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1L4.2 17l.1-.1a1.7 1.7 0 0 0 .3-1.9A1.7 1.7 0 0 0 3 14H2.8v-4H3a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9L4.2 7 7 4.2l.1.1a1.7 1.7 0 0 0 1.9.3A1.7 1.7 0 0 0 10 3V2.8h4V3a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1L19.8 7l-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1h.2v4H21a1.7 1.7 0 0 0-1.6 1z"/>',eye:'<path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/>',bell:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0"/>',chevron:'<polyline points="6 9 12 15 18 9"/>',menu:'<path d="M3 12h18M3 6h18M3 18h18"/>',calendar:'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',check:'<path d="m20 6-11 11-5-5"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',edit:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4z"/>',arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',download:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',userplus:'<path d="M15 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M8 11a4 4 0 1 0 0-8M19 8v6M22 11h-6"/>',pin:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="2.5"/>',sparkle:'<path d="m12 3 1.5 5.5L19 10l-5.5 1.5L12 17l-1.5-5.5L5 10l5.5-1.5zM19 3v4M21 5h-4"/>',upload:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>'};
document.querySelectorAll('[data-icon]').forEach(el=>{el.outerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${icons[el.dataset.icon]||icons.heart}</svg>`});

const { escapeHtml, trDate, toast } = Luma;
const dashboard=document.getElementById('dashboard'), invitation=document.getElementById('invitation'), sidebar=document.querySelector('.sidebar');
let guestDraftSnapshot=null,guestDraftPending=false;
let reviewedEditorSignature=null,activeEditorPreviewSignature=null;
function isGuestDraft(){return !LumaConfig.publicEventToken()&&!sessionStorage.getItem('lumaAdminJwt')}
function captureGuestDraft(){
  const form=document.getElementById('inviteEditorForm');
  return {fields:[...form.querySelectorAll('input,textarea,select')].filter(field=>field.id&&field.type!=='file').map(field=>[field.id,field.type==='checkbox'?field.checked:field.value]),layers:LumaVisualLayers.items.map(item=>({...item})),palette:LumaInvitationColors.readEditor(),confirmations:{...LumaPresentation.confirmations},cover:pendingCover,memoryCover:pendingMemoryCover,music:pendingMusicFile};
}
function restoreGuestDraft(snapshot){
  if(!snapshot)return;
  for(const [id,value] of snapshot.fields){const field=document.getElementById(id);if(!field)continue;if(field.type==='checkbox')field.checked=value;else field.value=value}
  LumaVisualLayers.items=snapshot.layers.map(item=>{
    if(!item.file)return item;
    const src=URL.createObjectURL(item.file);LumaVisualLayers.urls.push(src);return {...item,src};
  });LumaVisualLayers.renderEditor();
  LumaInvitationColors.fillEditor(snapshot.palette,document.getElementById('contentTheme').value);
  LumaPresentation.confirmations={...snapshot.confirmations};
  pendingCover=snapshot.cover;coverPreview.src=pendingCover;
  pendingMemoryCover=snapshot.memoryCover;pendingMusicFile=snapshot.music;
  if(pendingMemoryCover)memoryCoverPreview.src=pendingMemoryCover;
  if(pendingMusicFile)showMusicPreview(pendingMusicFile,pendingMusicFile.name);
  if(dateInput.value)updateDateContent(new Date(dateInput.value));
  LumaInvitationProgress.render();LumaEditorPreview.schedule();
}
function showGuestDraft(){
  document.body.classList.add('guest-draft');document.getElementById('authScreen').classList.add('hidden');dashboard.classList.remove('hidden');
  showView('invite');
  document.querySelector('#inviteEditorForm .editor-actions span').textContent='Davetiyeni önizle, ardından son adıma geç.';
  document.querySelector('#inviteEditorForm button[type="submit"]').textContent='Davetiyeyi kaydetmek için devam et';
  document.querySelector('.invitation-progress-note').textContent='Adımları tamamlayıp davetiyeni önizleyebilirsin.';
  // A fresh draft shows the memory section with the same starting title a saved invitation gets.
  ensureMemoryCopyFields();const memoryTitleInput=document.getElementById('contentMemoryTitle');
  if(memoryTitleInput&&!memoryTitleInput.value.trim()){memoryTitleInput.value='Gözünden bizim hikâyemiz.';memoryTitleInput.dispatchEvent(new Event('input',{bubbles:true}))}
}
function beginGuestAuth(mode='register'){
  guestDraftSnapshot=captureGuestDraft();guestDraftPending=true;document.body.classList.remove('guest-draft');dashboard.classList.add('hidden');
  document.getElementById('authScreen').classList.remove('hidden');document.getElementById('backToDraftBtn').classList.remove('hidden');setAuthMode(mode);
  document.getElementById('authEmail').focus();
}
document.getElementById('backToDraftBtn').onclick=()=>{document.getElementById('authPassword').value='';showGuestDraft();restoreGuestDraft(guestDraftSnapshot)};
document.getElementById('guestDraftLoginBtn').onclick=()=>beginGuestAuth('login');
document.getElementById('guestDraftRegisterBtn').onclick=()=>beginGuestAuth('register');
function openInvitation(){invitation.classList.remove('hidden');invitation.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';invitation.scrollTo({top:0,behavior:'instant'});if(isGuestDraft()){invitation.querySelectorAll('#memories [data-modal]').forEach(button=>{if(button.disabled){button.disabled=false;button.dataset.guestPreviewDisabled='true'}button.classList.remove('hidden');button.title='Kayıt olup davetiyeyi kaydettikten sonra kullanılabilir'});document.getElementById('uploadDisabledNote')?.classList.add('hidden')}LumaVisualLayers.refresh();const style=document.getElementById('openingStyle').value;if(style==='envelope'){LumaEnvelope.show({name:document.getElementById('contentCoupleNames').value||currentEventMeta().name,date:eventDate,appearance:LumaEnvelope.readEditor(),onOpen:playInvitationMusic});}else{playInvitationMusic()}}
function closeInvitation(){if(activeEditorPreviewSignature&& !invitation.classList.contains('hidden'))reviewedEditorSignature=activeEditorPreviewSignature;activeEditorPreviewSignature=null;invitation.querySelectorAll('#memories [data-modal][data-guest-preview-disabled]').forEach(button=>{button.disabled=true;delete button.dataset.guestPreviewDisabled});invitation.querySelectorAll('#memories [data-modal][title]').forEach(button=>button.removeAttribute('title'));LumaVisualLayers.context?.revert();LumaVisualLayers.context=null;LumaVisualLayers.motionReady=false;LumaEnvelope.close();invitation.classList.add('hidden');invitation.setAttribute('aria-hidden','true');document.body.style.overflow='';if(typeof invitationAudio!=='undefined')invitationAudio.pause()}
document.getElementById('previewBtn').onclick=openInvitation;
// Phones: the small preview sits mid-form, so the sticky bar offers the full-screen one with the latest edits.
document.getElementById('editorFullPreview')?.addEventListener('click',()=>{applyInvitationContent(invitationContentFromForm());openInvitation()});document.getElementById('closeInvite').onclick=closeInvitation;document.getElementById('openInvite').onclick=openInvitation;
const menuButton=document.getElementById('menuBtn'),sidebarBackdrop=document.getElementById('sidebarBackdrop');
function setSidebarOpen(open,{restoreFocus=false}={}){
  sidebar.classList.toggle('open',open);
  sidebarBackdrop.hidden=!open;
  menuButton.setAttribute('aria-expanded',String(open));
  document.body.classList.toggle('sidebar-open',open);
  if(!open&&restoreFocus)menuButton.focus();
}
menuButton.onclick=()=>setSidebarOpen(!sidebar.classList.contains('open'));
sidebarBackdrop.onclick=()=>setSidebarOpen(false,{restoreFocus:true});
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&sidebar.classList.contains('open'))setSidebarOpen(false,{restoreFocus:true})});
window.addEventListener('resize',()=>{if(window.innerWidth>1050)setSidebarOpen(false)});

const labels={invite:['Davetiye','Temanızı, içerikleri ve müziği canlı önizleme ile düzenleyin.'],guests:['Misafirler','Katılım cevaplarını ve toplam kişi sayısını tek yerden yönetin.'],gallery:['Galeri','Misafirlerinizin yüklediği fotoğraf ve videolar burada toplanır.'],guestbook:['Anı Defteri','Sevdiklerinizin bıraktığı yazılı, sesli ve görüntülü mesajları okuyun.'],qr:['QR Kodlar','Fotoğraf yükleme QR kodunuzu indirin ve baskıya hazırlayın.'],settings:['Ayarlar','Hesap, etkinlik tercihleri ve planınızı yönetin.']};
function showView(view){
  if(['overview','invite','guests','gallery','guestbook','qr','settings','profile'].includes(view))sessionStorage.setItem('lumaAdminView',view);
  document.querySelectorAll('.nav-item').forEach(x=>x.classList.toggle('active',x.dataset.view===view));
  document.getElementById('overviewView').classList.toggle('hidden',view!=='overview');
  document.getElementById('inviteEditorView').classList.toggle('hidden',view!=='invite');
  document.getElementById('guestsView').classList.toggle('hidden',view!=='guests');
  document.getElementById('galleryView').classList.toggle('hidden',view!=='gallery');
  document.getElementById('guestbookView').classList.toggle('hidden',view!=='guestbook');
  document.getElementById('qrView').classList.toggle('hidden',view!=='qr');
  document.getElementById('settingsView').classList.toggle('hidden',view!=='settings');
  document.getElementById('profileView').classList.toggle('hidden',view!=='profile');
  document.getElementById('placeholderView').classList.toggle('hidden',['overview','invite','guests','gallery','guestbook','qr','settings','profile'].includes(view));
  if(view==='guests')renderGuestTable();
  if(view==='gallery')LumaGallery.renderAdminGallery();
  if(view==='guestbook'){renderAdminMessages();refreshEventData().then(()=>{if(!document.getElementById('guestbookView').classList.contains('hidden'))renderAdminMessages()})}
  if(view==='settings')loadEventSettingsForm();
  if(view==='profile'){renderProfileEvents();if(window._lumaContacts)renderContactList();loadContacts().catch(()=>{})}
  if(view==='qr')LumaQr.render();
  if(!['overview','invite','guests','gallery','guestbook','settings','profile'].includes(view)){document.getElementById('emptyTitle').textContent=labels[view][0];document.getElementById('emptyText').textContent=labels[view][1];document.getElementById('openInvite').style.display='none'}
  setSidebarOpen(false);
}
document.querySelector('#adminSidebar .brand').addEventListener('click',event=>{if(!sessionStorage.getItem('lumaAdminJwt')||LumaConfig.publicEventToken())return;event.preventDefault();showView('overview');document.querySelector('.main').scrollTop=0;window.scrollTo(0,0)});
document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>showView(b.dataset.view)));document.getElementById('backOverview').onclick=()=>showView('overview');

const modal=document.getElementById('modal'), content=document.getElementById('modalContent');
const modalTemplates={rsvp:`<p class="invite-kicker">KATILIM BİLDİR</p><h2>Sizi aramızda görecek miyiz?</h2><p>Yanıtınız hazırlıklarımıza yardımcı olacak. Bilgileriniz yalnızca etkinlik yöneticisiyle paylaşılır.</p><form id="rsvpForm" class="form-grid"><div class="field full"><label for="rsvpName">AD SOYAD</label><input id="rsvpName" name="guestName" required maxlength="255" autocomplete="name"></div><fieldset class="field full"><legend>KATILIM DURUMU</legend><div class="choice-row"><label><input type="radio" name="status" value="attending" checked>Katılacağım</label><label><input type="radio" name="status" value="declined">Katılamayacağım</label><label><input type="radio" name="status" value="pending">Henüz emin değilim</label></div></fieldset><div class="field"><label for="rsvpPeople">KİŞİ SAYISI (SİZ DAHİL)</label><input id="rsvpPeople" name="people" type="number" min="1" max="20" step="1" value="1" required></div><div class="field"><label for="rsvpEmail">E-POSTA</label><input id="rsvpEmail" name="email" type="email" required maxlength="255" autocomplete="email"></div>${LumaDietaryConsent.fieldMarkup()}<div class="field full"><label for="rsvpNotes">EK NOT (İSTEĞE BAĞLI)</label><textarea id="rsvpNotes" name="notes" maxlength="2000" placeholder="Bize iletmek istediğiniz bir not..."></textarea></div><div class="field full" role="status" id="rsvpFeedback" aria-live="polite"></div><button class="submit-btn" type="submit">Yanıtımı Gönder</button><p class="form-notice">Yanıtınız ve bilgileriniz bu etkinliğin sahibiyle paylaşılır ve size onay e-postası göndermek için kullanılır. Ayrıntılar: <a href="/aydinlatma" target="_blank" rel="noopener">Aydınlatma Metni</a>.</p></form>`,upload:`<p class="invite-kicker">ANI PAYLAŞ</p><h2>Fotoğraflarını bizimle paylaş 💌</h2><p>Etkinlikte çektiğin fotoğrafları güvenle yükleyebilirsin. Aynı anda birden fazla fotoğraf seçebilir veya tek tek ekleyebilirsin.</p><form id="uploadForm" class="form-grid"><label class="dropzone field full"><i data-icon="upload"></i><p>Fotoğraf ekle</p><small>Birden fazla seçilebilir · JPG, PNG, WebP, HEIC · Her biri en fazla 15 MB · Büyük görseller optimize edilerek saklanır.</small><input id="fileInput" type="file" multiple accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.jpg,.jpeg,.png,.webp,.heic,.heif" hidden></label><div class="field full"><label for="uploadCaption">AÇIKLAMA (İSTEĞE BAĞLI)</label><textarea id="uploadCaption" placeholder="Bu güzel an hakkında birkaç kelime..."></textarea></div><p class="form-notice">Yüklediğiniz fotoğraflar etkinlik sahibine iletilir; sahip onaylarsa diğer misafirler de görebilir. Fotoğraflar etkinlik sahibinin belirlediği süre sonunda otomatik silinir. Fotoğraftaki kişilerin paylaşıma itirazı olmadığından emin olun. Ayrıntılar: <a href="/aydinlatma" target="_blank" rel="noopener">Aydınlatma Metni</a>.</p><button class="submit-btn">Gönder</button></form>`,message:`<p class="invite-kicker">ANI DEFTERİ</p><h2>Bize bir not bırak.</h2><p>Yıllar sonra yeniden okumaktan mutluluk duyacağımız birkaç güzel kelime...</p><form id="messageForm" class="form-grid"><div class="field full"><label for="messageName">AD SOYAD</label><input id="messageName" required autocomplete="name" placeholder="Adınız ve soyadınız"></div><div class="field full"><label for="messageText">MESAJINIZ</label><textarea id="messageText" required placeholder="Bir ömür boyu mutluluklar..." style="min-height:130px"></textarea></div><p class="form-notice">Mesajınız ve adınız etkinlik sahibine iletilir; sahip onaylarsa diğer misafirler de görebilir.</p><button class="submit-btn">Mesajı Bırak ♡</button></form>`};
modalTemplates.event=`<p class="invite-kicker">YENİ ETKİNLİK</p><h2>Yeni bir etkinlik oluştur.</h2><p>Temel bilgileri girin. Etkinlik oluşturulduğunda aktif olarak seçilecektir.</p><form id="eventForm" class="form-grid"><div class="field full"><label>ETKİNLİK ADI</label><input name="eventName" required placeholder="Örn. Düğünümüz"></div><div class="field"><label>TARİH VE SAAT</label><input name="eventDate" type="datetime-local" required></div><div class="field"><label>MEKÂN (İSTEĞE BAĞLI)</label><input name="eventVenue" placeholder="Örn. Esma Sultan Yalısı"></div><div class="field full"><label>ŞEHİR (İSTEĞE BAĞLI)</label><input name="eventCity" placeholder="Örn. İstanbul"></div><button class="submit-btn">Etkinliği Oluştur</button></form>`;
const defaultEvent={id:'',slug:'',private_token:'',name:'Etkinlik yükleniyor...',date:null,venue:'',city:''};
function eventList(){return window._lumaEvents||[]}
function isAdminPanelRoute(){return !LumaConfig.publicEventToken()}
function currentEventId(){
  if(sessionStorage.getItem('lumaAdminJwt')&&isAdminPanelRoute()){
    const events=eventList();
    const stored=sessionStorage.getItem('lumaActiveEventSlug');
    if(stored&&events.some(item=>item.id===stored))return stored;
    return events[0]?.id||'';
  }
  const publicToken=LumaConfig.publicEventToken();
  if(publicToken){const match=eventList().find(item=>item.private_token===publicToken);if(match)return match.id}
  const events=eventList();
  const stored=sessionStorage.getItem('lumaActiveEventSlug');
  if(stored&&events.some(item=>item.id===stored))return stored;
  return events[0]?.id||'';
}
function currentEventMeta(){return eventList().find(item=>item.id===currentEventId())||defaultEvent}
function currentEventToken(){
  if(sessionStorage.getItem('lumaAdminJwt')&&isAdminPanelRoute())return currentEventMeta().private_token||'';
  const publicToken=LumaConfig.publicEventToken();
  if(publicToken)return publicToken;
  return currentEventMeta().private_token||'';
}
async function switchActiveEvent(eventId,{toastMessage=''}={}){
  const events=eventList(),selected=events.find(item=>item.id===eventId);
  if(!selected)return false;
  sessionStorage.setItem('lumaActiveEventSlug',selected.id);
  await refreshEventData();
  hydrateEventUI();
  updateDashboard();
  renderGuestTable();
  if(!document.getElementById('galleryView').classList.contains('hidden'))LumaGallery.renderAdminGallery();
  if(!document.getElementById('qrView').classList.contains('hidden'))LumaQr.render();
  if(!document.getElementById('profileView').classList.contains('hidden'))renderProfile();
  toast(toastMessage||`"${selected.name}" etkinliğine geçildi.`);
  return true;
}
window.switchActiveEvent=switchActiveEvent;
window.currentEventMeta=currentEventMeta;
LumaConfig.getEventToken=currentEventToken;
let _eventsSyncPromise=null;
let eventSyncError='';
async function syncBackendEvents(){
  if(_eventsSyncPromise)return _eventsSyncPromise;
  _eventsSyncPromise=_syncBackendEventsImpl().finally(()=>{_eventsSyncPromise=null});
  return _eventsSyncPromise;
}
function clearAdminEventSession(){
  sessionStorage.removeItem('lumaActiveEventSlug');
  window._lumaEvents=[];
}
async function _syncBackendEventsImpl(){
  eventSyncError='';
  try{
    await LumaEventData.migrateLegacyEventsOnce();
    const mapped=await LumaEventData.listEvents();
    window._lumaEvents=mapped;
    if(!mapped.length){
      await LumaEventData.load('');
      sessionStorage.removeItem('lumaActiveEventSlug');
      return false;
    }
    const activeSlug=sessionStorage.getItem('lumaActiveEventSlug');
    const matched=activeSlug?mapped.find(item=>item.id===activeSlug):null;
    const active=matched||mapped[0];
    if(!matched)sessionStorage.setItem('lumaActiveEventSlug',active.id);
    await refreshEventData();
    hydrateEventUI();
    if(!document.getElementById('qrView').classList.contains('hidden'))LumaQr.render();
    return Boolean(active?.private_token);
  }catch(err){
    eventSyncError=err?.message||'Etkinlikler yüklenemedi. Bağlantınızı kontrol edip tekrar deneyin.';
    window._lumaEvents=[];
    return false;
  }
}
window.syncBackendEvents=syncBackendEvents;
async function loginBackendAdmin(email,password){
  try{
    const response=await fetch(`${LumaConfig.apiBase}/api/admin/login`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password})});
    if(response.status===401)return {ok:false,reason:'invalid'};
    if(response.status===403)return {ok:false,reason:'unverified'};
    if(response.status===429)return {ok:false,reason:'rate_limit'};
    if(!response.ok)return {ok:false,reason:'server'};
    const data=await response.json();
    sessionStorage.setItem('lumaAdminJwt',data.access_token);
    sessionStorage.setItem('lumaAdminSession',data.email||email);
    clearAdminEventSession();
    applyAdminProfile({email:data.email||email,display_name:data.display_name});
    const synced=await syncBackendEvents();
    return {ok:true,synced,profile:data};
  }catch{return {ok:false,reason:'network'}}
}
async function registerBackendAdmin(email,password,displayName){
  try{
    const payload={email,password,accept_terms:true};
    if(displayName)payload.display_name=displayName;
    const response=await fetch(`${LumaConfig.apiBase}/api/admin/register`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
    // Production: the same answer for new and existing addresses; the account opens after the e-mail link.
    if(response.status===202)return {ok:false,reason:'check_email'};
    if(response.status===409)return {ok:false,reason:'exists'};
    if(response.status===429)return {ok:false,reason:'rate_limit'};
    if(response.status===422)return {ok:false,reason:'invalid'};
    if(!response.ok)return {ok:false,reason:'server'};
    const data=await response.json();
    sessionStorage.setItem('lumaAdminJwt',data.access_token);
    sessionStorage.setItem('lumaAdminSession',data.email||email);
    clearAdminEventSession();
    applyAdminProfile({email:data.email||email,display_name:data.display_name});
    const synced=await syncBackendEvents();
    return {ok:true,synced,profile:data};
  }catch{return {ok:false,reason:'network'}}
}
async function ensureEventToken(){
  if(LumaConfig.publicEventToken())return LumaConfig.publicEventToken();
  if(!sessionStorage.getItem('lumaAdminJwt'))return currentEventToken();
  const events=eventList();
  const activeId=currentEventId();
  const active=events.find(item=>item.id===activeId);
  if(active?.private_token)return active.private_token;
  await syncBackendEvents();
  return currentEventToken();
}
window.ensureEventToken=ensureEventToken;
function scopedKey(base,id=currentEventId()){return `${base}:${id}`}
const emptyData={guests:[],uploads:0,messages:[],activities:[]};
function readData(){const data=LumaEventData.getData();data.uploads=readData._uploads||0;return {...emptyData,...data}}
async function refreshActivities(){const token=currentEventToken();if(!token||!sessionStorage.getItem('lumaAdminJwt'))return;await LumaEventData.fetchActivities(token);updateDashboard()}
async function refreshEventData(){
  const token=currentEventToken()||LumaConfig.publicEventToken();
  const admin=Boolean(sessionStorage.getItem('lumaAdminJwt'))&&isAdminPanelRoute();
  const loaded=await LumaEventData.load(token,{admin});
  if(loaded&&token&&admin){
    try{
      const preview=await fetch(`${LumaConfig.apiBase}/api/admin/events/${encodeURIComponent(token)}/access-preview`,{method:'POST',headers:LumaConfig.adminAuthHeaders()});
      if(!preview.ok)throw new Error();
    }catch{LumaEventData.loadErrors.push('Misafir önizlemesi için erişim açılamadı. Lütfen tekrar deneyin.')}
  }
  const feedback=document.getElementById('dataLoadFeedback');if(feedback){feedback.textContent=LumaEventData.lastError||LumaEventData.loadErrors.join(' ');feedback.classList.toggle('hidden',!feedback.textContent)}
  return loaded;
}
window.refreshEventData=refreshEventData;
async function refreshGuestViews(){
  await refreshEventData();
  await syncPhotoCount();
  updateDashboard();
  renderGuestTable();
}
window.refreshGuestViews=refreshGuestViews;
async function syncPhotoCounts(){
  const token=currentEventToken()||LumaConfig.publicEventToken();
  if(!token)return readData._uploads||0;
  const isAdmin=Boolean(sessionStorage.getItem('lumaAdminJwt'))&&isAdminPanelRoute();
  try{
    if(isAdmin){
      const all=await LumaGallery.fetchPhotos(token,{admin:true});
      readData._uploads=all.length;
      readData._approvedUploads=all.filter(item=>item.status==='approved').length;
    }else{
      const approved=await LumaGallery.fetchPhotos(token,{admin:false});
      readData._approvedUploads=approved.length;
      readData._uploads=approved.length;
    }
    return readData._uploads;
  }catch{return readData._uploads||0}
}
async function syncPhotoCount(){return syncPhotoCounts()}
async function refreshPublicMemories(){
  await syncPhotoCounts();
  const token=currentEventToken()||LumaConfig.publicEventToken();
  if(token)await LumaGallery.renderPublicCollage(token);
  if(token&&!sessionStorage.getItem('lumaAdminJwt'))showSlideshowLink(token);
  applyUploadVisibility();
  updateDashboard();
}
function applyUploadVisibility(){
  const expired=LumaEventData.memoriesExpired(),notice=document.getElementById('memoryPolicyNotice');
  const albumPublic=(LumaEventData.cache.event||currentEventMeta()).album_public!==false;
  document.querySelectorAll('[data-modal="message"]').forEach(button=>button.classList.toggle('hidden',expired));
  if(notice){notice.textContent=expired?'Bu etkinliğin anı saklama süresi doldu.':!albumPublic?'Paylaşılan fotoğrafları yalnızca etkinlik sahibi görebilir.':'';notice.classList.toggle('hidden',!notice.textContent)}
  const enabled=LumaEventData.uploadsEnabled()&&currentEventMeta().uploads_enabled!==false;
  document.querySelectorAll('[data-upload-action]').forEach(button=>{
    button.classList.toggle('hidden',!enabled);
    button.disabled=!enabled;
  });
  const note=document.getElementById('uploadDisabledNote');
  if(note)note.classList.toggle('hidden',enabled);
}
function updateDashboard(){
  const data=readData(),groups={attending:0,declined:0,pending:0};
  data.guests.forEach(item=>groups[item.status]+=item.people||1);
  const total=groups.attending+groups.declined+groups.pending,percent=value=>total?Math.round(value/total*100):0,messageCount=data.messages.length;
  const adminPhotoCount=data.uploads,publicPhotoCount=readData._approvedUploads??adminPhotoCount;
  const adminMemories=adminPhotoCount+messageCount,publicMemories=publicPhotoCount+approvedMessageCount(data.messages);
  document.getElementById('totalGuestsStat').textContent=total;document.getElementById('attendingStat').textContent=groups.attending;document.getElementById('pendingStat').textContent=groups.pending;document.getElementById('memoriesStat').textContent=adminMemories;
  document.getElementById('totalGuestsNote').textContent=total?'Katılım formuna kaydedilen kişi sayısı':'Henüz davetli kaydı yok';document.getElementById('attendingNote').textContent=total?`Kayıtlı kişilerin %${percent(groups.attending)}'i`:'Henüz katılım yanıtı yok';document.getElementById('memoriesNote').textContent=adminMemories?`${adminPhotoCount} dosya · ${messageCount} mesaj`:'Henüz anı paylaşılmadı';
  document.getElementById('guestNavCount').textContent=total;document.getElementById('galleryNavCount').textContent=adminPhotoCount;document.getElementById('guestbookNavCount').textContent=messageCount;document.getElementById('publicMemoryCount').textContent=publicMemories;document.getElementById('albumSummary').textContent=adminPhotoCount?`${adminPhotoCount} gerçek dosya kaydı`:'Henüz yükleme yok';
  document.getElementById('rsvpTotalLabel').textContent=`Toplam ${total} kayıtlı kişi`;document.getElementById('totalPeopleLabel').textContent=`${total} kişi`;document.getElementById('companionLabel').textContent=total?'Katılım formlarındaki kişi sayısı dahil':'Kayıtlı refakatçi yok';document.getElementById('rsvpPercent').textContent=`${percent(groups.attending)}%`;
  [['Attending','attending'],['Declined','declined'],['Pending','pending']].forEach(([id,key])=>{document.getElementById(`legend${id}`).textContent=groups[key];document.getElementById(`legend${id}Percent`).textContent=`${percent(groups[key])}%`});
  const donut=document.getElementById('rsvpDonut'),a=percent(groups.attending),d=percent(groups.declined);donut.style.background=`conic-gradient(#628d72 0 ${a}%,#ae6d70 ${a}% ${a+d}%,#d5ae74 ${a+d}% 100%)`;donut.setAttribute('aria-label',`Yüzde ${a} katılım`);
  const list=document.getElementById('activityList');list.innerHTML=data.activities.length?data.activities.map(item=>`<div class="activity"><span class="activity-icon green"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor">${icons[item.kind]||icons.check}</svg></span><div><p>${escapeHtml(item.text)}</p><small>${trDate(new Date(item.created_at||item.time),{dateStyle:'short',timeStyle:'short'})}</small></div></div>`).join(''):'<div class="activity-empty">Henüz gerçek bir etkinlik hareketi yok.</div>';
  updateStorageCard();
}
function formatBytes(bytes){if(!bytes)return '0 KB';const units=['B','KB','MB','GB','TB'],index=Math.min(Math.floor(Math.log(bytes)/Math.log(1024)),units.length-1),value=bytes/1024**index;return `${value.toLocaleString('tr-TR',{maximumFractionDigits:index>1?2:0})} ${units[index]}`}
async function updateStorageCard(){
  const label=document.getElementById('storageUsageLabel'),bar=document.getElementById('storageProgress');try{let usage=0,quota=0;if(navigator.storage?.estimate){const estimate=await navigator.storage.estimate();usage=estimate.usage||0;quota=estimate.quota||0}label.textContent=quota?`${formatBytes(usage)} / ${formatBytes(quota)} kullanılıyor`:`${formatBytes(usage)} uygulama verisi`;bar.style.width=`${quota?Math.min(100,usage/quota*100):0}%`}catch{label.textContent='Depolama bilgisi alınamadı';bar.style.width='0%'}
}
let activeGuestFilter='all';
const statusLabels={attending:'Gelecek',declined:'Gelmeyecek',pending:'Cevap bekleniyor'};
const messageStatusLabels={pending:'Onay bekliyor',approved:'Yayında',hidden:'Gizli'};
function approvedMessageCount(messages){return messages.filter(item=>!item.status||item.status==='approved').length}
function normalizedEmail(value){return value.trim().toLocaleLowerCase('tr-TR')}
function renderGuestTable(){
  const data=readData(),query=(document.getElementById('guestSearchInput').value||'').trim().toLocaleLowerCase('tr-TR');
  const personal=currentEventMeta().invite_mode==='personal';
  const counts={all:data.guests.length,attending:0,declined:0,pending:0,external:0,unopened:0};data.guests.forEach(g=>{counts[g.status]++;if(g.source==='external')counts.external++;if(LumaInviteSender.needsReminder(g))counts.unopened++});
  ['All','Attending','Declined','Pending','External','Unopened'].forEach(key=>{const el=document.getElementById(`filter${key}Count`);if(el)el.textContent=counts[key.toLowerCase()]});
  document.querySelector('#guestFilters [data-filter="unopened"]')?.classList.toggle('hidden',!personal);document.querySelectorAll('.invite-col').forEach(el=>el.classList.toggle('hidden',!personal));
  if(!personal&&activeGuestFilter==='unopened')activeGuestFilter='all';
  const visible=data.guests.filter(g=>(activeGuestFilter==='all'||g.status===activeGuestFilter||activeGuestFilter==='external'&&g.source==='external'||activeGuestFilter==='unopened'&&LumaInviteSender.needsReminder(g))&&(!query||`${g.name} ${g.email} ${g.phone||''} ${g.group_name||''} ${g.table_name||''}`.toLocaleLowerCase('tr-TR').includes(query)));
  const body=document.getElementById('guestTableBody'),empty=document.getElementById('guestEmptyState');body.innerHTML=visible.map(g=>`<tr><td><div class="guest-identity"><strong>${escapeHtml(g.name)}</strong><small>${escapeHtml(g.email)}</small>${g.phone?`<small>${escapeHtml(g.phone)}</small>`:''}${g.dietary_requirements?`<small>Beslenme: ${escapeHtml(g.dietary_requirements)}</small>`:''}${g.notes?`<small>Not: ${escapeHtml(g.notes)}</small>`:''}</div></td><td>${escapeHtml(g.group_name||'—')}<br><small>${escapeHtml(g.table_name||'—')}</small></td><td><span class="status-badge status-${g.status}">${statusLabels[g.status]}</span></td><td class="invite-col${personal?'':' hidden'}">${LumaInviteSender.badge(g,escapeHtml)}</td><td><span class="source-badge source-${g.source}">${g.source==='external'?'Davet linkinden':'Yönetici ekledi'}</span></td><td>${g.people||1}</td><td><div class="guest-row-actions">${personal?`<button type="button" class="guest-edit guest-whatsapp" data-whatsapp="${g.id}" title="${g.phone?'WhatsApp ile gönder':'WhatsApp açılır, kişiyi siz seçersiniz'}">WhatsApp</button>`:''}<button type="button" class="guest-edit" data-rsvp-link="${g.id}">Kişisel link${currentEventMeta().invite_mode==='personal'&&g.device_count?` · ${g.device_count} cihaz`:''}</button><button type="button" class="guest-edit" data-edit-guest="${g.id}">Düzenle</button><button type="button" class="guest-delete" data-delete-guest="${g.id}" aria-label="Misafiri sil">×</button></div></td></tr>`).join('');empty.classList.toggle('hidden',visible.length>0);
  body.querySelectorAll('[data-whatsapp]').forEach(button=>button.onclick=()=>sendInviteWhatsApp(readData().guests.find(g=>g.id===button.dataset.whatsapp)));
  body.querySelectorAll('[data-rsvp-link]').forEach(button=>button.onclick=()=>openRsvpLink(readData().guests.find(g=>g.id===button.dataset.rsvpLink)));
  body.querySelectorAll('[data-edit-guest]').forEach(button=>button.onclick=()=>openGuestEditor(readData().guests.find(guest=>guest.id===button.dataset.editGuest)));
  body.querySelectorAll('[data-delete-guest]').forEach(button=>button.onclick=async()=>{try{await LumaEventData.deleteGuest(currentEventToken(),button.dataset.deleteGuest);await refreshGuestViews();toast('Misafir listeden kaldırıldı.')}catch{toast('Misafir silinemedi.')}});
}
function openGuestEditor(guest){
  if(!guest)return;
  document.querySelector('.modal-card').classList.remove('media-viewer-card');delete modal.dataset.viewer;
  content.innerHTML=`<p class="invite-kicker">MİSAFİR DÜZENLE</p><h2 id="guestEditTitle">Misafir</h2><p>Katılım durumunu, kişi sayısını veya iletişim bilgilerini güncelleyin.</p><form id="guestEditForm" class="form-grid"><div class="field full"><label for="edit-guestName">AD SOYAD</label><input id="edit-guestName" name="guestName" required></div><div class="field full"><label for="edit-guestEmail">E-POSTA</label><input id="edit-guestEmail" name="guestEmail" type="email" required></div><div class="field"><label for="edit-guestStatus">DURUM</label><select id="edit-guestStatus" name="guestStatus"><option value="attending">Gelecek</option><option value="declined">Gelmeyecek</option><option value="pending">Cevap bekleniyor</option></select></div><div class="field"><label for="edit-guestPeople">KİŞİ SAYISI</label><input id="edit-guestPeople" name="guestPeople" type="number" min="1" max="20" required></div><div class="field full"><label for="guestDietary">BESLENME GEREKSİNİMLERİ</label><textarea id="guestDietary" name="dietary_requirements" maxlength="1000" aria-describedby="guestDietaryNote"></textarea><small class="field-hint" id="guestDietaryNote">${LumaDietaryConsent.plannerNote}</small></div><div class="field full"><label for="guestNotes">EK NOT</label><textarea id="guestNotes" name="notes" maxlength="2000"></textarea></div><button class="submit-btn" type="submit">Kaydet</button></form>`;
  document.getElementById('guestEditTitle').textContent=guest.name;
  const form=document.getElementById('guestEditForm');
  const dietary=form.elements.dietary_requirements.closest('.field');
  const seating=document.createElement('div');seating.className='field full';seating.innerHTML='<label>GRUP / MASA</label><div class="form-grid"><input name="group_name" maxlength="255" placeholder="Grup"><input name="table_name" maxlength="255" placeholder="Masa"></div>';dietary.before(seating);
  const phoneField=document.createElement('div');phoneField.className='field full';phoneField.innerHTML='<label for="edit-guestPhone">TELEFON (WHATSAPP İÇİN, İSTEĞE BAĞLI)</label><input id="edit-guestPhone" name="phone" type="tel" inputmode="tel" maxlength="32" placeholder="0532 123 45 67" autocomplete="tel">';seating.before(phoneField);
  form.guestName.value=guest.name;
  form.guestEmail.value=guest.email;
  form.guestStatus.value=guest.status;
  form.guestPeople.value=guest.people||1;
  form.elements.dietary_requirements.value=guest.dietary_requirements||"";
  form.elements.notes.value=guest.notes||"";
  form.elements.group_name.value=guest.group_name||"";form.elements.table_name.value=guest.table_name||"";form.elements.phone.value=guest.phone||"";
  modal.classList.remove('hidden');
  form.onsubmit=async e=>{
    e.preventDefault();
    const form=e.currentTarget;
    const token=currentEventToken();
    if(!token){toast('Etkinlik seçilmedi.');return}
    try{
      await LumaEventData.updateGuest(token,guest.id,{
        name:form.guestName.value.trim(),
        email:normalizedEmail(form.guestEmail.value),
        status:form.guestStatus.value,
        people:Number(form.guestPeople.value),
        dietary_requirements:form.elements.dietary_requirements.value.trim(),
        notes:form.elements.notes.value.trim(),
        group_name:form.elements.group_name.value.trim(),
        table_name:form.elements.table_name.value.trim(),
        phone:form.elements.phone.value.trim(),
      });
      await refreshGuestViews();
      modal.classList.add('hidden');
      toast('Misafir bilgileri güncellendi.');
    }catch(err){toast(err?.message||'Misafir güncellenemedi.')}
  };
}
function loadEventSettingsForm(){
  const meta=currentEventMeta();
  const nameEl=document.getElementById('eventSettingsName');
  const activeEl=document.getElementById('eventSettingsActive');
  const uploadsEl=document.getElementById('eventSettingsUploads');
  const slugEl=document.getElementById('eventSettingsSlug');
  if(!nameEl||!meta?.private_token)return;
  nameEl.textContent=meta.name||'Etkinlik';
  activeEl.checked=meta.is_active!==false;
  uploadsEl.checked=meta.uploads_enabled!==false;
  document.getElementById('eventSettingsAlbumPublic').checked=meta.album_public!==false;
  document.getElementById('eventSettingsRetentionEnabled').checked=Boolean(meta.memory_delete_at);
  document.getElementById('eventSettingsRetentionDate').value=meta.memory_delete_at?LumaDates.toLocalInput(meta.memory_delete_at):'';
  document.getElementById('eventSettingsRetentionConfirm').checked=false;
  document.getElementById('eventSettingsAccessCode').value='';
  document.getElementById('eventSettingsRemoveCode').checked=false;
  const inviteMode=meta.invite_mode||'open';document.querySelectorAll('input[name="eventInviteMode"]').forEach(input=>{input.checked=input.value===inviteMode});document.getElementById('eventSettingsResetUploadKey').checked=false;document.getElementById('eventInviteModeStatus').textContent=inviteMode==='personal'?'Misafirlerin bağlantılarını Misafirler sayfasında her misafirin "Kişisel link" düğmesinden alın.':'Herkese açık bağlantı Misafirler sayfasındaki "Davet bağlantısını kopyala" düğmesinde.';
  document.getElementById('eventAccessCodeStatus').textContent=meta.access_code_enabled?'Erişim kodu etkin. Yeni kod, önceki erişimleri kapatır.':'Erişim kodu kapalı.';
  ensureAdvancedEventSettings();
  document.getElementById('eventSettingsPublishAt').value=meta.publish_at?LumaDates.toLocalInput(meta.publish_at):'';
  document.getElementById('eventSettingsReminderAt').value=meta.rsvp_reminder_at?LumaDates.toLocalInput(meta.rsvp_reminder_at):'';
  document.getElementById('eventReminderStatus').textContent=meta.rsvp_reminder_sent_at?'Hatırlatma gönderildi.':'Yalnızca henüz yanıt vermeyen misafirlere gönderilir.';
  slugEl.value=meta.slug||meta.id||'';
  renderEventTeam();
}
function ensureAdvancedEventSettings(){
  const form=document.getElementById('eventSettingsForm');if(document.getElementById('eventSettingsPublishAt'))return;
  const wrap=document.createElement('div');wrap.className='advanced-event-settings';wrap.innerHTML='<label><span>YAYIN TARİHİ (İSTEĞE BAĞLI)</span><input id="eventSettingsPublishAt" type="datetime-local"></label><p>Boşsa hemen yayınlanır.</p><label><span>RSVP HATIRLATMA TARİHİ (İSTEĞE BAĞLI)</span><input id="eventSettingsReminderAt" type="datetime-local"></label><p id="eventReminderStatus"></p>';form.querySelector('button[type="submit"]').before(wrap);
  const card=document.createElement('section');card.className='settings-card';card.id='eventTeamCard';card.innerHTML='<h2>Etkinlik ekibi</h2><p>Sahip, düzenleyici ve yalnızca görüntüleyen rollerini yönetin.</p><form id="eventTeamForm" class="contact-form"><label><span>YÖNETİCİ E-POSTASI</span><input id="eventTeamEmail" type="email" required></label><label><span>ROL</span><select id="eventTeamRole"><option value="editor">Düzenleyici</option><option value="viewer">Görüntüleyen</option></select></label><button class="create-btn" type="submit">Ekibe Ekle</button></form><div id="eventTeamList" class="contact-list"></div>';
  {const grid=document.querySelector('#settingsView .settings-grid');grid.insertBefore(card,grid.querySelector('.account-export-card'))};card.querySelector('form').onsubmit=async e=>{e.preventDefault();try{await LumaEventData.addMember(currentEventToken(),{email:document.getElementById('eventTeamEmail').value.trim(),role:document.getElementById('eventTeamRole').value});e.currentTarget.reset();await renderEventTeam();toast('Ekip üyesi eklendi.')}catch(err){toast(err.message)}};
}
async function renderEventTeam(){const list=document.getElementById('eventTeamList');if(!list)return;const meta=currentEventMeta();try{const members=await LumaEventData.listMembers(currentEventToken());list.innerHTML=members.map(m=>`<div class="contact-row"><div><strong>${escapeHtml(m.display_name||m.email)}</strong><small>${escapeHtml(m.email)} · ${m.role==='owner'?'Sahip':m.role==='editor'?'Düzenleyici':'Görüntüleyen'}</small></div>${m.role!=='owner'&&meta.role==='owner'?`<button type="button" data-remove-member="${m.id}">Kaldır</button>`:''}</div>`).join('');list.querySelectorAll('[data-remove-member]').forEach(b=>b.onclick=async()=>{await LumaEventData.removeMember(currentEventToken(),b.dataset.removeMember);await renderEventTeam()});document.getElementById('eventTeamForm').classList.toggle('hidden',meta.role!=='owner')}catch{list.textContent='Ekip bilgileri yüklenemedi.'}}
function formatIcsDate(date){
  return date.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z');
}
function escapeIcsText(value){
  return String(value||'').replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;');
}
function downloadCalendarEvent(){
  const inv=LumaEventData.cache.invitation;
  const meta=currentEventMeta();
  const raw=inv?.event_date||meta.date;
  if(!raw){toast('Etkinlik tarihi ayarlanmamış. Davetiye editöründen tarih ekleyin.');return}
  const start=LumaDates.parse(raw);
  if(Number.isNaN(start.getTime())){toast('Geçerli bir etkinlik tarihi bulunamadı.');return}
  const end=new Date(start.getTime()+3*3600000);
  const title=inv?.name||meta.name||'Etkinlik';
  const venue=inv?.venue||meta.venue||'';
  const city=inv?.city||meta.city||'';
  const location=[venue,city].filter(Boolean).join(', ');
  const token=currentEventToken()||LumaConfig.publicEventToken();
  const description=token?`Davetiye: ${LumaConfig.inviteUrl(token)}`:'';
  const uid=`luma-${meta.slug||meta.id||'event'}-${start.getTime()}@luma.planner`;
  const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Luma Planner//TR','CALSCALE:GREGORIAN','METHOD:PUBLISH','BEGIN:VEVENT',`UID:${uid}`,`DTSTAMP:${formatIcsDate(new Date())}`,`DTSTART:${formatIcsDate(start)}`,`DTEND:${formatIcsDate(end)}`,`SUMMARY:${escapeIcsText(title)}`,location?`LOCATION:${escapeIcsText(location)}`:null,description?`DESCRIPTION:${escapeIcsText(description)}`:null,'END:VEVENT','END:VCALENDAR'].filter(Boolean).join('\r\n');
  const blob=new Blob([ics],{type:'text/calendar;charset=utf-8'});
  const url=URL.createObjectURL(blob);
  const link=document.createElement('a');
  link.href=url;
  link.download=`${(meta.slug||'etkinlik').replace(/[^a-z0-9-]+/gi,'-')}.ics`;
  link.click();
  URL.revokeObjectURL(url);
  toast('Takvim dosyası indirildi.');
}
document.getElementById('addGuestForm').onsubmit=async e=>{e.preventDefault();const form=e.currentTarget;const name=document.getElementById('guestNameInput').value.trim(),email=normalizedEmail(document.getElementById('guestEmailInput').value);const token=await ensureEventToken();if(!token){toast('Misafir eklemek için önce giriş yapın ve üstten bir etkinlik seçin.');return}try{await LumaEventData.createGuest(token,{name,email,status:'pending',people:1,source:'admin',group_name:document.getElementById('guestGroupInput').value.trim(),table_name:document.getElementById('guestTableInput').value.trim(),phone:document.getElementById('guestPhoneInput').value.trim()});form.reset();await refreshGuestViews();await refreshActivities();toast('Misafir eklendi ve cevap bekleniyor listesine alındı.')}catch(err){toast(err.message||'Misafir eklenemedi.')}};
document.querySelectorAll('#guestFilters [data-filter]').forEach(button=>button.onclick=()=>{activeGuestFilter=button.dataset.filter;document.querySelectorAll('#guestFilters button').forEach(x=>x.classList.toggle('active',x===button));renderGuestTable()});
document.getElementById('guestSearchInput').addEventListener('input',renderGuestTable);
document.getElementById('storyImageBtn').onclick=async()=>{if(!currentEventToken()){toast('Önce bir etkinlik seçin.');return}if(!LumaEventData.cache.invitation)await refreshEventData().catch(()=>{});const inv=LumaEventData.cache.invitation;if(!inv?.name){toast('Önce davetiyenizi kaydedin; görsel kayıtlı davetiyeden hazırlanır.');return}LumaStoryImage.open(inv)};
document.getElementById('copyInviteLinkBtn').onclick=async()=>{if(currentEventMeta().invite_mode==='personal'){toast('Bu davetiye kişiye özel: her misafirin bağlantısını listedeki "Kişisel link" düğmesinden kopyalayın.');return}const link=LumaConfig.inviteUrl(currentEventToken());try{await navigator.clipboard.writeText(link);toast('Bu etkinliğe özel davet bağlantısı kopyalandı.')}catch{window.prompt('Etkinliğe özel davet bağlantısını kopyalayın:',link)}};
window.onGalleryPhotoDeleted=async()=>{LumaGallery.forgetPhotos();readData._uploads=Math.max(0,(readData._uploads||0)-1);readData._approvedUploads=Math.max(0,(readData._approvedUploads||0)-1);updateDashboard();if(!invitation.classList.contains('hidden'))await LumaGallery.renderPublicCollage(currentEventToken()||LumaConfig.publicEventToken())};
window.onGalleryPhotoUpdated=async()=>{LumaGallery.forgetPhotos();await syncPhotoCounts();updateDashboard();if(!invitation.classList.contains('hidden'))await LumaGallery.renderPublicCollage(currentEventToken()||LumaConfig.publicEventToken())};
function openMessageDetail(id){const item=readData().messages.find(message=>message.id===id);if(!item)return;document.querySelector('.modal-card').classList.remove('media-viewer-card');delete modal.dataset.viewer;content.innerHTML=`<div class="message-detail"><div class="message-detail-mark">“</div><blockquote>${escapeHtml(item.message)}</blockquote><div class="message-detail-meta"><strong>${escapeHtml(item.name)}</strong><small>${trDate(new Date(item.created_at||item.createdAt),{dateStyle:'long',timeStyle:'short'})}</small></div></div>`;modal.classList.remove('hidden')}
function renderAdminMessages(){
  const data=readData(),list=document.getElementById('adminMessageList'),empty=document.getElementById('adminMessageEmpty');
  list.innerHTML=data.messages.slice().reverse().map(item=>{
    const status=item.status||'approved';
    return `<article class="admin-message-card" data-view-message="${item.id}" tabindex="0" role="button" aria-label="${escapeHtml(item.name)} tarafından bırakılan mesajı aç"><blockquote>“${escapeHtml(item.message)}”</blockquote><div class="admin-message-meta"><div><strong>${escapeHtml(item.name)}</strong><small><span class="photo-status-badge status-${escapeHtml(status)}">${messageStatusLabels[status]||status}</span> · ${trDate(new Date(item.created_at||item.createdAt),{dateStyle:'short',timeStyle:'short'})}</small></div><div class="message-actions">${status!=='approved'?`<button type="button" class="photo-action approve" data-approve-message="${item.id}">Onayla</button>`:''}${status!=='hidden'?`<button type="button" class="photo-action hide" data-hide-message="${item.id}">Gizle</button>`:''}<button type="button" class="manager-delete" data-delete-message="${item.id}">Sil</button></div></div></article>`;
  }).join('');
  empty.classList.toggle('hidden',data.messages.length>0);
  list.querySelectorAll('[data-view-message]').forEach(card=>{card.onclick=e=>{if(e.target.closest('button'))return;openMessageDetail(card.dataset.viewMessage)};card.onkeydown=e=>{if(e.target===card&&(e.key==='Enter'||e.key===' ')){e.preventDefault();openMessageDetail(card.dataset.viewMessage)}}});
  list.querySelectorAll('[data-approve-message]').forEach(button=>button.onclick=async e=>{e.stopPropagation();try{await LumaEventData.updateMessage(currentEventToken(),button.dataset.approveMessage,{status:'approved'});await refreshEventData();await refreshPublicMemories();renderAdminMessages();toast('Mesaj onaylandı.')}catch{toast('Mesaj onaylanamadı.')}});
  list.querySelectorAll('[data-hide-message]').forEach(button=>button.onclick=async e=>{e.stopPropagation();try{await LumaEventData.updateMessage(currentEventToken(),button.dataset.hideMessage,{status:'hidden'});await refreshEventData();await refreshPublicMemories();renderAdminMessages();toast('Mesaj gizlendi.')}catch{toast('Mesaj gizlenemedi.')}});
  list.querySelectorAll('[data-delete-message]').forEach(button=>button.onclick=e=>{e.stopPropagation();const item=readData().messages.find(message=>message.id===button.dataset.deleteMessage);LumaGallery.openDeleteConfirmation('Mesaj silinsin mi?',`${item?.name||'Bu misafir'} tarafından bırakılan mesaj kalıcı olarak kaldırılacak.`,async()=>{try{await LumaEventData.deleteMessage(currentEventToken(),button.dataset.deleteMessage);await refreshPublicMemories();renderAdminMessages();toast('Mesaj anı defterinden silindi.')}catch{toast('Mesaj silinemedi.')}})});
}
function openGuestUploadEntry(){
  if(!LumaConfig.publicEventToken()||!LumaConfig.shouldOpenUploadModal())return;
  if(!LumaEventData.uploadsEnabled()){toast('Bu etkinlik için fotoğraf yükleme kapalı.');document.getElementById('closeInvite')?.classList.add('hidden');loadSavedMusic().finally(()=>openInvitation());return}
  document.getElementById('authScreen')?.classList.add('hidden');
  document.getElementById('dashboard')?.classList.add('hidden');
  document.getElementById('closeInvite')?.classList.add('hidden');
  document.body.classList.add('guest-upload-entry');
  document.body.style.overflow='hidden';
  openModal('upload');
}
function openModal(type){
  if(isGuestDraft()&&!invitation.classList.contains('hidden')&&type!=='event')return;
  if(type==='upload'&&!LumaEventData.uploadsEnabled()){toast('Bu etkinlik için fotoğraf yükleme kapalı.');return}
  document.querySelector('.modal-card').classList.remove('media-viewer-card');delete modal.dataset.viewer;content.innerHTML=modalTemplates[type];content.querySelectorAll('[data-icon]').forEach(el=>{el.outerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">${icons[el.dataset.icon]}</svg>`});modal.classList.remove('hidden');
  const form=content.querySelector('form');if(type==='rsvp'){const email=form.querySelector('input[type="email"]');email.required=true;email.value=LumaRsvpAccess.email();email.previousElementSibling.textContent='E-POSTA';const linkGuest=LumaGuestAccess.guest;if(linkGuest){form.elements.guestName.value=linkGuest.name||'';email.value=linkGuest.email||'';email.readOnly=true;email.title='Davetiye bu e-posta adresine özeldir.';if(linkGuest.people)form.elements.people.value=linkGuest.people}}
  if(type==='event')form.querySelector('[name="eventDate"]').value=LumaDates.toLocalInput(new Date(Date.now()+30*864e5));
  if(type==='upload'){
    form.insertAdjacentHTML('afterbegin','<div class="field full"><label>AD SOYAD</label><input name="uploaderName" required placeholder="Adınız ve soyadınız"></div>');
    LumaUpload.bindUploadForm(form,async(result,uploaderName)=>{if(sessionStorage.getItem('lumaAdminJwt')){readData._uploads=(readData._uploads||0)+result.uploaded.length;await refreshEventData();await refreshActivities()}else{toast('Fotoğraflarınız alındı. Onaylandıktan sonra davetiyede görünecek.')}updateDashboard();renderGuestTable()});
  }
  if(form&&type!=='upload')form.onsubmit=async e=>{e.preventDefault();const data=readData();const token=currentEventToken()||LumaConfig.publicEventToken();
    if(type==='event'){
      const value=name=>form.querySelector(`[name="${name}"]`).value.trim(),eventName=value('eventName');
      if(!sessionStorage.getItem('lumaAdminJwt')){toast('Oturum bulunamadı. Lütfen tekrar giriş yapın.');logout();return}
      const dateRaw=value('eventDate'),parsed=dateRaw?new Date(dateRaw):null;
      if(!parsed||Number.isNaN(parsed.getTime())){toast('Geçerli bir tarih seçin.');return}
      const submitBtn=form.querySelector('.submit-btn');
      if(submitBtn){submitBtn.disabled=true;submitBtn.textContent='Oluşturuluyor...'}
      try{
        const created=await LumaEventData.createEvent({name:eventName,event_date:parsed.toISOString(),venue:value('eventVenue'),city:value('eventCity')});
        sessionStorage.setItem('lumaActiveEventSlug',created.id);
        window._lumaEvents=await LumaEventData.listEvents();
        await refreshEventData();
        hydrateEventUI();
        modal.classList.add('hidden');
        toast('Yeni etkinlik oluşturuldu ve aktif edildi.');
        updateDashboard();
        renderGuestTable();
      }catch(err){
        const msg=err?.message||'Etkinlik oluşturulamadı.';
        toast(msg);
        if(msg.includes('Oturum'))logout();
      }finally{if(submitBtn){submitBtn.disabled=false;submitBtn.textContent='Etkinliği Oluştur'}}
      return;
    }else if(type==='rsvp'){
      const values=new FormData(form),button=form.querySelector('.submit-btn'),feedback=form.querySelector('#rsvpFeedback');
      if(button.disabled)return;
      const payload={name:String(values.get('guestName')).trim(),email:normalizedEmail(values.get('email')),status:values.get('status'),people:Number(values.get('people')),...LumaDietaryConsent.payload(values.get('dietary_requirements'),values.get('dietary_consent')==='yes'),notes:String(values.get('notes')).trim()};
      const dietaryTyped=String(values.get('dietary_requirements')||''),dietaryConsented=values.get('dietary_consent')==='yes';
      if(!payload.name){feedback.textContent='Lütfen adınızı ve soyadınızı girin.';return}
      if(!token){feedback.textContent='Davetiye bağlantısı bulunamadı.';return}
      button.disabled=true;button.textContent='Gönderiliyor...';feedback.textContent='';
      try{
        const receipt=await LumaEventData.submitRsvp(token,payload);
        feedback.textContent='Katılım yanıtınız kaydedildi. Teşekkür ederiz!'+(LumaDietaryConsent.wasDropped(dietaryTyped,dietaryConsented,receipt)?' '+LumaDietaryConsent.droppedText:'');
        button.textContent='Yanıt kaydedildi';
        form.querySelectorAll('input,textarea').forEach(input=>input.disabled=true);
        if(receipt.edit_token)LumaRsvpAccess.showLink(feedback,token,payload.email,receipt.edit_token);
        if(sessionStorage.getItem('lumaAdminJwt')){refreshGuestViews().catch(()=>{});refreshActivities().catch(()=>{})}
      }catch(err){feedback.textContent=err.message||'Katılım yanıtı gönderilemedi. Lütfen tekrar deneyin.';button.disabled=false;button.textContent='Yanıtımı Gönder'}
      return;
    }else{
      const name=form.querySelector('input[required]').value.trim(),message=form.querySelector('textarea[required]').value.trim();
      try{await LumaEventData.submitMessage(token,{name,message});if(sessionStorage.getItem('lumaAdminJwt')){await refreshEventData();await refreshActivities();await refreshPublicMemories()}else{await refreshPublicMemories()}updateDashboard();modal.classList.add('hidden');toast(sessionStorage.getItem('lumaAdminJwt')?'Mesaj anı defterine eklendi.':'Mesajınız alındı. Onaylandıktan sonra davetiyede görünecek.')}catch(err){toast(err.message||'Mesaj gönderilemedi.')}
      return;
    }
    if(type!=='event'){updateDashboard();renderGuestTable()}modal.classList.add('hidden');
  }
}
window.closeModal=function(){const wasMediaViewer=modal.dataset.viewer==='media';modal.classList.add('hidden');document.querySelector('.modal-card').classList.remove('media-viewer-card','slideshow-editor-card');delete modal.dataset.viewer;if(wasMediaViewer&&!document.getElementById('galleryView').classList.contains('hidden'))LumaGallery.renderAdminGallery()};
const GUEST_DRAFT_MEMORY_NOTE='Bu bir deneme: anı eklemek için önce kayıt olup davetiyenizi kaydedin. Sonra misafirleriniz bu bölümden fotoğraf ve mesaj bırakabilir.';
document.querySelectorAll('[data-modal]').forEach(b=>b.onclick=()=>{if(isGuestDraft()&&b.closest('#memories')){toast(GUEST_DRAFT_MEMORY_NOTE);return}openModal(b.dataset.modal)});document.querySelectorAll('[data-close-modal]').forEach(b=>b.onclick=closeModal);
document.querySelectorAll('[data-new-event]').forEach(button=>button.onclick=()=>{setSidebarOpen(false);openModal('event')});
function adminAccount(){return sessionStorage.getItem('lumaAdminSession')?{email:sessionStorage.getItem('lumaAdminSession')}:null}
function formatNameFromEmail(email){if(!email)return 'Yönetici';const local=email.split('@')[0].replace(/[._-]+/g,' ').trim();if(!local)return 'Yönetici';return local.split(/\s+/).map(part=>part.charAt(0).toLocaleUpperCase('tr-TR')+part.slice(1).toLocaleLowerCase('tr-TR')).join(' ')}
function adminInitials(name){const parts=String(name||'').trim().split(/\s+/).filter(Boolean);if(parts.length>=2)return (parts[0][0]+parts[1][0]).toLocaleUpperCase('tr-TR');const compact=String(name||'LU').replace(/\s+/g,'');return (compact.slice(0,2)||'LU').toLocaleUpperCase('tr-TR')}
function applyAdminProfile(profile){const email=profile?.email||sessionStorage.getItem('lumaAdminSession')||'';const name=(profile?.display_name||'').trim()||formatNameFromEmail(email);if(email)sessionStorage.setItem('lumaAdminSession',email);if(profile?.display_name)sessionStorage.setItem('lumaAdminDisplayName',profile.display_name);else sessionStorage.removeItem('lumaAdminDisplayName');const greeting=document.getElementById('dashboardGreetingName');if(greeting)greeting.textContent=name;const sidebarName=document.getElementById('sidebarUserName');if(sidebarName)sidebarName.textContent=name;const settingsEmail=document.getElementById('settingsEmail');if(settingsEmail)settingsEmail.textContent=email;const settingsEmailDisplay=document.getElementById('settingsEmailDisplay');if(settingsEmailDisplay)settingsEmailDisplay.value=email;const settingsDisplayName=document.getElementById('settingsDisplayName');if(settingsDisplayName)settingsDisplayName.value=profile?.display_name||'';const initials=adminInitials(name);const sidebarAvatar=document.getElementById('sidebarAvatar');if(sidebarAvatar)sidebarAvatar.textContent=initials;const settingsAvatar=document.getElementById('settingsAvatar');if(settingsAvatar)settingsAvatar.textContent=initials}
async function refreshAdminProfile(){if(!sessionStorage.getItem('lumaAdminJwt'))return;try{const profile=await LumaEventData.fetchAdminProfile();applyAdminProfile(profile);renderVerifyBanner(profile)}catch{applyAdminProfile({email:sessionStorage.getItem('lumaAdminSession')||''})}}
// Unverified owners can't publish invitations in production; tell them why and let them resend the link.
function renderVerifyBanner(profile){
  let banner=document.getElementById('verifyEmailBanner');
  if(!profile||!('email_verified_at' in profile)||profile.email_verified_at){banner?.remove();return}
  if(!banner){
    banner=document.createElement('div');banner.id='verifyEmailBanner';banner.className='verify-banner';banner.setAttribute('role','status');
    banner.innerHTML='<span>E-posta adresinizi doğrulayana kadar davetiyeniz misafirlere açılmaz ve e-posta gönderilmez.</span><button type="button" class="text-btn">Bağlantıyı tekrar gönder</button>';
    document.body.prepend(banner);
  }
  const button=banner.querySelector('button');
  button.onclick=async()=>{button.disabled=true;try{const response=await fetch(`${LumaConfig.apiBase}/api/admin/email-verification/request`,{method:'POST',headers:LumaConfig.adminAuthHeaders()});toast(response.ok?'Doğrulama bağlantısı e-postanıza gönderildi.':'Bağlantı gönderilemedi.')}catch{toast('Bağlantı gönderilemedi.')}finally{button.disabled=false}};
}
function showAuthFeedback(message,info=false){const box=document.getElementById('authFeedback');box.textContent=message;box.classList.toggle('hidden',!message);box.classList.toggle('info',Boolean(info));box.setAttribute('role',info?'status':'alert')}
let authMode='login';
function setAuthMode(mode){
  authMode=mode;
  const isRegister=mode==='register';
  document.getElementById('authTitle').textContent=isRegister?'Hesap oluşturun':'Yönetici girişi';
  document.getElementById('authDescription').textContent=isRegister?'E-posta ve şifrenizle yeni bir yönetici hesabı oluşturun.':'Yönetici e-posta adresiniz ve şifrenizle giriş yapın.';
  document.getElementById('authDisplayNameWrap').classList.toggle('hidden',!isRegister);
  document.getElementById('authTermsWrap').classList.toggle('hidden',!isRegister);document.getElementById('authTerms').required=isRegister;
  document.getElementById('authSubmitBtn').textContent=isRegister?'Kayıt Ol':'Giriş Yap';
  document.getElementById('authSwitchText').textContent=isRegister?'Zaten hesabınız var mı?':'Hesabınız yok mu?';
  document.getElementById('authSwitchBtn').textContent=isRegister?'Giriş yapın':'Kayıt olun';
  document.getElementById('authPassword').autocomplete=isRegister?'new-password':'current-password';
  showAuthFeedback('');
}
document.getElementById('authSwitchBtn').onclick=()=>setAuthMode(authMode==='login'?'register':'login');
const forgotButton=document.createElement('button');forgotButton.type='button';forgotButton.className='text-btn';forgotButton.textContent='Şifremi unuttum';document.getElementById('authForm').after(forgotButton);
forgotButton.onclick=async()=>{const email=document.getElementById('authEmail').value.trim();if(!email){showAuthFeedback('Önce e-posta adresinizi girin.');return}try{await fetch(`${LumaConfig.apiBase}/api/admin/password-reset/request`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email})});showAuthFeedback('Hesap varsa sıfırlama bağlantısı e-posta ile gönderildi.')}catch{showAuthFeedback('İstek gönderilemedi.')}};
async function handleAccountLinks(){
  const params=new URLSearchParams(location.search),verify=params.get('verify_token'),reset=params.get('reset_token');
  if(verify){
    const response=await fetch(`${LumaConfig.apiBase}/api/admin/email-verification/confirm`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token:verify})});
    const verifyMessage=response.ok?'E-posta adresiniz doğrulandı. Artık giriş yapabilirsiniz.':'Doğrulama bağlantısı geçersiz veya süresi dolmuş.';showAuthFeedback(verifyMessage,response.ok);toast(verifyMessage);history.replaceState({},'',location.pathname);
  }
  if(reset){
    document.querySelector('.modal-card').classList.remove('media-viewer-card');content.innerHTML='<h2>Yeni parola belirle</h2><form id="resetPasswordForm" class="form-grid"><div class="field full"><label>YENİ PAROLA</label><input name="password" type="password" minlength="8" required></div><button class="submit-btn">Parolayı güncelle</button></form>';modal.classList.remove('hidden');
    document.getElementById('resetPasswordForm').onsubmit=async e=>{
      e.preventDefault();const response=await fetch(`${LumaConfig.apiBase}/api/admin/password-reset/confirm`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token:reset,new_password:e.currentTarget.password.value})});
      if(response.ok){history.replaceState({},'',location.pathname);modal.classList.add('hidden');showAuthFeedback('Parolanız güncellendi. Giriş yapabilirsiniz.');toast('Parolanız güncellendi. Giriş yapabilirsiniz.')}else toast('Bağlantı geçersiz veya süresi dolmuş.');
    };
  }
}
handleAccountLinks();
function initializeAccess(){
  const publicToken=LumaConfig.publicEventToken();
  const loggedIn=Boolean(sessionStorage.getItem('lumaAdminJwt'));
  if(publicToken){document.getElementById('authScreen').classList.add('hidden');dashboard.classList.add('hidden');return}
  document.getElementById('authScreen').classList.toggle('hidden',loggedIn||isGuestDraft());
  dashboard.classList.toggle('hidden',!loggedIn&&!isGuestDraft());
  if(isGuestDraft()){showGuestDraft();return}
  document.body.classList.remove('guest-draft');
  document.querySelector('#mobilePreviewSection option[value="memories"]').hidden=false;
  if(loggedIn)applyAdminProfile({email:sessionStorage.getItem('lumaAdminSession')||'',display_name:sessionStorage.getItem('lumaAdminDisplayName')||''});
  if(loggedIn){window._lumaPendingView=sessionStorage.getItem('lumaAdminView')||'overview'}
}
document.getElementById('authForm').onsubmit=async e=>{
  e.preventDefault();showAuthFeedback('');
  const emailInput=document.getElementById('authEmail'),passwordInput=document.getElementById('authPassword');
  const email=emailInput.value.trim().toLowerCase(),password=passwordInput.value,button=document.getElementById('authSubmitBtn');
  const displayName=(document.getElementById('authDisplayName').value||'').trim();
  if(!emailInput.validity.valid){showAuthFeedback('Lütfen geçerli bir e-posta adresi girin.');emailInput.focus();return}
  if(password.length<8){showAuthFeedback('Şifre en az 8 karakter olmalıdır.');passwordInput.focus();return}
  const isRegister=authMode==='register';
  if(isRegister&&!document.getElementById('authTerms').checked){showAuthFeedback("Kayıt için Kullanım Koşulları'nı kabul etmeniz gerekir.");document.getElementById('authTerms').focus();return}
  button.disabled=true;button.textContent=isRegister?'Kayıt oluşturuluyor...':'Giriş yapılıyor...';
  try{
    const result=isRegister?await registerBackendAdmin(email,password,displayName):await loginBackendAdmin(email,password);
    if(!result.ok){
      if(result.reason==='invalid')showAuthFeedback(isRegister?'Lütfen geçerli bilgiler girin.':'E-posta veya şifre hatalı.');
      else if(result.reason==='check_email'){setAuthMode('login');emailInput.value=email;passwordInput.value='';showAuthFeedback('E-posta adresinize bir bağlantı gönderdik. Bağlantıya tıklayıp adresinizi doğrulayın, sonra bu sayfaya dönüp giriş yapın. Hazırladığınız taslak bu sekmede bekliyor.',true)}
      else if(result.reason==='unverified')showAuthFeedback('Giriş için önce e-posta adresinizi doğrulayın. Size yeni bir doğrulama bağlantısı gönderdik.');
      else if(result.reason==='exists')showAuthFeedback('Bu e-posta adresi zaten kayıtlı. Giriş yapmayı deneyin.');
      else if(result.reason==='rate_limit')showAuthFeedback('Çok fazla deneme. Lütfen bir dakika bekleyin.');
      else if(result.reason==='network')showAuthFeedback('Sunucuya bağlanılamadı. Backend çalışıyor mu?');
      else showAuthFeedback(isRegister?'Kayıt şu an tamamlanamadı. Lütfen tekrar deneyin.':'Giriş şu an tamamlanamadı. Lütfen tekrar deneyin.');
      return;
    }
    initializeAccess();
    await refreshAdminProfile();
    await loadContacts();
    if(guestDraftPending){showView('invite');restoreGuestDraft(guestDraftSnapshot);document.querySelector('#inviteEditorForm button[type="submit"]').textContent='Değişiklikleri Kaydet';document.querySelector('#inviteEditorForm .editor-actions span').textContent='Kaydettiğinde davetiyen hesabında yeni etkinlik olarak oluşturulur.';document.querySelector('.invitation-progress-note').textContent='İlerleme, “Değişiklikleri Kaydet” düğmesine bastığında hesabında saklanır.';toast('Taslağın hazır. Kaydettiğinde etkinlik hesabında oluşturulacak.');}
    else showView(window._lumaPendingView||'overview');
    await syncPhotoCount();
    updateDashboard();
    renderGuestTable();
    toast(isRegister?'Hesabınız oluşturuldu. Yönetici paneline hoş geldiniz.':'Yönetici paneline giriş yapıldı.');
  }catch{showAuthFeedback(isRegister?'Kayıt işlenemedi. Tarayıcı depolama iznini kontrol edin.':'Giriş işlenemedi. Tarayıcı depolama iznini kontrol edin.')}
  finally{button.disabled=false;button.textContent=isRegister?'Kayıt Ol':'Giriş Yap'}
};
document.getElementById('passwordChangeForm').onsubmit=async e=>{e.preventDefault();const form=e.currentTarget;const current=e.currentTarget.currentPassword.value,next=e.currentTarget.newPassword.value,confirm=e.currentTarget.confirmPassword.value;if(next!==confirm){toast('Yeni şifreler eşleşmiyor.');return}if(next.length<8){toast('Yeni şifre en az 8 karakter olmalı.');return}try{await LumaEventData.changePassword(current,next);form.reset();toast('Şifreniz başarıyla güncellendi.')}catch(err){toast(typeof err.message==='string'?err.message:'Şifre güncellenemedi.')}};
// Data export (KVKK m.11): download everything about this account as one JSON file.
document.getElementById('accountExportBtn').onclick=async e=>{
  const button=e.currentTarget;button.disabled=true;
  try{
    const {blob,filename}=await LumaEventData.exportAccount();
    const url=URL.createObjectURL(blob),link=document.createElement('a');
    link.href=url;link.download=filename;document.body.appendChild(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1000);toast('Verileriniz indirildi.');
  }catch(err){toast(typeof err.message==='string'?err.message:'Veriler indirilemedi.')}
  finally{button.disabled=false}
};
// Account deletion: typed "SİL" + password, then one last browser confirmation.
document.getElementById('accountDeleteForm').onsubmit=async e=>{
  e.preventDefault();const form=e.currentTarget,button=form.querySelector('button');
  if(form.confirmWord.value.trim().toLocaleUpperCase('tr-TR')!=='SİL'){toast('Onaylamak için kutuya SİL yazın.');return}
  if(!window.confirm('Hesabınız ve tüm etkinlikleriniz kalıcı olarak silinecek. Bu işlem geri alınamaz. Devam edilsin mi?'))return;
  button.disabled=true;
  try{
    await LumaEventData.deleteAccount(form.password.value);
    try{Object.keys(localStorage).filter(key=>key.startsWith('luma')).forEach(key=>localStorage.removeItem(key))}catch{}
    toast('Hesabınız silindi.');setTimeout(logout,1500);
  }catch(err){toast(typeof err.message==='string'?err.message:'Hesap silinemedi.');button.disabled=false}
};
function logout(){sessionStorage.removeItem('lumaAdminSession');sessionStorage.removeItem('lumaAdminJwt');sessionStorage.removeItem('lumaAdminDisplayName');sessionStorage.removeItem('lumaActiveEventSlug');sessionStorage.removeItem('lumaAdminView');window._lumaEvents=[];location.assign('/')}
document.getElementById('logoutBtn').onclick=logout;
document.getElementById('adminProfileForm').onsubmit=async e=>{e.preventDefault();const displayName=document.getElementById('settingsDisplayName').value.trim();if(!displayName){toast('Görünen ad boş bırakılamaz.');return}try{const profile=await LumaEventData.updateAdminProfile({display_name:displayName});applyAdminProfile(profile);toast('Profiliniz kaydedildi.');}catch(err){toast(err?.message||'Profil kaydedilemedi.')}};
const userPopup=document.getElementById('userPopupMenu'),userMenuButton=document.getElementById('userMenuBtn');userMenuButton.onclick=e=>{e.stopPropagation();userPopup.classList.toggle('hidden');userMenuButton.setAttribute('aria-expanded',!userPopup.classList.contains('hidden'))};document.getElementById('profileBtn').onclick=()=>showView('profile');document.querySelector('[data-profile-action]').onclick=()=>{userPopup.classList.add('hidden');showView('profile')};document.querySelector('[data-logout-action]').onclick=logout;document.addEventListener('click',e=>{if(!document.getElementById('userCard').contains(e.target)){userPopup.classList.add('hidden');userMenuButton.setAttribute('aria-expanded','false')}});
const invitationAudio=document.getElementById('invitationAudio'),musicButton=document.getElementById('musicBtn');
async function playInvitationMusic(){if(!invitationAudio.src){musicButton.classList.add('hidden');return}musicButton.classList.remove('hidden');try{await invitationAudio.play();musicButton.classList.add('playing');musicButton.classList.remove('needs-interaction');musicButton.querySelector('small').textContent='Çalıyor'}catch{musicButton.classList.add('needs-interaction');musicButton.querySelector('small').textContent='Müziği başlat'}}
musicButton.onclick=async()=>{if(!invitationAudio.src){toast('Bu davetiye için müzik seçilmemiş.');return}if(invitationAudio.paused){await playInvitationMusic()}else{invitationAudio.pause();musicButton.classList.remove('playing','needs-interaction');musicButton.querySelector('small').textContent='Müzik';toast('Müzik durduruldu')}};
document.getElementById('calendarBtn').onclick=()=>downloadCalendarEvent();
document.getElementById('eventSettingsForm').onsubmit=async e=>{
  e.preventDefault();
  const token=currentEventToken();
  if(!token){toast('Aktif etkinlik bulunamadı.');return}
  const slug=document.getElementById('eventSettingsSlug').value.trim().toLocaleLowerCase('tr-TR');
  if(slug&&!/^[a-z0-9-]+$/.test(slug)){toast('Slug yalnızca küçük harf, rakam ve tire içerebilir.');return}
  const button=e.currentTarget.querySelector('button[type="submit"]');
  if(button){button.disabled=true;button.textContent='Kaydediliyor...'}
  try{
    const retention=memoryRetentionPayload();
    await LumaEventData.updateEvent(token,{
      ...retention,
      invite_mode:document.querySelector('input[name="eventInviteMode"]:checked')?.value||undefined,
      reset_upload_key:document.getElementById('eventSettingsResetUploadKey').checked||undefined,
      is_active:document.getElementById('eventSettingsActive').checked,
      uploads_enabled:document.getElementById('eventSettingsUploads').checked,
      album_public:document.getElementById('eventSettingsAlbumPublic').checked,
      publish_at:document.getElementById('eventSettingsPublishAt')?.value?new Date(document.getElementById('eventSettingsPublishAt').value).toISOString():null,
      rsvp_reminder_at:document.getElementById('eventSettingsReminderAt')?.value?new Date(document.getElementById('eventSettingsReminderAt').value).toISOString():null,
      ...(document.getElementById('eventSettingsRemoveCode').checked?{access_code:''}:document.getElementById('eventSettingsAccessCode').value?{access_code:document.getElementById('eventSettingsAccessCode').value}:{}),
      ...(slug?{slug}:{}),
    });
    window._lumaEvents=await LumaEventData.listEvents();
    loadEventSettingsForm();
    setupEventSwitcher();
    applyUploadVisibility();
    await refreshEventData();
    await refreshPublicMemories();
    toast('Etkinlik ayarları kaydedildi.');
  }catch(err){toast(err?.message||'Etkinlik ayarları kaydedilemedi.')}
  finally{if(button){button.disabled=false;button.textContent='Etkinlik Ayarlarını Kaydet'}}
};
document.addEventListener('keydown',e=>{if(document.documentElement.classList.contains('envelope-locked')){if(['Escape','Tab','PageDown','PageUp','Home','End','ArrowDown','ArrowUp'].includes(e.key))e.preventDefault();return}if(!modal.classList.contains('hidden')&&modal.dataset.viewer==='media'&&e.key==='ArrowLeft')LumaGallery.showMediaAt(LumaGallery.activeMediaIndex-1);if(!modal.classList.contains('hidden')&&modal.dataset.viewer==='media'&&e.key==='ArrowRight')LumaGallery.showMediaAt(LumaGallery.activeMediaIndex+1);if(e.key==='Escape'){if(!modal.classList.contains('hidden'))closeModal();else if(!invitation.classList.contains('hidden'))closeInvitation()}});

const defaultCover=LumaConfig.defaultCover;
let eventDate=new Date(),pendingCover=defaultCover;
const dateInput=document.getElementById('eventDateInput'),coverInput=document.getElementById('coverImageInput'),coverPreview=document.getElementById('coverPreview'),dropzone=document.getElementById('coverDropzone');
function hydrateEventUI(){
  const meta=currentEventMeta();
  applyEventMeta(meta);
  setupEventSwitcher();
  const inv=LumaEventData.cache.invitation;
  const dateSource=inv?.event_date||meta.date;
  if(dateSource){eventDate=LumaDates.parse(dateSource);if(dateInput)dateInput.value=LumaDates.toLocalInput(eventDate);updateDateContent(eventDate)}
  const cover=inv?.cover_url||defaultCover;
  pendingCover=cover;
  if(coverPreview)coverPreview.src=cover;
  const inviteCover=document.getElementById('inviteCoverImage');if(inviteCover)inviteCover.src=cover;
  const thumb=document.querySelector('.event-thumb');if(thumb)thumb.style.backgroundImage=`url("${cover}")`;
  loadInvitationContentEditor();
  loadSavedMusic();
  applyUploadVisibility();
  void refreshPublicMemories();
  if(!document.getElementById('qrView').classList.contains('hidden'))LumaQr.render();
}
function applyEventMeta(meta){
  if(!meta)return;document.querySelector('.hero-copy h1').textContent=meta.name;document.querySelector('.hero-place').textContent=`${meta.venue} · ${meta.city}`.toLocaleUpperCase('tr-TR');const venueText=document.querySelector('.detail-grid article:nth-child(2) p');venueText.replaceChildren(document.createTextNode(meta.venue),document.createElement('br'),document.createTextNode(meta.city));const footer=document.querySelector('.invite-footer p'),footerDate=document.createElement('span');footerDate.id='footerDate';footer.replaceChildren(document.createTextNode(meta.name||''),footerDate);
}
function setupEventSwitcher(){const select=document.getElementById('eventSelect'),events=eventList();if(!select)return;if(!events.length){select.innerHTML='<option value="">Etkinlik yok</option>';return}select.innerHTML=events.map(item=>`<option value="${escapeHtml(item.id)}">${escapeHtml(item.name)}</option>`).join('');const activeId=currentEventId();select.value=events.some(item=>item.id===activeId)?activeId:events[0].id;select.disabled=Boolean(LumaConfig.publicEventToken());select.onchange=async()=>{const selected=events.find(item=>item.id===select.value);if(!selected||selected.id===currentEventId())return;select.disabled=true;try{await switchActiveEvent(selected.id)}finally{select.disabled=Boolean(LumaConfig.publicEventToken())}}}
function contactList(){return window._lumaContacts||[]}
let _contactsLoadSeq=0;
function upsertContact(contact){_contactsLoadSeq++;window._lumaContacts=[contact,...contactList().filter(item=>item.id!==contact.id)];renderContactList();renderSavedContactSelect()}
async function loadContacts(){
  const seq=++_contactsLoadSeq;
  const contacts=await LumaEventData.loadContacts();
  if(seq!==_contactsLoadSeq)return window._lumaContacts||[];
  window._lumaContacts=contacts;
  renderContactList();
  renderSavedContactSelect();
  return contacts;
}
function saveContacts(contacts){window._lumaContacts=contacts;renderSavedContactSelect()}
function renderSavedContactSelect(){const select=document.getElementById('savedContactSelect'),contacts=contactList();select.innerHTML='<option value="">Kişi seçin (isteğe bağlı)</option>'+contacts.map(contact=>`<option value="${contact.id}">${escapeHtml(contact.name)} · ${escapeHtml(contact.email)}</option>`).join('')}
function renderContactList(){
  const contacts=contactList(),container=document.getElementById('contactList');
  if(!container)return;
  container.innerHTML=contacts.map(contact=>`<div class="contact-row"><div><strong>${escapeHtml(contact.name)}</strong><small>${escapeHtml(contact.email)}</small></div><button data-select-events="${contact.id}">Etkinlik seç</button><button class="contact-delete" data-delete-contact="${contact.id}">Sil</button></div>`).join('');
  document.getElementById('contactEmpty')?.classList.toggle('hidden',contacts.length>0);
  container.querySelectorAll('[data-select-events]').forEach(button=>button.onclick=()=>openContactEventPicker(contacts.find(contact=>contact.id===button.dataset.selectEvents)));
  container.querySelectorAll('[data-delete-contact]').forEach(button=>button.onclick=async()=>{try{await LumaEventData.deleteContact(button.dataset.deleteContact);window._lumaContacts=contactList().filter(contact=>contact.id!==button.dataset.deleteContact);renderContactList();renderSavedContactSelect();toast('Kişi rehberden kaldırıldı.')}catch(err){toast(err?.message||'Kişi silinemedi.')}});
}
async function guestMembershipForEvents(email){
  const events=eventList(),membership={};
  await Promise.all(events.map(async event=>{
    if(!event.private_token){membership[event.id]=false;return}
    try{
      const guests=event.id===currentEventId()?readData().guests:await LumaEventData.fetchGuests(event.private_token);
      membership[event.id]=guests.some(guest=>normalizedEmail(guest.email)===email);
    }catch{membership[event.id]=false}
  }));
  return membership;
}
async function openContactEventPicker(contact){
  const events=eventList(),email=normalizedEmail(contact.email),membership=await guestMembershipForEvents(email);
  document.querySelector('.modal-card').classList.remove('media-viewer-card');delete modal.dataset.viewer;
  content.innerHTML=`<p class="invite-kicker">KİŞİNİN ETKİNLİKLERİ</p><h2>Etkinlik seç</h2><p><strong>${escapeHtml(contact.name)}</strong> kişisinin katılabileceği etkinlikleri işaretleyin. İşareti kaldırılan etkinliklerden kişi çıkarılır.</p><div class="event-picker-list">${events.map(event=>{const exists=membership[event.id];return `<label class="event-picker-option"><input type="checkbox" value="${event.id}" ${exists?'checked':''}><span><strong>${escapeHtml(event.name)}</strong><small>${exists?'Şu anda misafir listesinde':trDate(eventDateFor(event),{day:'numeric',month:'long',year:'numeric'})}</small></span></label>`}).join('')}</div><div class="event-picker-actions"><button id="cancelEventPicker" class="confirm-cancel">Vazgeç</button><button id="confirmEventPicker" class="confirm-delete">Seçimleri Kaydet</button></div>`;
  modal.classList.remove('hidden');document.getElementById('cancelEventPicker').onclick=closeModal;document.getElementById('confirmEventPicker').onclick=async()=>{let added=0,removed=0;for(const event of events){const selected=content.querySelector(`.event-picker-option input[value="${event.id}"]`).checked,token=event.private_token;if(!token)continue;const existing=membership[event.id];if(selected&&!existing){try{await LumaEventData.createGuest(token,{name:contact.name,email,status:'pending',people:1,source:'admin'});added++}catch{}}else if(!selected&&existing){try{const guests=event.id===currentEventId()?readData().guests:await LumaEventData.fetchGuests(token);const guest=guests.find(g=>normalizedEmail(g.email)===email);if(guest){await LumaEventData.deleteGuest(token,guest.id);removed++}}catch{}}}await refreshGuestViews();await refreshActivities();closeModal();toast(added||removed?`${added} etkinliğe eklendi, ${removed} etkinlikten çıkarıldı.`:'Etkinlik seçimlerinde değişiklik yapılmadı.')}}
function renderProfileEvents(){
  const events=eventList(),eventContainer=document.getElementById('profileEventList');
  eventContainer.innerHTML=events.length?events.map(event=>`<div class="profile-event-row"><button class="profile-event ${event.id===currentEventId()?'active':''}" data-profile-event="${event.id}"><strong>${escapeHtml(event.name)}</strong><small>${trDate(eventDateFor(event),{day:'numeric',month:'long',year:'numeric'})} · ${escapeHtml(event.venue||'Mekân belirtilmedi')}</small><small class="profile-event-link">${event.private_token?`Davet: ${escapeHtml(LumaConfig.inviteUrl(event.private_token))}`:'Davet bağlantısı senkronize ediliyor...'}</small><small class="profile-event-link">${event.private_token?`Fotoğraf yükleme: ${escapeHtml(LumaConfig.uploadUrl(event.private_token))}`:''}</small></button><div class="profile-event-actions"><button class="profile-event-qr" data-open-event-qr="${event.id}" ${event.private_token?'':'disabled'}>QR kodu</button><button class="profile-event-delete" data-delete-event="${event.id}" aria-label="${escapeHtml(event.name)} etkinliğini sil">Sil</button></div></div>`).join(''):'<div class="guest-empty">Henüz etkinlik yok.</div>';
  eventContainer.querySelectorAll('[data-profile-event]').forEach(button=>button.onclick=async()=>{await switchActiveEvent(button.dataset.profileEvent)});
  eventContainer.querySelectorAll('[data-open-event-qr]').forEach(button=>button.onclick=async()=>{await switchActiveEvent(button.dataset.openEventQr);showView('qr')});
  eventContainer.querySelectorAll('[data-delete-event]').forEach(button=>button.onclick=()=>{const event=events.find(item=>item.id===button.dataset.deleteEvent);if(!event?.private_token)return;LumaGallery.openDeleteConfirmation('Etkinlik silinsin mi?',`"${event.name}" ve bağlı tüm misafir, fotoğraf ve anı defteri verileri kalıcı olarak silinecek.`,async()=>{try{await LumaEventData.deleteEvent(event.private_token);const wasActive=event.id===currentEventId();window._lumaEvents=await LumaEventData.listEvents();if(!window._lumaEvents.length)sessionStorage.removeItem('lumaActiveEventSlug');else if(wasActive)sessionStorage.setItem('lumaActiveEventSlug',window._lumaEvents[0].id);await syncBackendEvents();renderProfile();updateDashboard();renderGuestTable();toast('Etkinlik silindi.')}catch(err){toast(err?.message||'Etkinlik silinemedi.');throw err}})});
}
function renderProfile(){renderProfileEvents();renderContactList()}
document.getElementById('savedContactSelect').onchange=e=>{const contact=contactList().find(item=>item.id===e.currentTarget.value);if(!contact)return;document.getElementById('guestNameInput').value=contact.name;document.getElementById('guestEmailInput').value=contact.email};
document.getElementById('contactForm').onsubmit=async e=>{e.preventDefault();const form=e.currentTarget;const name=document.getElementById('contactName').value.trim(),email=normalizedEmail(document.getElementById('contactEmail').value);const button=e.currentTarget.querySelector('button[type="submit"]');if(button){button.disabled=true;button.textContent='Kaydediliyor...'}try{const created=await LumaEventData.createContact({name,email});upsertContact(created);form.reset();toast('Kişi rehbere kaydedildi.')}catch(err){toast(err.message||'Kişi kaydedilemedi.')}finally{if(button){button.disabled=false;button.textContent='Kişiyi Kaydet'}}};
function ensureMemoryCopyFields(){if(document.getElementById('contentMemoryTitle'))return;const grid=document.querySelector('.memory-preset-grid');grid.closest('.editor-panel').querySelector('h2').textContent='Anı bölümü';const fields=document.createElement('div');fields.className='content-fields';fields.innerHTML='<label class="editor-field full"><span>ANI BÖLÜMÜ BAŞLIĞI</span><input id="contentMemoryTitle" maxlength="255" placeholder="Örn. Gözünden bu güzel gece"></label><label class="editor-field full"><span>ANI BÖLÜMÜ AÇIKLAMASI</span><textarea id="contentMemoryText" maxlength="2000" placeholder="Fotoğraf paylaşım çağrınızı yazın"></textarea></label>';grid.before(fields)}
ensureMemoryCopyFields();
LumaInvitationColors.init();
LumaLooks.init();
LumaWording.init();
LumaVisualLayers.init();
LumaPresentation.init();
LumaEditorPreview.init();
LumaInvitationProgress.init();
function invitationContentFromForm(){return {presentation:LumaPresentation.readEditor(),visual_layers:LumaVisualLayers.readEditor(),palette:LumaInvitationColors.readEditor(),...Object.fromEntries(['address','transport_notes','contact_info','schedule'].map(key=>[key,document.getElementById('content_'+key).value.trim()])),...LumaEnvelope.readEditor(),opening_style:document.getElementById('openingStyle').value,names:document.getElementById('contentCoupleNames').value.trim(),tagline:document.getElementById('contentTagline').value.trim(),storyTitle:document.getElementById('contentStoryTitle').value.trim(),storyText:document.getElementById('contentStoryText').value.trim(),signatureText:document.getElementById('contentSignature').value.trim(),memoryTitle:document.getElementById('contentMemoryTitle').value.trim(),memoryText:document.getElementById('contentMemoryText').value.trim(),language:document.getElementById('contentLanguage').value,designTheme:document.getElementById('contentTheme').value,venue:document.getElementById('contentVenue').value.trim(),location:document.getElementById('contentLocation').value.trim(),guestNote:document.getElementById('contentGuestNote').value.trim()}}
function applyInvitationContent(data){
  LumaVisualLayers.apply(data.visual_layers||[],pendingCover);
  const meta=currentEventMeta();
  const names=(data.names||(isGuestDraft()?'Davetiyenizin adı':meta.name)||'').trim();
  const tagline=(data.tagline||'').trim();
  const storyTitle=(data.storyTitle||'').trim();
  const storyText=(data.storyText||'').trim();
  const venue=(data.venue||'').trim();
  const location=(data.location||'').trim();
  const guestNote=(data.guestNote||'').trim();
  const signatureText=(data.signatureText||'').trim();
  const memoryTitle=(data.memoryTitle||'').trim(),memoryText=(data.memoryText||'').trim(),memorySection=document.getElementById('memories');
  memorySection.querySelector('h2').textContent=memoryTitle;memorySection.querySelector('div>p:nth-of-type(2)').textContent=memoryText;
  memorySection.querySelector('h2').classList.toggle('hidden',!memoryTitle);memorySection.querySelector('div>p:nth-of-type(2)').classList.toggle('hidden',!memoryText);
  for(const key of ['address','transport_notes','contact_info','schedule']){const target=document.getElementById('detail_'+key);target.textContent=data[key]||'';target.closest('article').classList.toggle('hidden',!target.textContent);}
  const heroPlace=[venue,location].filter(Boolean).join(' · ');
  document.getElementById('inviteNames').textContent=names;
  document.getElementById('inviteTagline').textContent=tagline;
  document.getElementById('inviteTagline').classList.toggle('hidden',!tagline);
  document.getElementById('inviteHeroPlace').textContent=heroPlace.toLocaleUpperCase('tr-TR');
  document.getElementById('inviteHeroPlace').classList.toggle('hidden',!heroPlace);
  document.getElementById('inviteStoryTitle').textContent=storyTitle;
  document.getElementById('inviteStoryText').textContent=storyText;
  document.getElementById('story').classList.toggle('hidden',!storyTitle&&!storyText&&!signatureText&&!data.visual_layers?.some(layer=>layer.position==='sticker-story'));
  const signature=document.querySelector('.signature');
  signature.textContent=signatureText;
  signature.classList.toggle('hidden',!signatureText);
  invitation.dataset.theme=data.designTheme||'romantic';
  LumaInvitationColors.apply(invitation,data.palette||{},data.designTheme||'romantic');
  document.documentElement.lang=data.language||'tr';
  applyInvitationLanguage(data.language||'tr');
  const venueArticle=document.getElementById('detailVenueArticle');
  const venueParagraph=venueArticle?.querySelector('p');
  if(venueParagraph){
    venueParagraph.replaceChildren();
    if(venue)venueParagraph.appendChild(document.createTextNode(venue));
    if(venue&&location)venueParagraph.appendChild(document.createElement('br'));
    if(location)venueParagraph.appendChild(document.createTextNode(location));
  }
  venueArticle?.classList.toggle('hidden',!venue&&!location);
  const guestNoteArticle=document.getElementById('detailGuestNoteArticle');
  const guestNoteParagraph=guestNoteArticle?.querySelector('p');
  if(guestNoteParagraph)guestNoteParagraph.textContent=guestNote;
  guestNoteArticle?.classList.toggle('hidden',!guestNote);
  const footerName=document.getElementById('footerEventName');
  const footerDate=document.getElementById('footerDate');
  if(footerName){
    footerName.textContent=names||'';
    footerName.classList.toggle('hidden',!names);
  }
  // The guest sees the couple's monogram in the corner, not the product name.
  const monogram=inviteMonogram(data.names||(isGuestDraft()?'':meta.name)||'');
  document.querySelectorAll('#invitation .invite-brand').forEach(el=>el.textContent=monogram||'Luma');
  if(footerDate&&!hasEventDate())footerDate.textContent='';
  else if(footerDate&&!footerDate.textContent&&eventDate&&!Number.isNaN(eventDate.getTime()))footerDate.textContent=trDate(eventDate,{day:'numeric',month:'long',year:'numeric'});
  document.getElementById('detailDate')?.closest('article')?.classList.toggle('hidden',!hasEventDate());
  LumaPresentation.apply(data.presentation||{});
}
function loadInvitationContentEditor(){
  const meta=currentEventMeta(),inv=LumaEventData.cache.invitation;
  if(!inv&&!meta.id){LumaPresentation.fillEditor({});LumaPresentation.apply({});LumaVisualLayers.fillEditor([]);LumaVisualLayers.apply([],defaultCover);LumaInvitationProgress.markSaved();return;}
  const data={
    names:inv?.name||meta.name||'',
    tagline:inv?.tagline||'',
    storyTitle:inv?.story_title||'',
    storyText:inv?.story_text||'',
    venue:inv?.venue||meta.venue||'',
    location:inv?.city||meta.city||'',
    guestNote:inv?.guest_note||'',
    signatureText:inv?.signature_text||'',
    memoryTitle:inv?.memory_title||'Gözünden bizim hikâyemiz.',
    memoryText:inv?.memory_text||'',
    language:inv?.language||'tr',
    designTheme:inv?.design_theme||'romantic',
    presentation:inv?.presentation||{},
    visual_layers:inv?.visual_layers||[],
    palette:inv?.palette||{}
  };
  document.getElementById('openingStyle').value=inv?.opening_style||'classic';
  LumaEnvelope.fillEditor(inv||{});
  LumaVisualLayers.fillEditor(data.visual_layers);
  LumaPresentation.fillEditor(data.presentation);
  LumaInvitationColors.fillEditor(data.palette,data.designTheme);
  for(const key of ['address','transport_notes','contact_info','schedule']){data[key]=inv?.[key]||'';document.getElementById('content_'+key).value=data[key];}
  document.getElementById('contentCoupleNames').value=data.names;
  document.getElementById('contentTagline').value=data.tagline;
  document.getElementById('contentStoryTitle').value=data.storyTitle;
  document.getElementById('contentStoryText').value=data.storyText;
  document.getElementById('contentVenue').value=data.venue;
  document.getElementById('contentLocation').value=data.location;
  document.getElementById('contentGuestNote').value=data.guestNote;
  document.getElementById('contentSignature').value=data.signatureText;
  document.getElementById('contentMemoryTitle').value=data.memoryTitle;
  document.getElementById('contentMemoryText').value=data.memoryText;
  document.getElementById('contentLanguage').value=data.language;
  document.getElementById('contentTheme').value=data.designTheme;
  applyInvitationContent(data);
  if(inv?.event_date){dateInput.value=LumaDates.toLocalInput(inv.event_date);eventDate=LumaDates.parse(inv.event_date);updateDateContent(eventDate)}
  else if(meta.date){dateInput.value=LumaDates.toLocalInput(meta.date);eventDate=LumaDates.parse(meta.date);updateDateContent(eventDate)}
  if(inv?.cover_url){pendingCover=inv.cover_url;coverPreview.src=pendingCover;if(!data.visual_layers.some(layer=>['hero-background','invitation-background'].includes(layer.position)))document.getElementById('inviteCoverImage').src=pendingCover;document.querySelector('.event-thumb').style.backgroundImage=`url("${pendingCover}")`}
  const memorySrc=inv?.memory_cover_url||defaultCover;memoryCoverPreview.src=memorySrc;document.getElementById('publicMemoryFallback').src=memorySrc;
  LumaInvitationProgress.markSaved();
}
function applyInvitationLanguage(language){
  const english=language==='en';
  const labels={rsvp:english?'RSVP':'Katılım Bildir',upload:english?'Upload Photos':'Fotoğraf Yükle',message:english?'Leave a Message':'Mesaj Bırak',memories:english?'CREATE MEMORIES':'ANI BİRİKTİR',countdown:english?'COUNTDOWN TO OUR DAY':'BÜYÜK GÜNE KALAN',scroll:english?'SCROLL TO EXPLORE':'KEŞFETMEK İÇİN KAYDIR'};
  document.querySelectorAll('.rsvp-nav,.hero-rsvp').forEach(el=>{if(el.classList.contains('hero-rsvp'))el.firstChild.textContent=labels.rsvp+' ';else el.textContent=labels.rsvp});
  const upload=document.querySelector('[data-upload-action]');if(upload)upload.lastChild.textContent=labels.upload;
  const message=document.querySelector('#memories [data-modal="message"]');if(message)message.lastChild.textContent=labels.message;
  const kicker=document.querySelector('#memories .invite-kicker');if(kicker)kicker.textContent=labels.memories;
  const countdown=document.querySelector('.invite-countdown>p');if(countdown)countdown.textContent=labels.countdown;
  const scroll=document.querySelector('.scroll-note');if(scroll)scroll.lastChild.textContent=labels.scroll;
}
function updateDateContent(date){
  if(Number.isNaN(date.getTime()))return;
  const dayMonthYear=trDate(date,{day:'numeric',month:'long',year:'numeric'}),weekday=trDate(date,{weekday:'long'}),time=trDate(date,{hour:'2-digit',minute:'2-digit'}),capitalWeekday=weekday.charAt(0).toUpperCase()+weekday.slice(1);
  document.getElementById('selectedDatePreview').textContent=`${dayMonthYear}, ${capitalWeekday} · ${time}`;
  document.getElementById('dashboardDate').textContent=`${dayMonthYear} · ${capitalWeekday}`;
  document.getElementById('heroDate').textContent=[date.getDate(),date.getMonth()+1,date.getFullYear()].map((x,i)=>i<2?String(x).padStart(2,'0'):x).join(' · ');
  document.getElementById('detailDate').textContent=`${dayMonthYear}, ${capitalWeekday}`;
  document.getElementById('detailTime').textContent=`Saat ${time}`;
  document.getElementById('footerDate').textContent=dayMonthYear;
  tick();
}
function setCover(src){pendingCover=src;coverPreview.src=src}
function readCover(file){
  if(!file)return;if(!file.type.startsWith('image/')){toast('Lütfen bir görsel dosyası seçin.');return}if(file.size>3*1024*1024){toast('Görsel en fazla 3 MB olabilir.');return}
  const reader=new FileReader();reader.onload=()=>setCover(reader.result);reader.readAsDataURL(file);
}
dateInput.addEventListener('input',()=>updateDateContent(new Date(dateInput.value)));
coverInput.addEventListener('change',()=>readCover(coverInput.files[0]));
['dragenter','dragover'].forEach(type=>dropzone.addEventListener(type,e=>{e.preventDefault();dropzone.classList.add('dragging')}));
['dragleave','drop'].forEach(type=>dropzone.addEventListener(type,e=>{e.preventDefault();dropzone.classList.remove('dragging')}));
dropzone.addEventListener('drop',e=>readCover(e.dataTransfer.files[0]));
document.getElementById('resetCoverBtn').onclick=()=>setCover(defaultCover);
const memoryCoverInput=document.getElementById('memoryCoverInput'),memoryCoverPreview=document.getElementById('memoryCoverPreview');let pendingMemoryCover,removePendingMemoryCover=false;
memoryCoverInput.onchange=()=>{const file=memoryCoverInput.files[0];if(!file)return;if(!file.type.startsWith('image/')||file.size>3*1024*1024){toast('Anı görseli JPG, PNG veya WebP ve en fazla 3 MB olmalı.');return}pendingMemoryCover=file;removePendingMemoryCover=false;memoryCoverPreview.src=URL.createObjectURL(file);showMemoryCoverInInvitation(memoryCoverPreview.src)};
// The chosen memory image shows in the invitation and the phone preview right away (saved with "Kaydet").
function showMemoryCoverInInvitation(src){const fallback=document.getElementById('publicMemoryFallback');if(fallback)fallback.src=src;window.LumaEditorPreview?.schedule?.()}
// Preset previews belong to the editor; guests opening an invitation never download them.
if(!LumaConfig.publicEventToken())document.querySelectorAll('.memory-preset-grid img[data-src]').forEach(img=>{img.src=img.dataset.src;img.removeAttribute('data-src')});
document.querySelectorAll('[data-memory-preset]').forEach(button=>button.onclick=async()=>{try{const response=await fetch(button.dataset.memoryPreset);if(!response.ok)throw new Error();const blob=await response.blob();pendingMemoryCover=new File([blob],button.dataset.memoryPreset.split('/').pop(),{type:blob.type||'image/png'});removePendingMemoryCover=false;memoryCoverPreview.src=button.dataset.memoryPreset;showMemoryCoverInInvitation(button.dataset.memoryPreset);document.querySelectorAll('[data-memory-preset]').forEach(item=>item.classList.toggle('selected',item===button));toast('Hazır görsel seçildi. Kaydettiğinizde davetiyeye uygulanacak.')}catch{toast('Hazır görsel yüklenemedi.')}});
document.getElementById('resetMemoryCoverBtn').onclick=()=>{pendingMemoryCover=undefined;removePendingMemoryCover=true;memoryCoverInput.value='';memoryCoverPreview.src=defaultCover;showMemoryCoverInInvitation(defaultCover)};
const musicInput=document.getElementById('musicFileInput'),musicFileName=document.getElementById('musicFileName'),musicAdminPreview=document.getElementById('musicAdminPreview'),musicPreviewAudio=document.getElementById('musicPreviewAudio');let pendingMusicFile,removePendingMusic=false,pendingMusicPreviewUrl='';
function clearMusicPreviewUrl(){if(pendingMusicPreviewUrl){URL.revokeObjectURL(pendingMusicPreviewUrl);pendingMusicPreviewUrl=''}}
function showMusicPreview(file,fileName){clearMusicPreviewUrl();pendingMusicPreviewUrl=URL.createObjectURL(file);musicFileName.textContent=fileName;musicPreviewAudio.src=pendingMusicPreviewUrl;invitationAudio.src=pendingMusicPreviewUrl;musicAdminPreview.classList.remove('hidden');musicButton.classList.remove('hidden')}
function showMusicFromUrl(url,fileName){clearMusicPreviewUrl();musicFileName.textContent=fileName||'Davetiye müziği';musicPreviewAudio.src=url;invitationAudio.src=url;musicAdminPreview.classList.remove('hidden');musicButton.classList.remove('hidden')}
function hideMusicPreview(){clearMusicPreviewUrl();musicFileName.textContent='Müzik dosyası seç';musicPreviewAudio.removeAttribute('src');musicPreviewAudio.load();invitationAudio.removeAttribute('src');invitationAudio.load();musicAdminPreview.classList.add('hidden');musicButton.classList.add('hidden')}
async function loadSavedMusic(){const inv=LumaEventData.cache.invitation;if(inv?.music_url)showMusicFromUrl(inv.music_url,inv.music_filename||'Davetiye müziği');else hideMusicPreview()}
musicInput.onchange=()=>{const file=musicInput.files[0];if(!file)return;if(file.size>15*1024*1024){toast('Müzik dosyası en fazla 15 MB olabilir.');musicInput.value='';return}pendingMusicFile=file;removePendingMusic=false;showMusicPreview(file,file.name)};
document.getElementById('removeMusicBtn').onclick=()=>{pendingMusicFile=undefined;removePendingMusic=true;musicInput.value='';hideMusicPreview();toast('Müzik kaldırılmak üzere işaretlendi.')};
function editorStateSignature(){
  const {visual_layers,...content}=invitationContentFromForm();
  const layers=LumaVisualLayers.items.map(({file,src,...item})=>({...item,src:file?`file:${file.name}:${file.size}:${file.lastModified}`:src}));
  const fileKey=file=>file?`${file.name||''}:${file.size||0}:${file.lastModified||0}`:'';
  return JSON.stringify({content,layers,date:dateInput.value,cover:pendingCover,memoryCover:fileKey(pendingMemoryCover),music:fileKey(pendingMusicFile),removePendingMemoryCover,removePendingMusic,confirmations:LumaPresentation.confirmations});
}
async function previewEditorInvitation(){
  const signature=editorStateSignature();
  document.getElementById('inviteCoverImage').src=pendingCover;
  if(dateInput.value)updateDateContent(new Date(dateInput.value));
  applyInvitationContent(invitationContentFromForm());
  if(!isGuestDraft())await refreshPublicMemories();
  activeEditorPreviewSignature=signature;
  openInvitation();
}
document.getElementById('editorPreviewBtn').onclick=previewEditorInvitation;
document.getElementById('inviteEditorForm').onsubmit=async e=>{
  e.preventDefault();
  if(reviewedEditorSignature!==editorStateSignature()){
    toast('Önce davetiyenin son hâlini incele. Önizlemeyi kapattıktan sonra kaydetmeye devam edebilirsin.');
    await previewEditorInvitation();
    return;
  }
  if(isGuestDraft()){beginGuestAuth('register');return}
  const form=e.currentTarget,button=form.querySelector('button[type="submit"]');
  if(button?.disabled)return;
  const contentData=invitationContentFromForm(),date=new Date(dateInput.value);
  if(Number.isNaN(date.getTime())){toast('Lütfen geçerli bir etkinlik tarihi seçin.');return}
  const cover=pendingCover,musicFile=pendingMusicFile,removeMusic=removePendingMusic;
  const originalLabel=button?.textContent;
  if(button){button.disabled=true;button.textContent='Kaydediliyor...'}
  try{
    if(!sessionStorage.getItem('lumaAdminJwt'))throw new Error('Oturumunuz sona ermiş. Lütfen tekrar giriş yapın.');
    let token=guestDraftPending?'':await ensureEventToken();
    if(!token){
      if(eventSyncError)throw new Error(eventSyncError);
      if(eventList().length&&!guestDraftPending)throw new Error('Etkinlik bilgileri eksik. Sayfayı yenileyip tekrar deneyin.');
      if(!contentData.names)throw new Error('Lütfen etkinlik veya ev sahibi adını girin.');
      const created=await LumaEventData.createEvent({name:contentData.names,event_date:date.toISOString(),venue:contentData.venue,city:contentData.location});
      window._lumaEvents=[...eventList(),created];
      sessionStorage.setItem('lumaActiveEventSlug',created.id);
      token=created.private_token;
      setupEventSwitcher();
    }
    contentData.visual_layers=await LumaVisualLayers.persist(token);
    const savePayload={...contentData,event_date:date.toISOString(),city:contentData.location};
    if(!savePayload.names)savePayload.names=currentEventMeta().name||'';
    await LumaEventData.saveInvitation(token,savePayload);
    if(cover===defaultCover)await LumaEventData.removeCover(token);
    else if(typeof cover==='string'&&(cover.startsWith('data:')||cover.startsWith('blob:')))await LumaEventData.uploadCover(token,cover);
    if(removeMusic)await LumaEventData.removeMusic(token);else if(musicFile)await LumaEventData.uploadMusic(token,musicFile);
    if(removePendingMemoryCover)await LumaEventData.removeMemoryCover(token);else if(pendingMemoryCover)await LumaEventData.uploadMemoryCover(token,pendingMemoryCover);
    await loadSavedMusic();
    eventDate=date;updateDateContent(date);
    applyInvitationContent(contentData);
    pendingMusicFile=undefined;removePendingMusic=false;pendingMemoryCover=undefined;removePendingMemoryCover=false;guestDraftPending=false;guestDraftSnapshot=null;document.getElementById('publicMemoryFallback').src=LumaEventData.cache.invitation?.memory_cover_url||defaultCover;LumaInvitationProgress.markSaved();updateStorageCard();updateDashboard();toast('Davetiye içeriği ve görünümü kaydedildi.');
  }catch(err){toast(err?.message||'Davetiye ayarları kaydedilemedi.')}
  finally{if(button){button.disabled=false;button.textContent=originalLabel}}
};
function inviteMonogram(names){
  const parts=String(names||'').split(/\s*(?:&|\+|,|\s(?:ve|ile|and)\s)\s*/i).map(part=>part.trim()).filter(Boolean);
  if(!parts.length)return '';
  if(parts.length===1){const word=parts[0].split(/\s+/)[0];return word.length<=12?word:word[0].toLocaleUpperCase('tr-TR')}
  return parts.slice(0,2).map(part=>part[0].toLocaleUpperCase('tr-TR')).join(' & ');
}
// An event may not have a date yet: then nothing pretends the day has come.
function hasEventDate(meta=currentEventMeta()){return Boolean((typeof dateInput!=='undefined'&&dateInput?.value)||LumaEventData.cache.invitation?.event_date||meta?.date)}
function greetingFor(hour){return hour>=5&&hour<12?'Günaydın':hour>=12&&hour<18?'İyi günler':hour>=18&&hour<22?'İyi akşamlar':'İyi geceler'}
function dashboardSummaryFor(dated,days,now=new Date(),date=null){
  if(!dated)return 'Başlamak için etkinlik tarihini “Davetiye” bölümünden seçin.';
  if(date&&date.toDateString()===now.toDateString())return 'Bugün büyük gün! Yanıtlar ve anılar burada toplanıyor.';
  if(days>0)return `Etkinliğe ${days} gün kaldı. İşte bugünkü özet.`;
  return 'Etkinlik geride kaldı; misafirlerinizin anıları burada toplanmaya devam ediyor.';
}
function renderDashboardHeading(dated,days,date){
  const now=new Date(),today=document.getElementById('dashboardToday');if(!today)return;
  today.textContent=trDate(now,{day:'numeric',month:'long',year:'numeric',weekday:'long'}).toLocaleUpperCase('tr-TR');
  document.getElementById('dashboardGreeting').textContent=greetingFor(now.getHours());
  document.getElementById('dashboardSummary').textContent=dashboardSummaryFor(dated,days,now,date);
}
function eventDateFor(meta){return LumaDates.parse(meta.date||LumaEventData.cache.invitation?.event_date||Date.now())}
function tick(){const meta=currentEventMeta(),dated=hasEventDate(meta),date=Number.isNaN(eventDate.getTime())?eventDateFor(meta):eventDate,countdown=countdownValues(date);renderDashboardHeading(dated,countdown.diff?countdown.days:0,dated?date:null);if(!dated){document.getElementById('daysRemaining').textContent='Tarih henüz seçilmedi';document.getElementById('dashboardDateTime').textContent=`${meta.name||'Etkinlik'} · Tarihi “Davetiye” bölümünden seçebilirsiniz`;document.getElementById('sidebarDaysRemaining').textContent='Etkinlik tarihini seçin.';document.getElementById('dashboardDate').textContent='Tarih seçilmedi';document.querySelectorAll('.mini-countdown b').forEach(el=>el.childNodes[0].nodeValue='–');return}document.getElementById('daysRemaining').textContent=countdown.diff?`${countdown.days} gün kaldı`:'Etkinlik günü geldi';document.getElementById('dashboardDateTime').textContent=`${meta.name||'Etkinlik'} · ${trDate(date,{day:'numeric',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'})}`;document.getElementById('sidebarDaysRemaining').textContent=countdown.diff?`Etkinliğinize ${countdown.days} gün kaldı.`:'Etkinlik günü geldi.';document.querySelectorAll('.mini-countdown b').forEach((el,i)=>el.childNodes[0].nodeValue=countdown.nums[i]);document.querySelectorAll('#publicCountdown b').forEach((el,i)=>el.textContent=countdown.nums[i])}
function countdownValues(date){const diff=Math.max(0,date-new Date()),values=[Math.floor(diff/864e5),Math.floor(diff/36e5)%24,Math.floor(diff/6e4)%60,Math.floor(diff/1e3)%60];return {diff,days:values[0],nums:values.map(value=>String(value).padStart(2,'0'))}}
LumaGallery.bindFavoriteFilter();
LumaGallery.bindStatusFilters();
if(sessionStorage.getItem('lumaAdminJwt'))document.documentElement.classList.add('luma-booting');
initializeAccess();
(async()=>{
  try{
  if(LumaConfig.publicEventToken()){
    const access=await LumaGuestAccess.prepare(LumaConfig.publicEventToken());
    if(!access.ok){showGuestAccessProblem(access);return}
    const loaded=await refreshEventData();
    if(!loaded){showPublicLoadError();return}
    hydrateEventUI();
  }else if(sessionStorage.getItem('lumaAdminJwt')){
    await syncBackendEvents();
    await refreshAdminProfile();
    await loadContacts();
    showView(window._lumaPendingView||'overview');
  }else{
    setupEventSwitcher();
  }
  await syncPhotoCounts();
  updateDashboard();
  renderGuestTable();
  tick();
  setInterval(tick,1000);
  if(LumaConfig.publicEventToken()){
    if(LumaConfig.shouldOpenUploadModal()){
      if(LumaEventData.uploadsEnabled())openGuestUploadEntry();
      else{document.getElementById('closeInvite')?.classList.add('hidden');toast('Bu etkinlik için fotoğraf yükleme kapalı.');loadSavedMusic().finally(()=>openInvitation())}
    }else{document.getElementById('closeInvite').classList.add('hidden');loadSavedMusic().finally(()=>openInvitation())}
  }
  else loadSavedMusic();
  }finally{document.documentElement.classList.remove('luma-booting')}
})();


function showPublicLoadError(){
  document.getElementById('publicLoadError').classList.remove('hidden');
  document.getElementById('publicLoadErrorText').textContent=LumaEventData.lastError||'Davetiye şu anda yüklenemedi.';
  document.getElementById('eventUnlockForm').classList.toggle('hidden',!LumaEventData.accessRequired);
  document.getElementById('retryPublicLoad').classList.toggle('hidden',LumaEventData.accessRequired||LumaEventData.personalRequired);
}
// Personal links: a further device asks for the code sent to the guest's e-mail.
function showGuestAccessProblem(result){
  const box=document.getElementById('publicLoadError'),form=document.getElementById('guestCodeForm');
  box.classList.remove('hidden');
  box.querySelector('h1').textContent=result.codeRequired?'Davetiyenizi doğrulayın':'Davetiye açılamadı';
  document.getElementById('publicLoadErrorText').textContent=result.codeRequired?`${result.message} Kod ${result.emailHint} adresine gönderildi.`:result.error;
  form.classList.toggle('hidden',!result.codeRequired);
  document.getElementById('eventUnlockForm').classList.add('hidden');
  document.getElementById('retryPublicLoad').classList.toggle('hidden',Boolean(result.codeRequired));
  if(result.codeRequired)document.getElementById('guestCode').focus();
}
document.getElementById('guestCodeForm').onsubmit=async e=>{
  e.preventDefault();
  const button=e.currentTarget.querySelector('button[type="submit"]'),feedback=document.getElementById('guestCodeFeedback'),token=LumaConfig.publicEventToken();
  button.disabled=true;feedback.textContent='';
  const result=await LumaGuestAccess.open(token,LumaGuestAccess.link,document.getElementById('guestCode').value.trim());
  if(result.ok){location.replace(location.pathname+location.search);return}
  feedback.textContent=result.message||result.error||'Kod doğrulanamadı.';button.disabled=false;
};
document.getElementById('guestCodeResend').onclick=async e=>{
  const button=e.currentTarget;button.disabled=true;
  const result=await LumaGuestAccess.open(LumaConfig.publicEventToken(),LumaGuestAccess.link);
  document.getElementById('guestCodeFeedback').textContent=result.ok?'':'Yeni bir kod istendi. E-postanızı kontrol edin; bir dakika içinde gelmezse tekrar deneyin.';
  if(result.ok){location.replace(location.pathname+location.search);return}
  setTimeout(()=>{button.disabled=false},60000);
};
document.getElementById('retryPublicLoad').onclick=()=>location.reload();
document.getElementById('exportGuestsBtn').onclick=async e=>{
  const button=e.currentTarget;button.disabled=true;
  try{
    const token=await ensureEventToken();
    if(!token)throw new Error('Dışa aktarmak için bir etkinlik seçin.');
    const response=await fetch(`${LumaConfig.apiBase}/api/admin/events/${encodeURIComponent(token)}/guests.csv`,{headers:LumaConfig.adminAuthHeaders()});
    if(!response.ok)throw new Error(response.status===401?'Oturumunuz sona ermiş. Lütfen tekrar giriş yapın.':'Misafir listesi dışa aktarılamadı.');
    const url=URL.createObjectURL(await response.blob()),link=document.createElement('a');
    link.href=url;link.download='luma-misafirler.csv';document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }catch(err){toast(err.message||'Dışa aktarma başarısız.')}finally{button.disabled=false}
};

function openRsvpLink(guest){
  if(currentEventMeta().invite_mode==='personal')return openPersonalLink(guest);
  document.querySelector('.modal-card').classList.remove('media-viewer-card');delete modal.dataset.viewer;
  content.innerHTML='<h2>Kişisel RSVP bağlantısı</h2><p>Yeni bağlantı oluşturmak, bu misafirin önceki RSVP bağlantısını geçersiz kılar.</p><button type="button" id="issueRsvpLink">Yeni kişisel bağlantı oluştur</button><div id="rsvpLinkResult" role="status"></div>';
  modal.classList.remove('hidden');
  content.querySelector('h2').textContent=`${guest.name} · Kişisel RSVP bağlantısı`;
  document.getElementById('issueRsvpLink').onclick=async e=>{
    const button=e.currentTarget;button.disabled=true;
    const result=document.getElementById('rsvpLinkResult');
    try{
      const token=await ensureEventToken();
      const response=await fetch(`${LumaConfig.apiBase}/api/admin/events/${encodeURIComponent(token)}/guests/${encodeURIComponent(guest.id)}/rsvp-link`,{method:'POST',headers:LumaConfig.adminAuthHeaders()});
      if(!response.ok)throw new Error('Kişisel bağlantı oluşturulamadı.');
      const data=await response.json();result.replaceChildren();LumaRsvpAccess.showLink(result,token,guest.email,data.edit_token);button.textContent='Bağlantı oluşturuldu';
    }catch(error){result.textContent=error.message;button.disabled=false}
  };
}

document.getElementById('downloadAlbumBtn').onclick=async e=>{
  const button=e.currentTarget;button.disabled=true;button.textContent='Albüm hazırlanıyor...';
  try{
    const token=await ensureEventToken();if(!token)throw new Error('Önce bir etkinlik seçin.');
    const response=await fetch(`${LumaConfig.apiBase}/api/admin/events/${encodeURIComponent(token)}/album.zip`,{headers:LumaConfig.adminAuthHeaders()});
    if(!response.ok){const error=await response.json().catch(()=>({}));throw new Error(error.detail||'Albüm indirilemedi.')}
    const url=URL.createObjectURL(await response.blob()),link=document.createElement('a');link.href=url;link.download='luma-album.zip';document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }catch(error){toast(error.message)}finally{button.disabled=false;button.textContent='Albümü indir (ZIP)'}
};

// Personal-link events: the guest's own link (stable until reset) and the devices that opened it.
async function openPersonalLink(guest){
  document.querySelector('.modal-card').classList.remove('media-viewer-card');delete modal.dataset.viewer;
  content.innerHTML='<h2 id="personalLinkTitle"></h2><p>Bu bağlantı yalnızca bu misafir içindir. İlk açıldığı cihazlara bağlanır; başka biri açmaya çalışırsa misafirin e-postasına gelen kod gerekir.</p><div id="personalLinkBody" role="status">Bağlantı hazırlanıyor...</div>';
  document.getElementById('personalLinkTitle').textContent=`${guest.name} · Kişisel davet bağlantısı`;
  modal.classList.remove('hidden');
  const token=await ensureEventToken(),body=document.getElementById('personalLinkBody');
  const render=data=>{
    body.innerHTML='<input id="personalLinkUrl" readonly aria-label="Kişisel davet bağlantısı" style="width:100%"><p id="personalLinkDevices"></p><label class="invite-message-field"><span>WHATSAPP MESAJI</span><textarea id="inviteMessageTemplate" rows="4" maxlength="1000"></textarea><small>{ad}, {etkinlik} ve {bağlantı} kendiliğinden doldurulur. Mesaj bu cihazda bu etkinlik için saklanır.</small></label><p id="inviteSentState" class="personal-link-note"></p><div class="personal-link-actions"><button type="button" id="whatsappPersonalLink" class="create-btn whatsapp-btn">WhatsApp\'tan gönder</button><button type="button" id="copyPersonalLink" class="ghost-btn">Bağlantıyı kopyala</button><button type="button" id="resetPersonalLink" class="ghost-btn">Bağlantıyı yenile</button></div><p class="personal-link-note">Yenilerseniz eski bağlantı ve onunla açılmış cihazlar hemen çalışmaz; misafire yeni bağlantıyı göndermeniz gerekir.</p>';
    document.getElementById('personalLinkUrl').value=data.url;
    document.getElementById('personalLinkDevices').textContent=`${data.device_count?`${data.device_count} cihazda açıldı.`:'Henüz açılmadı.'} İlk ${data.device_allowance} cihaz bağlantıyla doğrudan açılır; sonrası misafirin e-postasına gelen kodla.`;
    const templateInput=document.getElementById('inviteMessageTemplate');templateInput.value=LumaInviteSender.template(currentEventId());
    templateInput.oninput=()=>LumaInviteSender.saveTemplate(currentEventId(),templateInput.value);
    const sentState=()=>{const current=readData().guests.find(g=>g.id===guest.id)||guest;document.getElementById('inviteSentState').textContent=`Durum: ${LumaInviteSender.STATUS_LABELS[LumaInviteSender.status(current)]}${current.invite_sent_at?` · son gönderim ${new Date(current.invite_sent_at).toLocaleString('tr-TR',{dateStyle:'short',timeStyle:'short'})}`:''}${current.phone?'':' · Telefon eklemediyseniz WhatsApp açılınca kişiyi siz seçersiniz.'}`};sentState();
    document.getElementById('whatsappPersonalLink').onclick=()=>sendInviteWhatsApp(readData().guests.find(g=>g.id===guest.id)||guest,templateInput.value).then(sentState);
    document.getElementById('copyPersonalLink').onclick=async e=>{const button=e.currentTarget;const text=LumaInviteSender.message(templateInput.value,{name:guest.name,eventName:currentEventMeta().name,url:data.url});try{await navigator.clipboard.writeText(text);button.textContent='Mesaj kopyalandı';LumaInviteSender.markSent(token,guest.id).then(()=>refreshGuestViews()).then(sentState).catch(()=>{})}catch{document.getElementById('personalLinkUrl').select();button.textContent='Seçip kopyalayın'}};
    document.getElementById('resetPersonalLink').onclick=async e=>{
      if(!confirm(`${guest.name} için yeni bağlantı oluşturulsun mu? Eski bağlantı hemen çalışmaz.`))return;
      e.currentTarget.disabled=true;
      try{render(await LumaGuestAccess.adminLink(token,guest.id,true));toast('Yeni bağlantı oluşturuldu. Misafire gönderin.');refreshGuestViews().catch(()=>{})}catch(error){toast(error.message);e.currentTarget.disabled=false}
    };
  };
  try{render(await LumaGuestAccess.adminLink(token,guest.id))}catch(error){body.textContent=error.message}
}

async function sendInviteWhatsApp(guest,template){
  if(!guest)return;
  try{await LumaInviteSender.send(guest,{eventToken:await ensureEventToken(),eventId:currentEventId(),eventName:currentEventMeta().name,template,refresh:refreshGuestViews});toast('WhatsApp açıldı. Mesajı gönderdiğinizde misafir “Gönderildi” olarak görünür.')}catch(error){toast(error.message||'WhatsApp açılamadı.')}
}

// Guests: the owner's slide show, when shared and not empty.
async function showSlideshowLink(token){
  const link=document.getElementById('watchSlideshowBtn');if(!link||LumaGuestAccess.uploadOnly)return;
  try{
    const response=await fetch(`${LumaConfig.apiBase}/api/events/${encodeURIComponent(token)}/slideshow`);
    const data=response.ok?await response.json():null;
    link.href=`/e/${encodeURIComponent(token)}/slayt`;
    link.classList.toggle('hidden',!(data&&data.slides&&data.slides.length));
  }catch{link.classList.add('hidden')}
}
document.getElementById('openSlideshowEditor').onclick=async()=>{const token=await ensureEventToken();if(!token){toast('Önce bir etkinlik seçin.');return}LumaSlideshowEditor.open(token)};

document.getElementById('eventUnlockForm').onsubmit=async e=>{
  e.preventDefault();const button=e.currentTarget.querySelector('button'),feedback=document.getElementById('eventUnlockFeedback');button.disabled=true;feedback.textContent='';
  try{
    const token=LumaConfig.publicEventToken();
    const response=await fetch(`${LumaConfig.apiBase}/api/events/${encodeURIComponent(token)}/unlock`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code:document.getElementById('eventUnlockCode').value})});
    if(!response.ok){const error=await response.json().catch(()=>({}));throw new Error(typeof error.detail==='string'?error.detail:'Kod doğrulanamadı.')}
    document.getElementById('eventUnlockCode').value='';location.reload();
  }catch(error){feedback.textContent=error.message;button.disabled=false}
};

function memoryRetentionPayload(){
  const meta=currentEventMeta(),enabled=document.getElementById('eventSettingsRetentionEnabled').checked;
  if(!enabled)return meta.memory_delete_at?{memory_delete_at:null}:{};
  const input=document.getElementById('eventSettingsRetentionDate').value,date=new Date(input);
  if(!input||Number.isNaN(date.getTime()))throw new Error('Geçerli bir silme tarihi seçin.');
  if(meta.memory_delete_at&&LumaDates.toLocalInput(meta.memory_delete_at)===input)return {};
  if(date.getTime()<Date.now()+24*60*60*1000)throw new Error('Silme tarihi en az 24 saat sonrası olmalı.');
  if(!document.getElementById('eventSettingsRetentionConfirm').checked)throw new Error('Anıların kalıcı silinmesini onaylayın.');
  return {memory_delete_at:date.toISOString(),confirm_memory_deletion:true};
}
