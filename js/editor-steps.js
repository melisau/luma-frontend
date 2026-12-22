/* The editor in five short steps: a list of steps, the current step's panels and the live preview.
   Panels stay in the form all the time (they are only hidden), so saving works from every step. */
window.LumaEditorSteps = {
  // panels: which parts of the form belong to the step. preview: what the phone shows on arrival.
  STEPS: [
    {
      key: 'look',
      title: 'Görünüm',
      heading: 'Görünüm seç',
      help: 'Açılış, renkler ve yazı tipi birlikte değişir. Sonra hepsini ayrı ayrı değiştirebilirsin.',
      panels: ['.looks-panel', '.invitation-colors-panel'],
      icon: '<path d="M12 3a9 9 0 1 0 0 18c1.6 0 2-1 1.6-2.2-.5-1.5.3-2.8 2-2.8H18a3 3 0 0 0 3-3c0-5.5-4-10-9-10Z"/><path d="M7.5 11h.01M10 7.5h.01M14.5 7.5h.01"/>',
    },
    {
      key: 'opening',
      title: 'Açılış',
      heading: 'Açılışı ayarla',
      help: 'Misafirin davetiyeyi açmadan önce gördüğü ekran ve arka plan müziği.',
      panels: ['.opening-style-panel', '.music-editor-panel'],
      preview: 'closed',
      icon: '<path d="M3 6h18v13H3z"/><path d="m3 7 9 7 9-7"/>',
    },
    {
      key: 'words',
      title: 'Sözler',
      heading: 'Kimin davetiyesi?',
      help: 'İsimler zorunlu, kalanı isteğe bağlı. Boş bıraktıkların davetiyede görünmez.',
      panels: ['#contentCoupleNames'],
      preview: 'inviteHero',
      icon: '<path d="M5 6h14M12 6v13M9 19h6"/>',
    },
    {
      key: 'place',
      title: 'Tarih ve yer',
      heading: 'Ne zaman, nerede?',
      help: 'Geri sayım, takvim ve yol tarifi bu bilgilerden hazırlanır.',
      panels: ['#eventDateInput', '#content_schedule'],
      preview: 'details',
      icon: '<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.4"/>',
    },
    {
      key: 'photos',
      title: 'Fotoğraf',
      heading: 'Fotoğraflarını ekle',
      help: 'Kapak, sticker ve anı bölümü. Hepsi isteğe bağlı.',
      panels: ['.gate-panel', '#coverImageInput', '.visual-editor', '.presentation-panel', '#memoryCoverInput'],
      preview: 'inviteHero',
      icon: '<path d="M4 5h16v14H4z"/><path d="m4 16 5-5 4 4 3-3 4 4"/><circle cx="15.5" cy="9" r="1.2"/>',
    },
  ],
  current: 'look',

  init() {
    this.form = document.getElementById('inviteEditorForm');
    // The venue belongs to the date and place step, the theme to the detailed colours.
    const place = document.getElementById('content_address').closest('.editor-field');
    for (const id of ['contentVenue', 'contentLocation'])
      place.before(document.getElementById(id).closest('.editor-field'));
    document
      .querySelector('.invitation-color-grid')
      .before(document.getElementById('contentTheme').closest('.editor-field'));

    const heading = document.createElement('header');
    heading.className = 'step-heading';
    heading.innerHTML = '<h2 tabindex="-1"></h2><p></p>';
    this.form.prepend(heading);
    this.heading = heading;
    for (const step of this.STEPS)
      for (const selector of step.panels) {
        const panel = this.form.querySelector(selector)?.closest('.editor-panel');
        if (panel) panel.dataset.step = step.key;
      }

    const rail = document.createElement('nav');
    rail.className = 'editor-rail';
    rail.setAttribute('aria-label', 'Davetiye adımları');
    rail.innerHTML = `<div class="editor-rail-steps">${this.STEPS.map(
      step =>
        `<button type="button" data-go="${step.key}"><svg viewBox="0 0 24 24" aria-hidden="true">${step.icon}</svg><b>${step.title}</b><em aria-hidden="true"></em></button>`,
    ).join(
      '',
    )}</div><p class="invitation-progress-note">İlerleme, “Değişiklikleri Kaydet” düğmesine bastığında hesabında saklanır.</p>`;
    this.form.before(rail);
    this.rail = rail;
    rail.querySelectorAll('[data-go]').forEach(button => {
      button.onclick = () => this.go(button.dataset.go);
    });

    const actions = this.form.querySelector('.editor-actions');
    this.back = this.button('ghost-btn editor-back', 'Geri', -1);
    this.next = this.button('create-btn editor-next', '', 1);
    actions.prepend(this.back);
    actions.append(this.next);

    // The browser can only point at a missing or wrong field when its step is open.
    this.form.addEventListener('invalid', event => this.reveal(event.target), true);
    this.go('look', { arrive: false });
  },

  button(className, label, move) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = className;
    button.textContent = label;
    button.onclick = () => {
      const index = this.STEPS.findIndex(step => step.key === this.current);
      // Moving on with "Devam" means the owner is happy with this step.
      if (move > 0) window.LumaInvitationProgress?.confirm(this.current);
      this.go(this.STEPS[index + move].key, { focus: true });
    };
    return button;
  },

  go(key, { arrive = true, focus = false } = {}) {
    const index = this.STEPS.findIndex(step => step.key === key);
    if (index < 0) return;
    const step = this.STEPS[index],
      next = this.STEPS[index + 1];
    this.current = key;
    for (const panel of this.form.querySelectorAll('.editor-panel[data-step]'))
      panel.hidden = panel.dataset.step !== key;
    this.form.dataset.step = key;
    this.heading.querySelector('h2').textContent = step.heading;
    this.heading.querySelector('p').textContent = step.help;
    this.rail.querySelectorAll('[data-go]').forEach(button => {
      if (button.dataset.go === key) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
    });
    this.back.hidden = index === 0;
    this.next.hidden = !next;
    if (next) this.next.textContent = `Devam: ${next.title}`;
    if (!arrive) return;
    const preview = window.LumaEditorPreview;
    if (step.preview === 'closed') preview?.showClosed(true);
    else if (step.preview) preview?.showSection(step.preview);
    const top = this.rail.parentElement.getBoundingClientRect().top + window.scrollY - 96;
    if (window.scrollY > top) window.scrollTo({ top, behavior: 'instant' });
    if (focus) this.heading.querySelector('h2').focus({ preventScroll: true });
  },

  reveal(field) {
    const panel = field?.closest?.('.editor-panel[data-step]');
    if (!panel) return;
    if (panel.hidden) this.go(panel.dataset.step, { arrive: false });
    const more = field.closest('details');
    if (more) more.open = true;
  },

  // Look and opening are choices the owner confirms; words and place are ready once they are filled in.
  ready(choices, fields) {
    const filled = key => Boolean((fields[key] || '').trim());
    return {
      look: Boolean(choices.colors),
      opening: Boolean(choices.appearance),
      words: filled('name'),
      place: filled('date') && (filled('venue') || filled('city')),
    };
  },
  update(choices) {
    if (!this.rail) return;
    const value = id => document.getElementById(id).value;
    const ready = this.ready(choices, {
      name: value('contentCoupleNames'),
      date: value('eventDateInput'),
      venue: value('contentVenue'),
      city: value('contentLocation'),
    });
    this.rail.querySelectorAll('[data-go]').forEach(button => {
      const step = this.STEPS.find(item => item.key === button.dataset.go);
      button.classList.toggle('is-ready', Boolean(ready[step.key]));
      button.setAttribute('aria-label', ready[step.key] ? `${step.title}, hazır` : step.title);
    });
  },
};
