/* Scrolling themes. The first tap opens the invitation; after that every scene follows the guest's
   scroll position, forwards and backwards. js/scenes.js only sets progress values (--p, --q from 0
   to 1); css/scenes.css decides what they move. */
window.LumaScenes = {
  // opening_style value -> name used by the styles.
  STYLES: { arch_doors: 'arch', satin_curtain: 'curtain', postage_stamp: 'stamp' },
  // The sealed envelope keeps its own opening (ceremony-opening.js); its invitation comes out of that envelope.
  LETTER: { envelope: 'letter' },
  // What the opening settings mean for each theme. Fields that are not listed are hidden.
  EDITOR: {
    arch_doors: {
      fields: ['paper_color', 'seal_motif', 'seal_color'],
      paper: 'KAPI VE ÇERÇEVE RENGİ',
      note: 'Misafir mühre dokunur, kapılar açılır; sonra her sahne kaydırdıkça ilerler. Seçtiğiniz renk davetiyenin çerçevesinde de kullanılır.',
    },
    satin_curtain: {
      fields: ['paper_color'],
      paper: 'PERDE RENGİ',
      note: 'Misafir ipe dokunur, perde açılır ve kenarlarda toplu kalır; kaydırdıkça sahne ışıkları döner, bilgiler tek tek sahneye gelir. Koyu davetiye renkleriyle güzel durur.',
    },
    postage_stamp: {
      fields: ['paper_color'],
      paper: 'ZEMİN RENGİ',
      note: 'Misafir pula dokunur, pul tam ekran fotoğrafa büyür; kaydırdıkça karta geri yapışır ve yeni kartlar üst üste gelir. Kapak fotoğrafınız pulun üzerinde görünür.',
    },
  },
  labels: {
    tr: {
      dialog: 'Davetiyeyi aç',
      opening: 'Davetiyeniz açılıyor…',
      reply: 'Bizimle misiniz?',
      rsvp: 'Katılım Bildir',
      draft: 'Bu bir ön izleme. Misafirleriniz buradan katılım bildirebilir.',
      arch: {
        welcome: 'Kapımız size açık',
        open: 'Kapıları aç ve davetiyeyi görüntüle',
        hint: 'Açmak için mühre dokunun',
      },
      curtain: {
        welcome: '',
        open: 'Perdeyi aç ve davetiyeyi görüntüle',
        hint: 'Perdeyi açmak için ipe dokunun',
      },
      stamp: {
        welcome: 'Size bir kart var',
        to: 'Sevdiklerimize',
        sender: name => `${name} gönderdi`,
        open: 'Kartı aç ve davetiyeyi görüntüle',
        hint: 'Açmak için pula dokunun',
      },
    },
    en: {
      dialog: 'Open the invitation',
      opening: 'Opening your invitation…',
      reply: 'Will you join us?',
      rsvp: 'RSVP',
      draft: 'This is a preview. Your guests can RSVP here.',
      arch: {
        welcome: 'Our doors are open to you',
        open: 'Open the doors and view the invitation',
        hint: 'Tap the seal to open',
      },
      curtain: {
        welcome: '',
        open: 'Open the curtain and view the invitation',
        hint: 'Tap the cord to open the curtain',
      },
      stamp: {
        welcome: 'You have a card',
        to: 'To our loved ones',
        sender: name => `From ${name}`,
        open: 'Open the card and view the invitation',
        hint: 'Tap the stamp to open',
      },
    },
  },
  // How long each opening plays before the invitation takes over.
  OPENING_MS: { arch: 2300, curtain: 2950, stamp: 1750 },

  has(style) {
    return Object.hasOwn(this.STYLES, style || '');
  },
  style() {
    return document.getElementById('openingStyle')?.value || '';
  },
  text(lang) {
    return this.labels[lang === 'en' ? 'en' : 'tr'];
  },
  calm() {
    return matchMedia('(prefers-reduced-motion: reduce)').matches;
  },

  /* ---------- The invitation: decorations and scroll progress ---------- */

  // Called whenever the invitation content is (re)written: guest page, editor and preview.
  apply(data = {}) {
    const root = document.getElementById('invitation');
    if (!root) return;
    const scene = this.STYLES[this.style()] || this.LETTER[this.style()];
    root.querySelectorAll('.scene-part').forEach(part => part.remove());
    if (!scene) {
      delete root.dataset.scene;
      root.querySelectorAll('[data-reveal]').forEach(el => delete el.dataset.reveal);
      return;
    }
    root.dataset.scene = scene;
    const appearance = window.LumaEnvelope?.readEditor?.() || {};
    root.style.setProperty(
      '--scene-paper',
      /^#[0-9a-f]{6}$/i.test(appearance.paper_color) ? appearance.paper_color : '#FFFDF7',
    );
    this.decorate(root, data, appearance);
    this.attach(root);
  },

  part(className, html = '', tag = 'div') {
    const element = document.createElement(tag);
    element.className = `scene-part ${className}`;
    if (tag !== 'section') element.setAttribute('aria-hidden', 'true');
    element.innerHTML = html;
    return element;
  },

  decorate(root, data, appearance) {
    const l = this.text(data.language);
    if (root.dataset.scene === 'letter') this.decorateLetter(root, appearance);
    if (root.dataset.scene === 'arch') this.decorateArch(root);
    if (root.dataset.scene === 'curtain') this.decorateCurtain(root, appearance);
    if (root.dataset.scene === 'stamp') this.decorateStamp(root, data);

    const reply = this.part(
      'scene-reply invite-section',
      '<div class="scene-seal" aria-hidden="true"><span></span></div><h2></h2><button type="button"></button>',
      'section',
    );
    if (root.dataset.scene === 'letter') this.bowReply(reply);
    if (root.dataset.scene === 'arch')
      reply.querySelector('.scene-seal span').textContent = this.initials(data.names, appearance);
    else reply.querySelector('.scene-seal')?.remove();
    reply.querySelector('h2').textContent = l.reply;
    const button = reply.querySelector('button');
    button.textContent = l.rsvp;
    button.onclick = () => {
      if (typeof isGuestDraft === 'function' && isGuestDraft()) toast(l.draft);
      else openModal('rsvp');
    };
    root.querySelector('#memories')?.before(reply);
    if (root.dataset.scene === 'letter') this.paintLetter(root, appearance);

    const schedule = root.querySelector('#detail_schedule');
    this.programLines(schedule, data.schedule);
    if (root.dataset.scene === 'curtain' && schedule?.querySelector('.scene-line b'))
      schedule.append(this.part('scene-cord', '<i></i>', 'span'));
    for (const el of root.querySelectorAll(
      '#story > *, .detail-grid article, #memories > div:first-child > *, .scene-line',
    ))
      el.dataset.reveal = '';
  },

  // The curtain opens once and stays tied back. From then on the stage does the work: lights that swing
  // with the scroll, words that light up one by one and the opening's cord coming down past the program.
  decorateCurtain(root, appearance) {
    const canvas = this.part('scene-cloth', '', 'canvas');
    canvas.dataset.color = appearance.paper_color || '';
    root.append(canvas, this.part('scene-beams', '<i></i><i></i>'));
    this.cloth.draw(canvas, 1, this.cloth.ASIDE);
    this.lightWords(root.querySelector('#inviteStoryText'));
  },
  // Every word knows where it stands in the text (--at, 0 to 1); the style sheet lights it from there.
  lightWords(target) {
    const text = target?.textContent || '';
    const words = text.split(/(\s+)/);
    if (words.length < 5 || words.length > 500) return;
    target.replaceChildren(
      ...words.map((word, index) => {
        if (!word.trim()) return word;
        const span = document.createElement('span');
        span.className = 'scene-word';
        span.textContent = word;
        span.style.setProperty('--at', (index / words.length).toFixed(3));
        return span;
      }),
    );
  },
  // The invitation goes on with what the opening showed: the same envelope stands open and its cards rise
  // out of it one by one, light runs over the gold and the ribbon that was untied is tied again at the end.
  decorateLetter(root, appearance) {
    delete root.fitted;
    this.lightWords(root.querySelector('#inviteStoryText'));
    const gold = window.LumaEnvelope?.defaults?.seal_color,
      picked = appearance.seal_color || gold;
    if (/^#[0-9a-f]{6}$/i.test(picked || '')) root.style.setProperty('--gild', picked);
    root.querySelector('#story')?.append(this.part('scene-bloom'));
    root
      .querySelector('#details')
      ?.append(this.part('suite-back', '', 'canvas'), this.part('suite-pocket', '', 'canvas'));
  },
  // The question, the bow and the answer share one screen that stays while the bow is being tied.
  bowReply(reply) {
    const stage = document.createElement('div');
    stage.className = 'reply-stage';
    stage.append(...reply.querySelectorAll('h2, button'));
    stage
      .querySelector('h2')
      .after(
        this.part(
          'reply-knot',
          '<canvas class="reply-band"></canvas><canvas class="reply-bow"></canvas>',
        ),
      );
    reply.replaceChildren(this.part('scene-bloom'), stage);
  },
  // The opening's own rendered pictures, in the colours chosen for the envelope.
  paintLetter(root, appearance) {
    const art = window.LumaCeremony?.art;
    if (!art) return;
    const colors = { ...window.LumaEnvelope?.defaults, ...appearance },
      last = art.FLAP - 1;
    art.paint(root.querySelector('.suite-back'), [
      [art.name('flap', last), colors.envelope_color, 1.24],
      [art.name('lining', last), colors.seal_color, 1.12],
    ]);
    art.paint(root.querySelector('.suite-pocket'), [['front', colors.envelope_color, 1.24]]);
    art.paint(root.querySelector('.reply-band'), [['band', colors.ribbon_color, 2.2, 0.16]]);
    root.ribbon = colors.ribbon_color;
    this.tieBow(root, 1);
  },
  // done: 0 with both ends still outside, 1 when the bow is tied.
  tieBow(root, done) {
    const art = window.LumaCeremony?.art,
      canvas = root.querySelector('canvas.reply-bow');
    if (!art || !canvas || !root.ribbon) return;
    const picture = Math.round((1 - done) * (art.BOW - 1));
    art.paint(canvas, [[art.name('bow', picture), root.ribbon, 2.2, 0.16]]);
  },
  // How far each card has come out of the envelope (0 to 1), from the screens scrolled into the scene.
  // The first one rises while the scene arrives, every next one after a pause to read the one before.
  suite(scrolled, count) {
    return Array.from({ length: count }, (_, index) => {
      const t = Math.min(1, Math.max(0, (scrolled - index + 0.62) / 0.6));
      return t * t * (3 - 2 * t);
    });
  },
  suiteCards(details) {
    return [...details.querySelectorAll('.detail-grid > article')].filter(
      card => !card.classList.contains('hidden'),
    );
  },
  // The cards need a screen of their own. A text that does not fit on a card, a paper shape or a background
  // picture chosen for this part keeps the plain list instead.
  fitSuite(root, details, screen) {
    const size = `${root.clientWidth}x${screen}`;
    if (root.fitted === size) return;
    root.fitted = size;
    const plain =
      'fullBackground' in root.dataset ||
      details.classList.contains('invitation-paper') ||
      details.style.backgroundImage ||
      details.querySelector('.background-motion-viewport');
    if (plain) {
      delete details.dataset.suite;
      return;
    }
    const cards = this.suiteCards(details);
    details.dataset.suite = 'cards';
    details.style.setProperty('--cards', cards.length);
    for (const card of cards)
      card.classList.toggle('is-long', (card.querySelector('p')?.textContent.length || 0) > 110);
    if (this.calm() || cards.some(card => card.scrollHeight > card.clientHeight + 1))
      details.dataset.suite = 'list';
  },
  driveLetter(root, screen, origin) {
    const details = root.querySelector('#details'),
      reply = root.querySelector('.scene-reply'),
      passing = [...root.querySelectorAll('#inviteCountdown, .memory-collage')];
    if (details) this.fitSuite(root, details, screen);
    const place = el => el.getBoundingClientRect();
    const tops = {
      details: details ? place(details).top - origin : 0,
      reply: reply ? place(reply).top - origin : 0,
    };
    // 0 when an element touches the bottom of the screen, 1 when it leaves at the top.
    const passed = passing.map(el => {
      const box = place(el);
      return Math.min(1, Math.max(0, (screen - box.top + origin) / (screen + box.height)));
    });
    passing.forEach((el, index) => el.style.setProperty('--pass', passed[index].toFixed(4)));
    if (details?.dataset.suite === 'cards') {
      const cards = this.suiteCards(details),
        risen = this.suite(-tops.details / screen, cards.length);
      cards.forEach((card, index) => {
        const above = risen.slice(index + 1).reduce((sum, value) => sum + value, 0);
        card.style.setProperty('--rise', risen[index].toFixed(4));
        card.style.setProperty('--under', above.toFixed(4));
        card.classList.toggle('is-front', risen[index] > 0.5 && !(risen[index + 1] > 0.5));
      });
    }
    if (reply) {
      const done = Math.min(1, Math.max(0, (0.45 - tops.reply / screen) / 0.95));
      reply.style.setProperty('--tied', done.toFixed(4));
      // The pictures are fetched shortly before they are needed.
      if (tops.reply < screen * 2.5) this.tieBow(root, done);
    }
  },
  // Keyboard users reach a button on a card that is still in the envelope: bring that card up.
  showCard(root, target) {
    const details = target.closest?.('#details[data-suite=cards]'),
      card = target.closest?.('article');
    if (!details || !card || card.classList.contains('is-front')) return;
    const top = details.getBoundingClientRect().top - root.getBoundingClientRect().top;
    const index = this.suiteCards(details).indexOf(card);
    root.scrollTo({
      top: root.scrollTop + top + index * root.clientHeight + 2,
      behavior: 'instant',
    });
  },
  // The cover photo is the picture on the stamp: it only gets a perforated edge and the names.
  decorateStamp(root, data) {
    const hero = root.querySelector('#inviteHero');
    if (!hero) return;
    const names = this.part('scene-stamp-names', '', 'p');
    names.replaceChildren(...this.stampNames(data.names));
    const mark = this.part('scene-postmark', this.postmark(data.names));
    root.querySelector('.hero-copy')?.append(mark);
    hero.append(this.part('scene-stamp-back', '<i class="scene-stamp-edge"></i>'), names);
  },
  // A worn ink postmark: the names run around it, the date sits in the middle.
  postmark(name = '') {
    const [day, month, year] = (document.getElementById('heroDate')?.textContent || '')
      .split(/[^\d]+/)
      .filter(Boolean);
    const id = `mark${(this.marks = (this.marks || 0) + 1)}`;
    const holder = document.createElement('div');
    holder.innerHTML = `<svg viewBox="0 0 250 112"><defs><path id="${id}" d="M56 56m-36 0a36 36 0 1 1 72 0a36 36 0 1 1-72 0"/><filter id="${id}w" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -9 5.9"/><feComposite in="SourceGraphic" operator="in"/></filter></defs><g filter="url(#${id}w)"><g fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="56" cy="56" r="50"/><circle cx="56" cy="56" r="28" stroke-width="1.6"/><path d="M112 28q14-10 28 0t28 0 28 0 28 0 28 0M114 45q14-10 28 0t28 0 28 0 28 0 28 0M114 62q14-10 28 0t28 0 28 0 28 0 28 0M112 79q14-10 28 0t28 0 28 0 28 0 28 0"/></g><text class="mark-ring"><textPath href="#${id}" textLength="218"></textPath></text><text x="56" y="54" text-anchor="middle"></text><text x="56" y="69" text-anchor="middle"></text></g></svg>`;
    const [, first, second] = holder.querySelectorAll('text');
    holder.querySelector('textPath').textContent = name
      ? `${name.toLocaleUpperCase('tr')} · ${name.toLocaleUpperCase('tr')} · `
      : '';
    first.textContent = day && month ? `${day}.${month}` : '';
    second.textContent = year || '';
    return holder.innerHTML;
  },
  stampNames(name = '') {
    const parts = name.split(/\s+(?:&|ve|and)\s+/i);
    const texts = parts.length === 2 ? [parts[0], `& ${parts[1]}`] : [name];
    return texts.map(text => {
      const line = document.createElement('span');
      line.textContent = text;
      line.style.setProperty('--letters', Math.max(4, ...texts.map(item => item.length)));
      return line;
    });
  },
  // Cards of the invitation, in reading order; each one slides over the one before it.
  cards(root) {
    return [
      ...root.querySelectorAll(':scope > .invite-section, :scope > .invite-countdown'),
    ].filter(card => card.offsetHeight);
  },
  driveStamp(root, screen, origin) {
    const cards = this.cards(root);
    const sizes = cards.map(card => ({
      top: card.getBoundingClientRect().top - origin,
      height: card.offsetHeight,
      parts: card.querySelectorAll('[data-reveal]'),
    }));
    const arrived = sizes.map(({ top, height }) => {
      const rest = Math.min(screen * 0.07, screen * 0.95 - height);
      return Math.min(1, Math.max(0, (screen - top) / (screen - Math.max(0, rest))));
    });
    cards.forEach((card, index) => {
      const { height, parts } = sizes[index];
      // A card taller than the screen is read to its end before the next one covers it.
      card.style.setProperty('--rest', `${Math.min(screen * 0.07, screen * 0.95 - height)}px`);
      card.style.setProperty('--under', (arrived[index + 1] || 0).toFixed(4));
      parts.forEach((part, order) => {
        const start = 0.35 + (order / Math.max(1, parts.length)) * 0.35;
        const shown = Math.min(1, Math.max(0, (arrived[index] - start) / 0.3));
        part.style.setProperty('--q', shown.toFixed(4));
      });
    });
    root.querySelector('.hero-copy')?.style.setProperty('--under', (arrived[0] || 0).toFixed(4));
  },
  decorateArch(root) {
    root.append(this.part('scene-frame'));
    root
      .querySelector('.invite-countdown')
      ?.append(
        this.part(
          'scene-halo',
          '<svg viewBox="0 0 64 98"><path pathLength="1" d="M4 97V32a28 28 0 0 1 56 0v65z"/></svg>',
        ),
      );
    root.querySelector('#detailVenueArticle')?.append(this.part('scene-gate', '<i></i><i></i>'));
  },

  // "19:00 Karşılama" becomes a timed row; other lines stay as they were written.
  programLines(target, schedule) {
    const lines = String(schedule || '')
      .split(/\r?\n/)
      .map(line => line.trim())
      .filter(Boolean);
    if (!target || !lines.some(line => /^\d{1,2}[:.]\d{2}\b/.test(line))) return;
    target.replaceChildren(
      ...lines.map(line => {
        const [, time, rest] = line.match(/^(\d{1,2}[:.]\d{2})\s*[-–—:·]?\s*(.*)$/) || [];
        const row = document.createElement('span');
        row.className = 'scene-line';
        if (time) {
          const strong = document.createElement('b');
          strong.textContent = time;
          row.append(strong, ' ');
        }
        row.append(time ? rest : line);
        return row;
      }),
    );
  },

  initials(name, appearance) {
    return appearance.seal_motif === 'monogram' && typeof sealInitials === 'function'
      ? sealInitials(name)
      : '';
  },

  // Follows the scroll of an invitation element. The editor preview attaches its own copy.
  attach(root) {
    this.detach(root);
    if (!root.dataset.scene) return;
    let queued = 0;
    const view = root.ownerDocument.defaultView;
    const update = () => {
      queued = 0;
      this.drive(root);
    };
    const queue = () => {
      if (!queued) queued = view.requestAnimationFrame(update);
    };
    root.addEventListener('scroll', queue, { passive: true });
    view.addEventListener('resize', queue);
    const focus = event => this.showCard(root, event.target);
    root.addEventListener('focusin', focus);
    root.sceneCleanup = () => {
      root.removeEventListener('scroll', queue);
      root.removeEventListener('focusin', focus);
      view.removeEventListener('resize', queue);
      view.cancelAnimationFrame(queued);
    };
    this.drive(root);
  },
  // The editor preview is a sandboxed frame where scroll events may not reach us, so watch it instead.
  watch(root) {
    if (!root.dataset.scene) return;
    let last = -1;
    const look = () => {
      if (!root.isConnected) return;
      if (root.scrollTop !== last) {
        last = root.scrollTop;
        this.drive(root);
      }
      requestAnimationFrame(look);
    };
    look();
  },
  detach(root) {
    root.sceneCleanup?.();
    root.sceneCleanup = null;
  },

  // 0 when the element enters near the bottom of the screen, 1 once it has been read.
  progress(top, height, screen) {
    const from = screen * 0.85,
      to = Math.min(screen * 0.45, screen * 0.98 - height);
    return Math.min(1, Math.max(0, (from - top) / (from - to)));
  },
  // Parts whose own progress moves something inside them.
  TIMED:
    '#inviteCountdown, #details, #inviteStoryText, #detail_schedule, .memory-collage, .scene-reply, #detailVenueArticle',
  drive(root) {
    const screen = root.clientHeight;
    if (!screen) return;
    if (this.calm()) {
      root.querySelectorAll(this.TIMED).forEach(el => el.style.setProperty('--p', 1));
      root.querySelectorAll('[data-reveal]').forEach(el => el.style.setProperty('--q', 1));
      if (root.dataset.scene === 'stamp') root.style.setProperty('--cover', 1);
      if (root.dataset.scene === 'letter' && root.querySelector('#details'))
        this.fitSuite(root, root.querySelector('#details'), screen);
      return;
    }
    const origin = root.getBoundingClientRect().top;
    root.style.setProperty('--cover', Math.min(1, Math.max(0, root.scrollTop / screen)).toFixed(4));
    if (root.dataset.scene === 'stamp') {
      this.driveStamp(root, screen, origin);
      return;
    }
    if (root.dataset.scene === 'letter') this.driveLetter(root, screen, origin);
    // Read every position first, then write, so scrolling never forces layout twice.
    const measure = (selector, name) =>
      [...root.querySelectorAll(selector)].map(el => {
        const box = el.getBoundingClientRect();
        return [el, name, this.progress(box.top - origin, box.height, screen)];
      });
    const values = [...measure(this.TIMED, '--p'), ...measure('[data-reveal]', '--q')];
    for (const [el, name, value] of values) el.style.setProperty(name, value.toFixed(4));
    if (root.dataset.scene === 'curtain')
      root.style.setProperty('--swing', this.swing(root.scrollTop / screen).toFixed(4));
  },
  // The stage lights turn from one side (-1) to the other (1) and back every two and a half screens.
  swing(screens) {
    return Math.sin((screens * Math.PI) / 1.25);
  },

  /* Satin cloth: 30 pictures of one curtain from closed (0) to open (29), in grey. The chosen colour is
     laid over them here, so one set serves every colour. */
  cloth: {
    COUNT: 30,
    ASIDE: 0.05, // once open, the gathered cloth moves this much further out
    frames: [],
    load() {
      for (let i = 0; i < this.COUNT; i++) this.frame(i);
    },
    frame(i) {
      if (!this.frames[i]) {
        this.frames[i] = new Image();
        this.frames[i].src = `/assets/images/opening/curtain/${String(i).padStart(2, '0')}.webp`;
      }
      return this.frames[i];
    },
    ready(image) {
      return Boolean(image?.complete && image.naturalWidth);
    },
    // Folds darken the cloth a lot, so the tint is brighter than the colour that was picked.
    tint(color) {
      const hex = /^#[0-9a-f]{6}$/i.test(color || '') ? color : '#741026';
      return [1, 3, 5].map(i =>
        Math.round(Math.min(255, 4 + parseInt(hex.slice(i, i + 2), 16) * 1.5)),
      );
    },
    draw(canvas, open, aside = 0) {
      if (!canvas) return;
      const index = Math.round(Math.min(1, Math.max(0, open)) * (this.COUNT - 1));
      const key = `${index}/${aside.toFixed(3)}/${canvas.dataset.color}`;
      canvas.wanted = key;
      if (canvas.shown === key) return;
      let image = this.frame(index);
      if (this.ready(image)) canvas.shown = key;
      else {
        const retry = () => {
          if (canvas.wanted === key) this.draw(canvas, open, aside);
        };
        image.addEventListener('load', retry, { once: true });
        // Until it arrives, the closest earlier picture stands in.
        image = this.frames
          .slice(0, index)
          .reverse()
          .find(item => this.ready(item));
        if (!image) return;
      }
      const w = image.naturalWidth,
        h = image.naturalHeight,
        half = w / 2,
        shift = Math.round(w * aside);
      if (canvas.width !== w) {
        canvas.width = w;
        canvas.height = h;
      }
      const context = canvas.getContext('2d');
      const cloth = () => {
        context.drawImage(image, 0, 0, half, h, -shift, 0, half, h);
        context.drawImage(image, half, 0, half, h, half + shift, 0, half, h);
      };
      context.globalCompositeOperation = 'source-over';
      context.clearRect(0, 0, w, h);
      cloth();
      context.globalCompositeOperation = 'multiply';
      context.fillStyle = `rgb(${this.tint(canvas.dataset.color).join(', ')})`;
      context.fillRect(0, 0, w, h);
      // Satin shines almost white where the light hits a fold.
      context.globalCompositeOperation = 'screen';
      context.globalAlpha = 0.05;
      cloth();
      context.globalAlpha = 1;
      // The colour filled the gap too: keep only where there is cloth.
      const mask = (this.mask ||= document.createElement('canvas'));
      mask.width = w;
      mask.height = h;
      const maskContext = mask.getContext('2d');
      maskContext.drawImage(image, 0, 0, half, h, -shift, 0, half, h);
      maskContext.drawImage(image, half, 0, half, h, half + shift, 0, half, h);
      context.globalCompositeOperation = 'destination-in';
      context.drawImage(mask, 0, 0);
    },
    play(canvas, duration, delay) {
      const start = performance.now() + delay;
      const step = now => {
        const t = Math.min(1, Math.max(0, (now - start) / duration));
        this.draw(canvas, t, this.ASIDE * t);
        if (t < 1 && canvas.isConnected) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    },
  },

  /* ---------- The opening ---------- */

  FRONTS: {
    arch: '<div class="arch-doors"><div class="arch-door arch-door-left"><i></i></div><div class="arch-door arch-door-right"><i></i></div><button type="button" class="wax-seal arch-seal scene-open"><span></span></button></div>',
    curtain:
      '<canvas class="scene-cloth" aria-hidden="true"></canvas><p class="curtain-names"></p><button type="button" class="curtain-cord scene-open"><img src="/assets/images/opening/rope.webp" width="192" height="1200" alt=""></button>',
    stamp:
      '<div class="mail" aria-hidden="true"><i class="mail-under"></i><div class="mail-front"><p class="mail-to"></p></div></div><button type="button" class="stamp-front scene-open"><span class="scene-stamp-edge"></span><img alt=""><span class="scene-stamp-names"></span></button><div class="mail-mark" aria-hidden="true"></div>',
  },
  buildOpening({ name = '', appearance = {}, guestName, lang } = {}) {
    const l = this.text(lang),
      scene = this.STYLES[this.style()] || 'arch',
      layer = document.createElement('section');
    layer.className = `scene-opening ${scene}-opening`;
    layer.dataset.opening = scene;
    layer.setAttribute('role', 'dialog');
    layer.setAttribute('aria-modal', 'true');
    layer.setAttribute('aria-label', l.dialog);
    layer.innerHTML = `${this.FRONTS[scene]}<div class="scene-welcome"><p class="scene-guest" hidden></p><p class="scene-text"></p></div><p class="scene-hint" aria-live="polite"></p>`;
    LumaEnvelope.applyAppearance(layer, appearance, name);
    layer.dataset.font = window.LumaPresentation?.current?.font || 'classic';
    layer.querySelector('.scene-text').textContent = l[scene].welcome;
    layer.querySelector('.scene-hint').textContent = l[scene].hint;
    layer.querySelector('.scene-open').setAttribute('aria-label', l[scene].open);
    const greeting = window.LumaCeremony?.guestGreeting?.(guestName, lang);
    if (greeting) {
      const guest = layer.querySelector('.scene-guest');
      guest.textContent = greeting;
      guest.hidden = false;
    }
    if (scene === 'curtain') this.curtainFront(layer, name, appearance);
    if (scene === 'stamp') {
      // The names on the stamp have the same color as on the photo it grows into.
      const ink = document
        .getElementById('invitation')
        ?.style.getPropertyValue('--invite-hero-text');
      if (ink) layer.style.setProperty('--invite-hero-text', ink);
      const sender = document.createElement('small');
      sender.textContent = name ? l.stamp.sender(name) : '';
      layer.querySelector('.scene-text').append(sender);
      layer.querySelector('.mail-to').textContent = greeting || l.stamp.to;
      layer.querySelector('.mail-mark').innerHTML = this.postmark(name);
      layer.querySelector('.stamp-front img').src =
        document.getElementById('inviteCoverImage')?.src || '/assets/images/wedding-hero.webp';
      layer.querySelector('.scene-stamp-names').replaceChildren(...this.stampNames(name));
    }
    return layer;
  },
  curtainFront(layer, name, appearance) {
    // Two names hang on either side of the cord; anything else goes under the tassel.
    const names = layer.querySelector('.curtain-names'),
      parts = name.split(/\s+(?:&|ve|and)\s+/i),
      texts = parts.length === 2 ? parts : [name];
    names.classList.toggle('is-single', texts.length === 1);
    names.replaceChildren(
      ...texts.map(text => {
        const span = document.createElement('span');
        span.textContent = text;
        return span;
      }),
    );
    names.style.setProperty('--letters', Math.max(4, ...texts.map(text => text.length)));
    const canvas = layer.querySelector('.scene-cloth');
    canvas.dataset.color = appearance.paper_color || '';
    this.cloth.load();
    this.cloth.draw(canvas, 0);
  },

  // Same contract as LumaCeremony.show: owner (LumaEnvelope) keeps the layer and unlocks the page.
  show(owner, options) {
    owner.close();
    const invitation = document.getElementById('invitation'),
      l = this.text(options.lang),
      calm = this.calm(),
      layer = this.buildOpening(options);
    owner.layer = layer;
    if (invitation) {
      invitation.inert = true;
      invitation.classList.add('scene-waiting');
    }
    document.documentElement.classList.add('envelope-locked');
    document.body.appendChild(layer);
    const scene = layer.dataset.opening,
      seal = layer.querySelector('.scene-open');
    const finish = () => {
      owner.close();
      if (options.onFinish) {
        options.onFinish();
        return;
      }
      const heading = invitation?.querySelector('h1');
      if (heading) {
        heading.tabIndex = -1;
        heading.focus({ preventScroll: true });
      }
    };
    let opened = false;
    const open = ({ skip = false } = {}) => {
      if (opened && !skip) return;
      if (!opened) options.onOpen?.();
      opened = true;
      clearTimeout(this.timer);
      invitation?.classList.remove('scene-waiting');
      if (skip) {
        finish();
        return;
      }
      layer.classList.add('is-open');
      layer.querySelector('.scene-hint').textContent = l.opening;
      if (scene === 'curtain') {
        const canvas = layer.querySelector('.scene-cloth');
        if (calm) this.cloth.draw(canvas, 1, this.cloth.ASIDE);
        else this.cloth.play(canvas, 2300, 430);
      }
      this.timer = setTimeout(finish, calm ? 300 : this.OPENING_MS[scene]);
    };
    this.controller = new AbortController();
    const signal = { signal: this.controller.signal };
    let touchY = 0,
      wheel = 0;
    layer.addEventListener('click', () => open(), signal);
    layer.addEventListener(
      'wheel',
      event => {
        event.preventDefault();
        wheel += event.deltaY;
        if (Math.abs(wheel) >= 24) open();
      },
      { ...signal, passive: false },
    );
    layer.addEventListener('touchstart', event => (touchY = event.touches[0]?.clientY || 0), {
      ...signal,
      passive: true,
    });
    layer.addEventListener(
      'touchmove',
      event => {
        event.preventDefault();
        if (Math.abs(touchY - (event.touches[0]?.clientY || touchY)) >= 24) open();
      },
      { ...signal, passive: false },
    );
    layer.addEventListener(
      'keydown',
      event => {
        // The focus ring shows only to people who use the keyboard.
        layer.classList.add('has-keyboard');
        if (event.key === 'Tab') {
          event.preventDefault();
          seal.focus({ preventScroll: true });
        }
        if (event.key === 'Escape') {
          event.preventDefault();
          open({ skip: true });
        }
      },
      signal,
    );
    seal.focus({ preventScroll: true });
  },
  close() {
    clearTimeout(this.timer);
    this.controller?.abort();
    this.controller = null;
    document.getElementById('invitation')?.classList.remove('scene-waiting');
  },
};
