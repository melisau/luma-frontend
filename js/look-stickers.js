/* A few ready-made stickers for some of the looks. Each has its own place and its own move, which follows the
   guest's scroll position; css/look-stickers.css says what a move does with --pass (0 when the section enters
   the screen, 1 when it has left). The owner's own stickers (visual-layers.js) are a separate matter. */
window.LumaLookStickers = {
  IMAGES: '/assets/images/stickers/looks/',
  PLACES: {
    story: '#story',
    countdown: '#inviteCountdown',
    details: '#details',
    memories: '#memories',
    footer: '.invite-footer',
  },
  // look id -> [picture, section, move, 'left' or 'right', height in the section (%), width (% of the screen)]
  SETS: {
    orman: [
      ['olive', 'story', 'reach', 'left', 12, 25],
      ['olive', 'details', 'reach', 'right', 6, 25],
      ['rings', 'memories', 'grow', 'right', 5, 24],
    ],
    'zeytin-altin': [
      ['olive', 'story', 'reach', 'right', 10, 26],
      ['rings', 'details', 'grow', 'right', 5, 24],
      ['olive', 'memories', 'visit', 'left', 6, 25],
    ],
    'pudra-botanik': [
      ['eucalyptus', 'story', 'reach', 'left', 10, 22],
      ['daisy', 'details', 'grow', 'right', 4, 19],
      ['daisy', 'memories', 'roll', 'left', 8, 15],
    ],
    'kapi-adacayi': [
      ['fern', 'story', 'reach', 'left', 8, 24],
      ['daisy', 'memories', 'grow', 'right', 5, 17],
    ],
    'kina-gecesi': [
      ['poppy', 'story', 'grow', 'right', 5, 22],
      ['poppy', 'details', 'visit', 'left', 4, 20],
    ],
    'gece-altin': [
      ['star', 'story', 'fade', 'right', 8, 15],
      ['rings', 'details', 'grow', 'right', 5, 23],
    ],
    deniz: [
      ['plane', 'story', 'cross', 'left', 8, 24],
      ['plane', 'memories', 'cross', 'right', 7, 18],
    ],
    'pul-deniz': [['plane', 'details', 'cross', 'left', 3, 22]],
    'pastel-kutlama': [
      ['balloon-pink', 'story', 'rise', 'right', 60, 17],
      ['balloon-blue', 'details', 'rise', 'left', 70, 15],
      ['star', 'memories', 'roll', 'right', 6, 14],
    ],
    'pasta-cilek': [
      ['balloon-pink', 'memories', 'rise', 'right', 62, 17],
      ['balloon-pearl', 'memories', 'rise', 'left', 88, 13],
    ],
    'pasta-cikolata': [['balloon-gold', 'memories', 'rise', 'right', 62, 17]],
    'yaris-kirmizi': [['star', 'memories', 'grow', 'right', 6, 17]],
    'yaris-mavi': [['star', 'memories', 'grow', 'right', 6, 17]],
    'orman-gelincik': [['daisy', 'memories', 'roll', 'left', 7, 15]],
  },
  has(look) {
    return Object.hasOwn(this.SETS, look || '');
  },

  // Called whenever the invitation is written again: guest page, editor and preview.
  apply(settings = {}) {
    const root = document.getElementById('invitation');
    if (!root) return;
    root.querySelectorAll('.look-stickers').forEach(element => element.remove());
    if (settings.stickers !== 'look' || !this.has(settings.look)) return;
    for (const [image, place, move, side, top, width] of this.SETS[settings.look]) {
      const section = root.querySelector(this.PLACES[place]);
      if (!section) continue;
      let layer = section.querySelector(':scope > .look-stickers');
      if (!layer) {
        layer = document.createElement('div');
        layer.className = 'look-stickers';
        layer.setAttribute('aria-hidden', 'true');
        section.append(layer);
      }
      const sticker = document.createElement('img');
      sticker.className = `look-sticker move-${move} on-${side}`;
      sticker.src = `${this.IMAGES}${image}.webp`;
      sticker.alt = '';
      sticker.decoding = 'async';
      sticker.style.cssText = `--top:${top}%;--wide:${width}`;
      layer.append(sticker);
    }
    this.attach(root);
  },
  measure(root) {
    this.read(root)?.();
  },
  // Reads where the layers are and gives back the writing, so a scene can do its own reading in between.
  read(root) {
    const screen = root.clientHeight,
      layers = [...root.querySelectorAll('.look-stickers')];
    if (!screen || !layers.length) return;
    const origin = root.getBoundingClientRect().top,
      calm = matchMedia('(prefers-reduced-motion: reduce)').matches,
      boxes = layers.map(layer => layer.getBoundingClientRect());
    return () =>
      layers.forEach((layer, index) => {
        const { top, height } = boxes[index],
          pass = calm ? 0.5 : (origin + screen - top) / (screen + height);
        layer.style.setProperty('--pass', Math.min(1, Math.max(0, pass)).toFixed(4));
      });
  },
  attach(root) {
    this.stop?.();
    if (!root.querySelector('.look-stickers')) return;
    let queued = 0;
    const queue = () => {
      queued ||= requestAnimationFrame(() => {
        queued = 0;
        this.measure(root);
      });
    };
    // A scene follows the scroll already and moves the stickers along with the rest.
    const led = Boolean(root.dataset.scene && root.sceneCleanup);
    if (led) root.readStickers = () => this.read(root);
    else root.addEventListener('scroll', queue, { passive: true });
    addEventListener('resize', queue);
    this.stop = () => {
      delete root.readStickers;
      root.removeEventListener('scroll', queue);
      removeEventListener('resize', queue);
      cancelAnimationFrame(queued);
      this.stop = null;
    };
    queue();
  },
  // The editor preview runs no scripts of its own, so its copy is watched from here.
  watch(root) {
    if (!root.querySelector('.look-stickers')) return;
    let last = -1;
    const look = () => {
      if (!root.isConnected) return;
      if (root.scrollTop !== last) {
        last = root.scrollTop;
        this.measure(root);
      }
      requestAnimationFrame(look);
    };
    look();
  },
};
