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
    ['.hero-copy>p', 'Güzel bir davetiye, kolay bir katılım yanıtı, her fotoğraf ve mesaj için tek bir yer.'],
    ['.hero-actions .text-link', 'Örnek davetiyeyi gör ', 'firstText'],
    ['.hero-image', 'Bahçe yolunda denize doğru yürüyen bir çift', 'alt'],
    ['#themes-title', 'Misafirin önce açılışı hatırlar.'],
    ['.themes-copy>p', 'Birine dokun, burada açılsın. Gerçek davetiye kaydırdıkça ilerlemeye devam eder.'],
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
    ['.theme .text-link', 'Davetiyenin tamamını gör ', 'firstText'],
    ['#guests-title', 'Kim açtı, kim geliyor, tek listede.'],
    ['.guests .wrap>div>p', 'Her misafire adıyla karşılayan kendi bağlantısı. WhatsApp ile tek dokunuşta gönder, kime hatırlatacağını gör.'],
    ['.guest-sample', 'Örnek misafir listesi', 'aria-label'],
    ['.guest-sample li:nth-child(1) span', 'Geliyor, 2 kişi'],
    ['.guest-sample li:nth-child(2) span', 'Açtı, yanıt bekliyor'],
    ['.guest-sample li:nth-child(3) span', 'Geliyor'],
    ['.guest-sample li:nth-child(4) span', 'Henüz açmadı'],
    ['#photos-title', 'Geceden kalan her fotoğraf sende.'],
    ['.photos>p', 'QR kodu masalara koy. Misafirler uygulama indirmeden, hesap açmadan fotoğraf ve mesaj paylaşsın. Gecede slayt gösterisi olarak oynat, tüm mesajlar tek bir anı defterinde kalsın.'],
    ['.photo-wall img:nth-child(1)', 'Pasta ve mumlarla doğum günü masası', 'alt'],
    ['.photo-wall img:nth-child(2)', 'El yapımı kâğıtta mum mühürlü davetiye', 'alt'],
    ['.photo-wall img:nth-child(3)', 'Nişan yüzükleri ve çiçekler', 'alt'],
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
    ['.site-footer>p', 'Bizi bir araya getiren anlar için.'],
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
