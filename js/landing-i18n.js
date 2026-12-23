(() => {
  'use strict';

  // English is the source HTML; keep its original DOM values for switching back.
  const translations = [
    ['.skip-link', 'İçeriğe geç'],
    ['nav a[href="#invitations"]', 'Davetiyeler'],
    ['nav a[href="#guests"]', 'Misafirler'],
    ['nav a[href="#photos"]', 'Fotoğraflar'],
    ['nav a[href="#questions"]', 'Sorular'],
    ['#hero-title', 'Her kutlama kişisel bir dokunuşla başlar.'],
    ['.hero .split-copy>p', 'Güzel bir davetiye, kolay bir katılım yanıtı, her fotoğraf ve mesaj için tek bir yer.'],
    ['.hero-actions .button-quiet', 'Örnek davetiyeyi gör'],
    ['#themes-title', 'Misafirin önce açılışı hatırlar.'],
    ['.themes-hint', 'Birine dokun, burada açılsın.'],
    ['[data-rail="-1"]', 'Önceki davetiyeler', 'aria-label'],
    ['[data-rail="1"]', 'Diğer davetiyeler', 'aria-label'],
    ['[data-theme="doors"] h3', 'Kemerli Kapı'],
    ['[data-theme="doors"]>p', 'Kabartma kâğıt kapılar açılır, sonra her sahne kaydırdıkça ilerler.'],
    ['[data-theme="doors"] .theme-front', 'Kemerli Kapı davetiyesini aç', 'aria-label'],
    ['[data-theme="curtain"] h3', 'Saten Perde'],
    ['[data-theme="curtain"]>p', 'İpi çek, perde açılsın. Kaydırdıkça sahne ışıkları bölümden bölüme geçer.'],
    ['[data-theme="curtain"] .theme-front', 'Saten Perde davetiyesini aç', 'aria-label'],
    ['[data-theme="stamp"] h3', 'Pul'],
    ['[data-theme="stamp"]>p', 'Pul tam ekran fotoğrafa büyür, kaydırdıkça kartpostallar üst üste gelir.'],
    ['[data-theme="stamp"] .theme-front', 'Pul davetiyesini aç', 'aria-label'],
    ['[data-theme="envelope"] h3', 'Mühürlü Zarf'],
    ['[data-theme="envelope"]>p', 'Zarf altın astarıyla açılır, eller fiyongu çözer, bilgiler kaydırdıkça zarftan kart kart yükselir.'],
    ['[data-theme="envelope"] .theme-front', 'Mühürlü Zarf davetiyesini aç', 'aria-label'],
    ['#tab-wedding span', 'Düğün'],
    ['#tab-birthday span', 'Doğum günü'],
    ['#tab-party span', 'Parti'],
    ['#tab-trip span', 'Gezi'],
    ['#tab-greeting span', 'Tebrik kartı'],
    ['#tab-corporate span', 'Kurumsal'],
    ['[data-theme="cake"] h3', 'Pasta'],
    ['[data-theme="cake"]>p', 'Bir dokunuşla mumlar söner. Misafirler cupcake’ten ısırık alır, makaronları ayırır.'],
    ['[data-theme="cake"] .theme-front', 'Pasta davetiyesini aç', 'aria-label'],
    ['[data-theme="fireworks"] h3', 'Havai Fişek'],
    ['[data-theme="fireworks"]>p', 'Deniz kenarında bir gece ve gökyüzüne kıvılcımlarla yazılan bir isim.'],
    ['[data-theme="fireworks"] .theme-front', 'Havai Fişek davetiyesini aç', 'aria-label'],
    ['[data-theme="castle"] h3', 'Prenses Şatosu'],
    ['[data-theme="castle"]>p', 'Kart açılır, içinden kâğıttan bir şato yükselir.'],
    ['[data-theme="castle"] .theme-front', 'Prenses Şatosu davetiyesini aç', 'aria-label'],
    ['[data-theme="race"] h3', 'Yarış Pisti'],
    ['[data-theme="race"]>p', 'Işıklar söner, araba kalkar ve kaydırdıkça pistte ilerler.'],
    ['[data-theme="race"] .theme-front', 'Yarış Pisti davetiyesini aç', 'aria-label'],
    ['[data-theme="forest"] h3', 'Orman'],
    ['[data-theme="forest"]>p', 'Yapraklar aralanır, kaydırdıkça gelincikler ve papatyalar açar.'],
    ['[data-theme="forest"] .theme-front', 'Orman davetiyesini aç', 'aria-label'],
    ['[data-theme="balloons"] h3', 'Altın Balon'],
    ['[data-theme="balloons"]>p', 'Kutu açılır, yeni yaş altın folyo balonlarla yükselir.'],
    ['[data-theme="balloons"] .theme-front', 'Altın Balon davetiyesini aç', 'aria-label'],
    ['[data-theme="space"] h3', 'Uzay'],
    ['[data-theme="space"]>p', 'Roket Ay’dan kalkar, kaydırdıkça gezegenler geçer.'],
    ['[data-theme="space"] .theme-front', 'Uzay davetiyesini aç', 'aria-label'],
    ['[data-theme="newyear"] h3', 'Yılbaşı'],
    ['[data-theme="newyear"]>p', 'Saate dokun, gece yarısını vursun, altın konfeti dökülsün.'],
    ['[data-theme="newyear"] .theme-front', 'Yılbaşı davetiyesini aç', 'aria-label'],
    ['[data-theme="halloween"] h3', 'Halloween'],
    ['[data-theme="halloween"]>p', 'Balkabağının mumu yanar, yarasalar havalanır.'],
    ['[data-theme="halloween"] .theme-front', 'Halloween davetiyesini aç', 'aria-label'],
    ['[data-theme="disco"] h3', 'Disko'],
    ['[data-theme="disco"]>p', 'Aynalı küre döner, ışıkları bütün davetiyede gezinir.'],
    ['[data-theme="disco"] .theme-front', 'Disko davetiyesini aç', 'aria-label'],
    ['[data-theme="concert"] h3', 'Konser'],
    ['[data-theme="concert"]>p', 'Sahne ışıkları yanar, seyirciler ellerini kaldırır.'],
    ['[data-theme="concert"] .theme-front', 'Konser davetiyesini aç', 'aria-label'],
    ['[data-theme="baby"] h3', 'Bebek Balonu'],
    ['[data-theme="baby"]>p', 'Bulutlar aralanır, ayıcık balonuyla yükselir; baby shower için.'],
    ['[data-theme="baby"] .theme-front', 'Bebek Balonu davetiyesini aç', 'aria-label'],
    ['[data-theme="cruise"] h3', 'Gemi Turu'],
    ['[data-theme="cruise"]>p', 'Bilet kopar, gemi açık denizde ilerler.'],
    ['[data-theme="cruise"] .theme-front', 'Gemi Turu davetiyesini aç', 'aria-label'],
    ['[data-theme="coach"] h3', 'Otobüs Turu'],
    ['[data-theme="coach"]>p', 'Tur otobüsü yeşil bir vadiden geçer.'],
    ['[data-theme="coach"] .theme-front', 'Otobüs Turu davetiyesini aç', 'aria-label'],
    ['[data-theme="seaside"] h3', 'Deniz Kenarı'],
    ['[data-theme="seaside"]>p', 'Turkuaz deniz, kumsala vuran dalgalar ve şemsiyeler.'],
    ['[data-theme="seaside"] .theme-front', 'Deniz Kenarı davetiyesini aç', 'aria-label'],
    ['[data-theme="historic"] h3', 'Tarihi Gezi'],
    ['[data-theme="historic"]>p', 'Antik bir tapınak ve üstünden geçen bulutlar.'],
    ['[data-theme="historic"] .theme-front', 'Tarihi Gezi davetiyesini aç', 'aria-label'],
    ['[data-theme="winter"] h3', 'Kış Tatili'],
    ['[data-theme="winter"]>p', 'Karlı dağlara usul usul kar yağar.'],
    ['[data-theme="winter"] .theme-front', 'Kış Tatili davetiyesini aç', 'aria-label'],
    ['[data-theme="bouquet"] h3', 'Çiçek'],
    ['[data-theme="bouquet"]>p', 'Kart açılır, içinden bir buket yükselir; anneler ve teşekkürler için.'],
    ['[data-theme="bouquet"] .theme-front', 'Çiçek tebrik kartını aç', 'aria-label'],
    ['[data-theme="hearts"] h3', 'Kalp'],
    ['[data-theme="hearts"]>p', 'Güller ve parlak kalpler; sevdiğin için.'],
    ['[data-theme="hearts"] .theme-front', 'Kalp tebrik kartını aç', 'aria-label'],
    ['[data-theme="celebration"] h3', 'Kutlama'],
    ['[data-theme="celebration"]>p', 'Balonlar ve bir hediye; içinde kendi fotoğrafın ve mesajın.'],
    ['[data-theme="celebration"] .theme-front', 'Kutlama tebrik kartını aç', 'aria-label'],
    ['[data-theme="formal"] h3', 'Resmi'],
    ['[data-theme="formal"]>p', 'Grafit ve altın; yeni iş ya da terfi kutlamaları için.'],
    ['[data-theme="formal"] .theme-front', 'Resmi tebrik kartını aç', 'aria-label'],
    ['[data-theme="badge"] h3', 'Yaka Kartı'],
    ['[data-theme="badge"]>p', 'Askılı bir yaka kartı; deseni etkinliğin adından çizilir.'],
    ['[data-theme="badge"] .theme-front', 'Yaka Kartı davetiyesini aç', 'aria-label'],
    ['[data-theme="award"] h3', 'Ödül Gecesi'],
    ['[data-theme="award"]>p', 'Yaka kartının grafit ve şampanya hâli; gala ve ödül geceleri için.'],
    ['[data-theme="award"] .theme-front', 'Ödül Gecesi davetiyesini aç', 'aria-label'],
    ['[data-theme="conference"] h3', 'Konferans'],
    ['[data-theme="conference"]>p', 'Yaka kartının petrol yeşili ve hardal hâli; konferans ve buluşmalar için.'],
    ['[data-theme="conference"] .theme-front', 'Konferans davetiyesini aç', 'aria-label'],
    ['[data-theme="gala"] h3', 'Gala Gecesi'],
    ['[data-theme="gala"]>p', 'Gece mavisi saten perde açılır, akşam başlar.'],
    ['[data-theme="gala"] .theme-front', 'Gala Gecesi davetiyesini aç', 'aria-label'],
    ['.themes-more span', 'Daha fazla özelleştirilebilir davetiye için'],
    ['.themes-more .text-link', 'Giriş yap ', 'firstText'],
    ['.theme .text-link', 'Davetiyenin tamamını gör'],
    ['#themes-greeting .text-link', 'Kartın tamamını gör'],
    ['#guests-title', 'Kim açtı, kim geliyor, tek listede.'],
    ['#guests .split-copy>p', 'Her misafire adıyla karşılayan kendi bağlantısı. WhatsApp ile tek dokunuşta gönder, kime hatırlatacağını gör.'],
    ['.guest-sample', 'Örnek misafir listesi', 'aria-label'],
    ['.guest-sample li:nth-child(1) span', 'Geliyor, 2 kişi'],
    ['.guest-sample li:nth-child(2) span', 'Açtı, yanıt bekliyor'],
    ['.guest-sample li:nth-child(3) span', 'Geliyor'],
    ['.guest-sample li:nth-child(4) span', 'Henüz açmadı'],
    ['#photos-title', 'Geceden kalan her fotoğraf sende.'],
    ['#photos .split-copy>p', 'QR kodu masalara koy. Misafirler uygulama indirmeden, hesap açmadan fotoğraf ve mesaj paylaşsın. Gecede slayt gösterisi olarak oynat, tüm mesajlar tek bir anı defterinde kalsın.'],
    ['.qr-card img', 'Örnek QR kod', 'alt'],
    ['.qr-card figcaption', 'Fotoğrafını paylaş'],
    ['.hero .split-photo img', 'Konfeti yağmurunda gülen gelin ve damat', 'alt'],
    ['#guests .split-photo img', 'Beş yaş mumlu doğum günü pastasının arkasında bir aile', 'alt'],
    ['#photos .split-photo img', 'Avuçlarındaki konfetiyi üfleyen iki arkadaş', 'alt'],
    ['.closing img', 'Bahçede bir sofranın etrafında arkadaşlar, yukarıdan', 'alt'],
    ['#closing-title', 'İlk izlenim hep hatırlansın.'],
    ['a[href="/app.html"]', 'Davetiyeni hazırla'],
    ['.faq-list details:nth-child(4) summary', 'Liora ücretli mi?', 'firstText'],
    ['.faq-list details:nth-child(4) p', 'Hayır, şu anda tüm özellikler ücretsiz.'],
    ['.closing-note', 'Şu anda ücretsiz. Kart bilgisi gerekmez.'],
    ['#faq-title', 'Merak ettiklerin.', 'html'],
    ['.faq-list details:nth-child(1) summary', 'Davetiyeyi etkinliğime göre düzenleyebilir miyim?', 'firstText'],
    ['.faq-list details:nth-child(1) p', 'Evet. Renkleri, fotoğrafları ve ayrıntıları kutlamana göre seçebilirsin. Her etkinliğin görünümü farklı olabilir.'],
    ['.faq-list details:nth-child(2) summary', 'Misafirlerimin hesap açması gerekiyor mu?', 'firstText'],
    ['.faq-list details:nth-child(2) p', 'Hayır. Misafirlerin paylaştığın bağlantıdan davetiyeyi açabilir, katılım bildirebilir, fotoğraf ve mesaj paylaşabilir.'],
    ['.faq-list details:nth-child(3) summary', 'Fotoğraflar ve mesajlar nerede görünür?', 'firstText'],
    ['.faq-list details:nth-child(3) p', 'Etkinliğinin galerisinde ve anı defterinde bir arada durur. Yönetim panelinden görüntüleyip yönetebilirsin.'],
    ['.site-footer p', 'Bizi bir araya getiren anlar için.'],
    ['.legal-links', 'Yasal metinler', 'aria-label'],
    ['.legal-links a[href="/gizlilik"]', 'Gizlilik'],
    ['.legal-links a[href="/aydinlatma"]', 'Aydınlatma Metni'],
    ['.legal-links a[href="/kosullar"]', 'Kullanım Koşulları'],
    ['.legal-contact', 'İletişim:'],
    ['.site-footer .text-link', 'Yukarı dön ', 'firstText'],
    ['.site-header nav', 'Ana gezinme', 'aria-label'],
    ['#mobile-menu', 'Mobil gezinme', 'aria-label'],
    ['.wordmark', 'Liora ana sayfa', 'aria-label'],
  ];

  const nodes = translations.flatMap(([selector, turkish, mode = 'text']) =>
    [...document.querySelectorAll(selector)].map(node => {
      const target = mode === 'firstText' ? node.firstChild : mode === 'lastText' ? node.lastChild : node;
      const get = () => mode === 'html' ? node.innerHTML : mode === 'firstText' || mode === 'lastText' ? target.nodeValue : mode === 'text' ? node.textContent : node.getAttribute(mode);
      const set = value => {
        if (mode === 'html') node.innerHTML = value;
        else if (mode === 'firstText' || mode === 'lastText') target.nodeValue = value;
        else if (mode === 'text') node.textContent = value;
        else node.setAttribute(mode, value);
      };
      const entry = { turkish, english: get(), set };
      return entry;
    })
  );

  let language = 'tr';
  try { language = localStorage.getItem('lumaLandingLanguage') || (navigator.language.toLowerCase().startsWith('tr') ? 'tr' : 'en'); } catch (_) {}
  if (language !== 'tr' && language !== 'en') language = 'tr';
  const title = document.title;
  const description = document.querySelector('meta[name="description"]');
  const englishDescription = description.content;

  function setLanguage(next, persist = true) {
    language = next;
    document.documentElement.lang = language;
    document.title = language === 'tr' ? 'Liora — Her kutlama özel bir davetle başlar' : title;
    description.content = language === 'tr' ? 'Dijital davetiyeni oluştur, katılım yanıtlarını topla; fotoğraf ve mesajları Liora ile bir arada sakla.' : englishDescription;
    nodes.forEach(entry => entry.set(language === 'tr' ? entry.turkish : entry.english));
    document.querySelectorAll('[data-language]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.language === language)));
    if (persist) { try { localStorage.setItem('lumaLandingLanguage', language); } catch (_) {} }
    window.LumaLandingRefresh?.();
  }

  document.querySelectorAll('[data-language]').forEach(button => button.addEventListener('click', () => setLanguage(button.dataset.language)));
  window.LumaLandingI18n = {
    current: () => language,
    menuLabel: open => language === 'tr' ? open ? 'Menüyü kapat' : 'Menüyü aç' : open ? 'Close menu' : 'Open menu'
  };
  setLanguage(language, false);
})();
