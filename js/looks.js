// Ready-made looks: one click sets the envelope, the invitation colours and the font together.
// The owner can still change any single setting afterwards; nothing is saved until "Kaydet".
window.LumaLooks = {
  EVENT_TYPES: {
    wedding: 'Düğün', engagement: 'Nişan', nikah: 'Nikâh', henna: 'Kına gecesi', circumcision: 'Sünnet düğünü',
    birthday: 'Doğum günü', baby_shower: 'Baby shower', corporate: 'Kurumsal etkinlik', other: 'Diğer'
  },
  FONTS: { classic: 'Klasik · Zarif serif', modern: 'Modern · Belirgin başlıklar', script: 'El yazısı · İsimler kaligrafik', clean: 'Sade · Yalın yazı' },
  LOOKS: [
    { id: 'kapi-fildisi', name: 'Kemerli Kapı · Fildişi', note: 'Kabartma kâğıt kapılar, fildişi ve zeytin', types: ['wedding', 'engagement', 'nikah'], font: 'script', opening: 'arch_doors',
      envelope: { envelope_color: '#25463B', paper_color: '#FFFDF7', ribbon_color: '#718CA2', seal_motif: 'monogram', seal_color: '#C9AA78' },
      palette: { background: '#F8F5EC', text: '#3B3A33', heading: '#5A5B33', hero_text: '#FFFFFF', details_background: '#F1ECDF', memory_background: '#F8F5EC', memory_text: '#3B3A33', badge_background: '#8A5A4A', badge_text: '#FFFFFF', button_background: '#5A5B33', button_text: '#FFFFFF', countdown_background: '#EFE8D8', countdown_text: '#5A5B33' } },
    { id: 'kapi-adacayi', name: 'Kemerli Kapı · Adaçayı', note: 'Adaçayı yeşili kapılar, kır ve bahçe davetleri için', types: ['wedding', 'nikah', 'baby_shower', 'other'], font: 'script', opening: 'arch_doors',
      envelope: { envelope_color: '#25463B', paper_color: '#DCE5D2', ribbon_color: '#718CA2', seal_motif: 'monogram', seal_color: '#E0C998' },
      palette: { background: '#F6F7F0', text: '#2F3A31', heading: '#34543F', hero_text: '#FFFFFF', details_background: '#E8EDDF', memory_background: '#F6F7F0', memory_text: '#2F3A31', badge_background: '#8A6A3F', badge_text: '#FFFFFF', button_background: '#34543F', button_text: '#FFFFFF', countdown_background: '#34543F', countdown_text: '#F6F7F0' } },
    { id: 'kapi-pudra', name: 'Kemerli Kapı · Pudra', note: 'Pudra pembesi kapılar, gül kurusu yazılar', types: ['wedding', 'engagement', 'henna', 'baby_shower'], font: 'script', opening: 'arch_doors',
      envelope: { envelope_color: '#25463B', paper_color: '#F6DDD6', ribbon_color: '#718CA2', seal_motif: 'monogram', seal_color: '#F0D2B4' },
      palette: { background: '#FDF7F4', text: '#4C3A39', heading: '#8A4B50', hero_text: '#FFFFFF', details_background: '#F8E8E3', memory_background: '#FDF7F4', memory_text: '#4C3A39', badge_background: '#8A4B50', badge_text: '#FFFFFF', button_background: '#8A4B50', button_text: '#FFFFFF', countdown_background: '#F3DAD4', countdown_text: '#7A3F45' } },
    { id: 'perde-bordo', name: 'Saten Perde · Bordo', note: 'Bordo saten perde ve altın yazılar; kına gecesi ve akşam davetleri', types: ['henna', 'wedding', 'engagement'], font: 'classic', opening: 'satin_curtain',
      envelope: { envelope_color: '#25463B', paper_color: '#7A0C1B', ribbon_color: '#718CA2' },
      palette: { background: '#1C060A', text: '#F8EDD8', heading: '#F0D49A', hero_text: '#FFFFFF', details_background: '#1C060A', memory_background: '#1C060A', memory_text: '#F8EDD8', badge_background: '#8A2A3C', badge_text: '#FFFFFF', button_background: '#F0D49A', button_text: '#2A120F', countdown_background: '#1C060A', countdown_text: '#F8EDD8' } },
    { id: 'kart-kobalt', name: 'Yaka Kartı · Kobalt', note: 'Askılı yaka kartı ve etkinliğe özel desen; lansman, zirve, toplantı', types: ['corporate'], font: 'clean', opening: 'event_badge',
      envelope: { envelope_color: '#25463B', paper_color: '#1F3FE0', ribbon_color: '#718CA2' },
      palette: { background: '#F5F6F3', text: '#171B26', heading: '#0F1424', hero_text: '#FFFFFF', details_background: '#E2E6EC', memory_background: '#F5F6F3', memory_text: '#171B26', badge_background: '#FF5B35', badge_text: '#0F1424', button_background: '#1F3FE0', button_text: '#FFFFFF', countdown_background: '#1F3FE0', countdown_text: '#FFFFFF' } },
    { id: 'kart-grafit', name: 'Yaka Kartı · Grafit', note: 'Koyu grafit ve şampanya; gala, ödül gecesi', types: ['corporate'], font: 'clean', opening: 'event_badge',
      envelope: { envelope_color: '#25463B', paper_color: '#3A3E44', ribbon_color: '#718CA2' },
      palette: { background: '#141618', text: '#E8E8E3', heading: '#F5F4EF', hero_text: '#FFFFFF', details_background: '#1F2326', memory_background: '#141618', memory_text: '#E8E8E3', badge_background: '#5E666E', badge_text: '#FFFFFF', button_background: '#D3B684', button_text: '#141618', countdown_background: '#0D0F10', countdown_text: '#F5F4EF' } },
    { id: 'kart-petrol', name: 'Yaka Kartı · Petrol', note: 'Petrol yeşili ve hardal; konferans, yıl sonu buluşması', types: ['corporate'], font: 'clean', opening: 'event_badge',
      envelope: { envelope_color: '#25463B', paper_color: '#0F5560', ribbon_color: '#718CA2' },
      palette: { background: '#F4F5EF', text: '#16282C', heading: '#0B3138', hero_text: '#FFFFFF', details_background: '#DEE6E2', memory_background: '#F4F5EF', memory_text: '#16282C', badge_background: '#EDB447', badge_text: '#0B3138', button_background: '#0F5560', button_text: '#FFFFFF', countdown_background: '#0B3138', countdown_text: '#F4F5EF' } },
    { id: 'perde-gece', name: 'Saten Perde · Gece', note: 'Gece mavisi saten, gala ve kurumsal davetler için', types: ['corporate', 'wedding', 'birthday', 'other'], font: 'classic', opening: 'satin_curtain',
      envelope: { envelope_color: '#25463B', paper_color: '#1E3058', ribbon_color: '#718CA2' },
      palette: { background: '#080E20', text: '#EEF0F6', heading: '#EBD3A0', hero_text: '#FFFFFF', details_background: '#080E20', memory_background: '#080E20', memory_text: '#EEF0F6', badge_background: '#3B5384', badge_text: '#FFFFFF', button_background: '#EBD3A0', button_text: '#10182C', countdown_background: '#080E20', countdown_text: '#EEF0F6' } },
    { id: 'perde-orman', name: 'Saten Perde · Orman', note: 'Koyu yeşil saten ve altın', types: ['nikah', 'engagement', 'other'], font: 'classic', opening: 'satin_curtain',
      envelope: { envelope_color: '#25463B', paper_color: '#1D4838', ribbon_color: '#718CA2' },
      palette: { background: '#07140D', text: '#F0F1E6', heading: '#E6D09A', hero_text: '#FFFFFF', details_background: '#07140D', memory_background: '#07140D', memory_text: '#F0F1E6', badge_background: '#2F6B4E', badge_text: '#FFFFFF', button_background: '#E6D09A', button_text: '#12241A', countdown_background: '#07140D', countdown_text: '#F0F1E6' } },
    { id: 'pul-deniz', name: 'Pul · Deniz', note: 'Fotoğraflı pul ve kartpostal; sahil ve şehir dışı davetler', types: ['wedding', 'nikah', 'birthday', 'engagement'], font: 'modern', opening: 'postage_stamp',
      envelope: { envelope_color: '#25463B', paper_color: '#24476B', ribbon_color: '#718CA2' },
      palette: { background: '#FDFBF6', text: '#22384D', heading: '#24476B', hero_text: '#24476B', details_background: '#F2F5F6', memory_background: '#FDFBF6', memory_text: '#22384D', badge_background: '#8F4D4C', badge_text: '#FFFFFF', button_background: '#24476B', button_text: '#FFFFFF', countdown_background: '#EEF3F6', countdown_text: '#22384D' } },
    { id: 'pul-zeytin', name: 'Pul · Zeytin', note: 'Zeytin yeşili zeminde kartpostal; bağ ve bahçe davetleri', types: ['wedding', 'engagement', 'other'], font: 'modern', opening: 'postage_stamp',
      envelope: { envelope_color: '#25463B', paper_color: '#4D5B30', ribbon_color: '#718CA2' },
      palette: { background: '#FDFBF6', text: '#343D22', heading: '#4D5B30', hero_text: '#4D5B30', details_background: '#F4F4EA', memory_background: '#FDFBF6', memory_text: '#343D22', badge_background: '#8A5A3A', badge_text: '#FFFFFF', button_background: '#4D5B30', button_text: '#FFFFFF', countdown_background: '#F1F2E4', countdown_text: '#343D22' } },
    { id: 'pul-gul', name: 'Pul · Gül kurusu', note: 'Gül kurusu zeminde kartpostal', types: ['baby_shower', 'engagement', 'birthday'], font: 'modern', opening: 'postage_stamp',
      envelope: { envelope_color: '#25463B', paper_color: '#8F4D4C', ribbon_color: '#718CA2' },
      palette: { background: '#FDFBF6', text: '#4C2F2E', heading: '#8F4D4C', hero_text: '#8F4D4C', details_background: '#FAF1EF', memory_background: '#FDFBF6', memory_text: '#4C2F2E', badge_background: '#4D5B30', badge_text: '#FFFFFF', button_background: '#8F4D4C', button_text: '#FFFFFF', countdown_background: '#F8ECE9', countdown_text: '#4C2F2E' } },
    { id: 'orman', name: 'Orman Yeşili', note: 'Koyu yeşil zarf, krem davetiye', types: ['wedding', 'engagement', 'nikah'], font: 'classic',
      envelope: { envelope_color: '#25463B', paper_color: '#FFFDF7', ribbon_color: '#718CA2' },
      palette: { background: '#F8F5EF', text: '#242B27', heading: '#25463B', hero_text: '#FFFFFF', details_background: '#EDF0E7', memory_background: '#F8F5EF', memory_text: '#242B27', badge_background: '#925551', badge_text: '#FFFFFF', button_background: '#25463B', button_text: '#FFFFFF', countdown_background: '#25463B', countdown_text: '#FFFFFF' } },
    { id: 'gece-altin', name: 'Gece & Altın', note: 'Siyah zemin, altın vurgular; akşam davetleri için', types: ['wedding', 'engagement', 'corporate'], font: 'modern',
      backdrop: { background: '#0E0E0E', text: '#D4AF6A' },
      envelope: { envelope_color: '#161616', paper_color: '#F4ECDD', ribbon_color: '#C9A55A' },
      palette: { background: '#121212', text: '#EDE6D6', heading: '#D4AF6A', hero_text: '#FFFFFF', details_background: '#1C1C1C', memory_background: '#121212', memory_text: '#EDE6D6', badge_background: '#C9A55A', badge_text: '#121212', button_background: '#C9A55A', button_text: '#121212', countdown_background: '#0B0B0B', countdown_text: '#D4AF6A' } },
    { id: 'zeytin-altin', name: 'Zeytin & Altın', note: 'Zeytin yeşili ve sıcak altın; kır ve bağ düğünleri', types: ['wedding', 'nikah', 'engagement'], font: 'classic',
      backdrop: { background: '#EFEAD9', text: '#4F5C31' },
      envelope: { envelope_color: '#5B6B3A', paper_color: '#F7F3EA', ribbon_color: '#B8975A' },
      palette: { background: '#F7F3EA', text: '#3E4430', heading: '#5B6B3A', hero_text: '#FFFFFF', details_background: '#ECE9DC', memory_background: '#F7F3EA', memory_text: '#3E4430', badge_background: '#B8975A', badge_text: '#FFFFFF', button_background: '#5B6B3A', button_text: '#FFFFFF', countdown_background: '#4A5730', countdown_text: '#F7F3EA' } },
    { id: 'pudra-botanik', name: 'Pudra Botanik', note: 'Pudra pembesi, gül kurusu; isimler el yazısıyla', types: ['wedding', 'engagement', 'baby_shower'], font: 'script',
      backdrop: { background: '#F6E6E1', text: '#8A5656' },
      envelope: { envelope_color: '#D9B8B0', paper_color: '#FFF8F5', ribbon_color: '#A87C7C' },
      palette: { background: '#FFF8F5', text: '#5A4646', heading: '#9A6B6B', hero_text: '#FFFFFF', details_background: '#F7E9E5', memory_background: '#FFF8F5', memory_text: '#5A4646', badge_background: '#C98F8F', badge_text: '#FFFFFF', button_background: '#9A6B6B', button_text: '#FFFFFF', countdown_background: '#9A6B6B', countdown_text: '#FFF8F5' } },
    { id: 'kina-gecesi', name: 'Kına Gecesi', note: 'Kadife kırmızı ve altın', types: ['henna', 'circumcision'], font: 'script',
      backdrop: { background: '#36080F', text: '#E6C98A' },
      envelope: { envelope_color: '#7A1023', paper_color: '#FBF3E4', ribbon_color: '#C9A55A' },
      palette: { background: '#FBF3E4', text: '#4A1A20', heading: '#7A1023', hero_text: '#FFFFFF', details_background: '#F3E2CF', memory_background: '#FBF3E4', memory_text: '#4A1A20', badge_background: '#C9A55A', badge_text: '#4A1A20', button_background: '#7A1023', button_text: '#FFFFFF', countdown_background: '#5C0C1A', countdown_text: '#F3D9A0' } },
    { id: 'deniz', name: 'Deniz Esintisi', note: 'Lacivert ve açık mavi; sahil ve tekne davetleri', types: ['wedding', 'nikah', 'birthday', 'circumcision'], font: 'modern',
      backdrop: { background: '#E3ECF3', text: '#24476B' },
      envelope: { envelope_color: '#24476B', paper_color: '#F6F9FB', ribbon_color: '#C9D7E3' },
      palette: { background: '#F6F9FB', text: '#22384D', heading: '#24476B', hero_text: '#FFFFFF', details_background: '#E6EEF4', memory_background: '#F6F9FB', memory_text: '#22384D', badge_background: '#D4A65A', badge_text: '#FFFFFF', button_background: '#24476B', button_text: '#FFFFFF', countdown_background: '#1C3A57', countdown_text: '#FFFFFF' } },
    { id: 'pastel-kutlama', name: 'Pastel Kutlama', note: 'Açık mavi ve pembe; çocuk ve bebek kutlamaları', types: ['birthday', 'baby_shower', 'circumcision'], font: 'clean',
      backdrop: { background: '#FFF3E6', text: '#A8406A' },
      envelope: { envelope_color: '#A8D5E2', paper_color: '#FFFDF5', ribbon_color: '#F4B6C2' },
      palette: { background: '#FFFDF5', text: '#3D4A5C', heading: '#D96C8E', hero_text: '#FFFFFF', details_background: '#EAF6F9', memory_background: '#FFFDF5', memory_text: '#3D4A5C', badge_background: '#F4B6C2', badge_text: '#3D4A5C', button_background: '#D96C8E', button_text: '#FFFFFF', countdown_background: '#5BA9BE', countdown_text: '#FFFFFF' } },
    { id: 'kurumsal', name: 'Kurumsal Lacivert', note: 'Lacivert ve sade altın; lansman, gala, toplantı', types: ['corporate', 'other'], font: 'modern',
      backdrop: { background: '#131B2E', text: '#D9C08E' },
      envelope: { envelope_color: '#1F2A44', paper_color: '#F7F7F5', ribbon_color: '#B9975B' },
      palette: { background: '#FFFFFF', text: '#1F2A44', heading: '#1F2A44', hero_text: '#FFFFFF', details_background: '#F1F3F7', memory_background: '#FFFFFF', memory_text: '#1F2A44', badge_background: '#B9975B', badge_text: '#FFFFFF', button_background: '#1F2A44', button_text: '#FFFFFF', countdown_background: '#1F2A44', countdown_text: '#FFFFFF' } },
    { id: 'sade-beyaz', name: 'Sade Beyaz', note: 'Bol beyaz alan, siyah yazı', types: ['nikah', 'corporate', 'other', 'birthday'], font: 'clean',
      backdrop: { background: '#F1F1EE', text: '#2A2A2A' },
      envelope: { envelope_color: '#E8E4DC', paper_color: '#FFFFFF', ribbon_color: '#8C8C8C' },
      palette: { background: '#FFFFFF', text: '#181818', heading: '#181818', hero_text: '#FFFFFF', details_background: '#F4F4F2', memory_background: '#FFFFFF', memory_text: '#181818', badge_background: '#151515', badge_text: '#FFFFFF', button_background: '#151515', button_text: '#FFFFFF', countdown_background: '#151515', countdown_text: '#FFFFFF' } }
  ],

  // Looks made for this event type first, the rest after (order kept within each group).
  ordered(eventType) {
    const fits = look => look.types.includes(eventType);
    return [...this.LOOKS.filter(fits), ...this.LOOKS.filter(look => !fits(look))].map(look => ({ ...look, recommended: fits(look) }));
  },
  find(id) { return this.LOOKS.find(look => look.id === id) || null; },

  init() {
    const panel = document.createElement('section');
    panel.className = 'editor-panel looks-panel';
    const typeOptions = Object.entries(this.EVENT_TYPES).map(([value, label]) => `<option value="${value}">${label}</option>`).join('');
    panel.innerHTML = `<div class="editor-panel-head"><span>✧</span><div><h2>Hazır görünümler</h2><p>Ne kutladığınızı seçin; size uygun görünümler öne gelir. Bir görünüm zarfı, davetiye renklerini ve yazı tipini birlikte ayarlar, sonra her birini ayrıca değiştirebilirsiniz.</p></div></div>
      <label class="editor-field"><span>NE KUTLUYORSUNUZ?</span><select id="eventTypeSelect" data-presentation="event_type">${typeOptions}</select></label>
      <input type="hidden" data-presentation="look" id="lookInput">
      <div id="lookGrid" class="look-grid" role="list"></div>
      <p id="lookStatus" class="look-status" role="status"></p>`;
    document.querySelector('.opening-style-panel').before(panel);
    document.getElementById('eventTypeSelect').addEventListener('change', () => this.render());
    // The font choice belongs to the invitation (stage 2), next to its colours.
    const fontField = document.createElement('label'); fontField.className = 'editor-field font-field';
    fontField.innerHTML = `<span>YAZI TİPİ</span><select id="fontSelect" data-presentation="font">${Object.entries(this.FONTS).map(([value, label]) => `<option value="${value}">${label}</option>`).join('')}</select>`;
    document.querySelector('.invitation-colors-panel .editor-more').before(fontField);
    document.getElementById('fontSelect').addEventListener('change', () => { LumaPresentation.apply(LumaPresentation.readEditor()); window.LumaEditorPreview?.schedule(); });
    this.render();
  },

  // A picture of the opening this look sets up (assets/images/looks, one per look).
  swatch(look) {
    return `<span class="look-swatch" style="background:${look.backdrop?.background || look.envelope.paper_color}"><img src="/assets/images/looks/${look.id}.webp" width="288" height="380" alt="" loading="lazy" decoding="async"></span>`;
  },

  render() {
    const grid = document.getElementById('lookGrid'); if (!grid) return;
    const type = document.getElementById('eventTypeSelect').value || 'wedding';
    const name = document.getElementById('contentCoupleNames');
    if (name) name.placeholder = type === 'corporate' ? 'Örn. Yıl Sonu Buluşması 2027' : 'Örn. Ela\'nın Doğum Günü';
    const current = document.getElementById('lookInput').value;
    grid.innerHTML = this.ordered(type).map(look => `<button type="button" class="look-option${look.id === current ? ' selected' : ''}" data-look="${look.id}" role="listitem" aria-pressed="${look.id === current}">${this.swatch(look)}<span class="look-body">${look.recommended ? '<span class="look-badge">Önerilen</span>' : ''}<strong>${look.name}</strong><small>${look.note}</small></span><span class="look-check" aria-hidden="true"></span></button>`).join('');
    grid.querySelectorAll('[data-look]').forEach(button => button.onclick = () => this.apply(button.dataset.look));
  },

  apply(id) {
    const look = this.find(id); if (!look) return;
    // Looks made for a scrolling theme bring their opening; the others leave such a theme for the envelope.
    const opening = document.getElementById('openingStyle');
    if (opening && look.opening) opening.value = look.opening;
    else if (opening && window.LumaScenes?.has(opening.value)) opening.value = 'envelope';
    LumaEnvelope.fillEditor({ ...LumaEnvelope.readEditor(), ...look.envelope });
    LumaPresentation.preview?.();
    const theme = document.getElementById('contentTheme')?.value || 'romantic';
    LumaInvitationColors.fillEditor(look.palette, theme);
    LumaInvitationColors.apply(document.getElementById('invitation'), look.palette, theme);
    document.getElementById('fontSelect').value = look.font;
    const setting = (key, value) => { const input = document.querySelector(`[data-presentation=${key}]`); if (input) input.value = value; };
    setting('opening_background_color', look.backdrop?.background || '');
    setting('opening_text_color', look.backdrop?.text || '');
    document.getElementById('lookInput').value = look.id;
    LumaPresentation.apply(LumaPresentation.readEditor());
    // Tell the progress steps and the preview that both stages changed.
    document.getElementById('envelope_color')?.dispatchEvent(new Event('input', { bubbles: true }));
    document.querySelector('.invitation-colors-panel [data-palette-color]')?.dispatchEvent(new Event('input', { bubbles: true }));
    window.LumaEditorPreview?.showSection?.(look.opening ? 'opening-scene' : opening?.value === 'envelope' ? 'opening-envelope' : 'inviteHero');
    window.LumaEditorPreview?.schedule();
    this.render();
    document.getElementById('lookStatus').textContent = `“${look.name}” uygulandı. Açılışı, renkleri ve yazı tipini ayrıca değiştirebilirsiniz; Kaydet ile etkinliğinize uygulanır.`;
  }
};
