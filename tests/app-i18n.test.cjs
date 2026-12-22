const {test}=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const path=require('node:path');
// The English layer for the signed-in app: a dictionary of exact Turkish texts plus a few patterns for texts with numbers or names.
const i18n=require('../js/app-i18n.js');
const app=fs.readFileSync(path.join(__dirname,'../app.html'),'utf8');
const source=fs.readFileSync(path.join(__dirname,'../js/app-i18n.js'),'utf8');

test('known texts are translated and their surrounding spaces kept',()=>{
 assert.equal(i18n.translate('Davetiyeni özelleştir'),'Customize your invitation');
 assert.equal(i18n.translate('  Kaldır\n'),'  Remove\n');
 assert.equal(i18n.translate('Değişiklikleri Kaydet'),'Save Changes');
});

test('editor texts without Turkish letters are translated too',()=>{
 for(const text of ['Temel bilgiler','Davetiye renkleri','Sade Beyaz','Kurumsal etkinlik','Kapak','Etkinlik yok'])assert.ok(i18n.translate(text),text);
 assert.equal(i18n.translate('12 KB uygulama verisi'),'12 KB of app data');
});

test('unknown texts, such as names the user typed, stay as they are',()=>{
 assert.equal(i18n.translate('Ayşe & Mehmet'),null);
 assert.equal(i18n.translate('   '),null);
 assert.equal(i18n.translate(undefined),null);
});

test('patterns translate texts with numbers and names',()=>{
 assert.equal(i18n.translate('3 / 8 tamamlandı'),'3 of 8 done');
 assert.equal(i18n.translate('Davetiye arka planı renk seçici'),'Invitation background color picker');
 assert.equal(i18n.translate('Toplam 12 kayıtlı kişi'),'12 registered people in total');
 assert.equal(i18n.translate('"Düğün" etkinliğine geçildi.'),'Switched to "Düğün".');
});

test('every dictionary entry is a real translation',()=>{
 for(const [turkish,english] of Object.entries(i18n.DICTIONARY)){
  assert.ok(english.trim(),`empty English for ${turkish}`);
  assert.notEqual(turkish,english);
  assert.equal(turkish,turkish.trim(),`key with spaces: ${JSON.stringify(turkish)}`);
 }
});

test('English never feeds back into the dictionary or the patterns',()=>{
 for(const english of Object.values(i18n.DICTIONARY)) assert.equal(i18n.translate(english),null,english);
});

test('the panel layer never translates the invitation, its error page or guest pages',()=>{
 assert.match(i18n.SKIP,/#invitation/);
 assert.match(i18n.SKIP,/#publicLoadError/);
 assert.match(i18n.SKIP,/textarea/);
 assert.match(source,/const guestPage = Boolean\(window\.LumaConfig && LumaConfig\.publicEventToken && LumaConfig\.publicEventToken\(\)\);/);
 assert.ok(source.indexOf('if (guestPage) return;')<source.indexOf('function addSwitch('),'guest pages stop before the panel layer starts');
});

test('the language uses the same saved choice as the landing page',()=>{
 assert.equal(i18n.STORAGE_KEY,'lumaLandingLanguage');
 const store=v=>({getItem:()=>v});
 assert.equal(i18n.storedLanguage(store('en'),'tr-TR'),'en');
 assert.equal(i18n.storedLanguage(store('tr'),'en-US'),'tr');
 assert.equal(i18n.storedLanguage(store(null),'de-DE'),'en');
 assert.equal(i18n.storedLanguage(store(null),'tr-TR'),'tr');
 assert.equal(i18n.storedLanguage({getItem(){throw new Error('blocked')}},'tr'),'tr');
});

test('app.html loads the layer last, after the app scripts',()=>{
 const scripts=[...app.matchAll(/<script src="([^"?]+)/g)].map(m=>m[1]);
 assert.equal(scripts.at(-1),'/js/app-i18n.js');
});

test('an English invitation translates its forms, notices and times for guests',()=>{
 assert.equal(i18n.translateInvitation('Katılacağım'),"I'll be there");
 assert.equal(i18n.translateInvitation('Yanıtımı Gönder'),'Send My Answer');
 assert.equal(i18n.translateInvitation('Saat 19:00'),'At 19:00');
 assert.equal(i18n.translateInvitation('12 fotoğraf seçildi · daha ekle'),'12 photos selected · add more');
 assert.equal(i18n.translateInvitation('Ayşe & Mehmet'),null);
 for(const [turkish,english] of Object.entries(i18n.INVITATION_DICTIONARY)){assert.notEqual(turkish,english);assert.equal(i18n.translateInvitation(english),null,english)}
});

test('the invitation language is applied by the editor and switches back cleanly',()=>{
 const editor=require('./helpers/main-source.cjs')();
 assert.match(editor,/window\.LumaAppI18n\?\.setInvitationLanguage\?\.\(invitationLanguage\)/);
 assert.match(source,/if \(invitationLanguage === 'tr'\) node\.nodeValue = saved\.tr;/);
 assert.match(editor,/english \? `At \$\{time\}` : `Saat \$\{time\}`/);
});
