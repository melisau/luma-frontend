/* The picture in the castle's gate: the owner's own photo waits in the light at the end of the invitation.
   It is stored like the other pictures of the event, under a position of its own. */
window.LumaGatePortrait = {
  POSITION: 'scene-portrait',
  OPENING: 'princess_castle',
  LIMIT: 5 * 1024 * 1024,

  init() {
    const panel = document.createElement('section');
    panel.className = 'editor-panel gate-panel';
    panel.innerHTML = `<div class="editor-panel-head"><span>♕</span><div><h2>Kapıdaki fotoğraf</h2><p>Davetiyenin sonunda şatonun ışıklı kapısında görünür. İsteğe bağlı; eklemezsen kapıda yalnız ışık yanar.</p></div></div>
      <div class="gate-field"><div class="gate-crop" tabindex="0" role="group" aria-label="Fotoğrafın kapıdaki yeri. Ok tuşlarıyla kaydırabilirsin."><img alt=""></div>
      <div class="gate-actions"><label class="visual-add"><b>Fotoğraf seç</b><input type="file" accept="image/jpeg,image/png,image/webp" hidden></label><button type="button" class="text-btn gate-remove">Fotoğrafı kaldır</button><p class="gate-help">Yüzü ortalamak için fotoğrafı sürükle.</p><small>JPG, PNG veya WebP · En fazla 5 MB</small></div></div>`;
    document.getElementById('coverDropzone').closest('.editor-panel').before(panel);
    this.panel = panel;
    this.crop = panel.querySelector('.gate-crop');
    panel.querySelector('input').onchange = event => {
      this.choose(event.target.files[0]);
      event.target.value = '';
    };
    panel.querySelector('.gate-remove').onclick = () => {
      this.remove();
      this.changed();
      panel.querySelector('.visual-add').focus?.();
    };
    this.drag();
    this.sync();
  },
  item() {
    return LumaVisualLayers.items.findLast(item => item.position === this.POSITION) || null;
  },
  choose(file) {
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > this.LIMIT) {
      toast('JPG, PNG veya WebP ve en fazla 5 MB seçin.');
      return;
    }
    this.remove();
    const src = URL.createObjectURL(file);
    LumaVisualLayers.urls.push(src);
    LumaVisualLayers.items.push({
      id: `draft-${Date.now()}-${Math.random().toString(16).slice(2)}`,
      src,
      file,
      position: this.POSITION,
      placement: 'custom',
      background_fit: 'cover',
      frame: 'none',
      motion: 'none',
      width: 100,
      x: 50,
      y: 30,
      caption: '',
    });
    this.changed(true);
  },
  remove() {
    LumaVisualLayers.items = LumaVisualLayers.items.filter(item => {
      if (item.position !== this.POSITION) return true;
      if (item.file) {
        URL.revokeObjectURL(item.src);
        LumaVisualLayers.urls = LumaVisualLayers.urls.filter(url => url !== item.src);
      }
      return false;
    });
  },
  changed(show = false) {
    this.sync();
    LumaEditorPreview?.schedule();
    if (show) setTimeout(() => this.show(), 700);
  },
  // Brings the gate into view in the preview, so that the choice is seen at once.
  show() {
    const page = LumaEditorPreview?.frame?.contentDocument?.getElementById('invitation'),
      gate = page?.querySelector('.gate-photo');
    if (!gate) return;
    const box = gate.getBoundingClientRect();
    page.scrollTop += box.top + box.height / 2 - page.clientHeight / 2;
  },
  // Called with every preview: the field belongs to the castle only.
  sync() {
    if (!this.panel) return;
    const item = this.item(),
      image = this.crop.querySelector('img');
    this.panel.classList.toggle(
      'is-off',
      document.getElementById('openingStyle').value !== this.OPENING,
    );
    this.panel.classList.toggle('has-photo', !!item);
    this.panel.querySelector('.visual-add b').textContent = item
      ? 'Başka fotoğraf seç'
      : 'Fotoğraf seç';
    if (!item) {
      image.removeAttribute('src');
      return;
    }
    if (image.getAttribute('src') !== item.src) image.src = item.src;
    image.style.objectPosition = `${item.x}% ${item.y}%`;
  },
  move(x, y) {
    const item = this.item();
    if (!item) return;
    item.x = Math.round(Math.min(100, Math.max(0, x)));
    item.y = Math.round(Math.min(100, Math.max(0, y)));
    this.sync();
  },
  drag() {
    let from = null;
    const crop = this.crop,
      image = crop.querySelector('img');
    crop.addEventListener('pointerdown', event => {
      const item = this.item();
      if (!item || !image.naturalWidth) return;
      // How much of the photo is hidden beyond the frame, in both directions.
      const box = crop.getBoundingClientRect(),
        scale = Math.max(box.width / image.naturalWidth, box.height / image.naturalHeight);
      from = {
        left: event.clientX,
        top: event.clientY,
        x: item.x,
        y: item.y,
        wide: image.naturalWidth * scale - box.width,
        tall: image.naturalHeight * scale - box.height,
      };
      crop.setPointerCapture(event.pointerId);
    });
    crop.addEventListener('pointermove', event => {
      if (!from) return;
      this.move(
        from.wide > 1 ? from.x - ((event.clientX - from.left) / from.wide) * 100 : from.x,
        from.tall > 1 ? from.y - ((event.clientY - from.top) / from.tall) * 100 : from.y,
      );
    });
    const end = () => {
      if (from) this.changed();
      from = null;
    };
    crop.addEventListener('pointerup', end);
    crop.addEventListener('pointercancel', end);
    crop.addEventListener('keydown', event => {
      const item = this.item(),
        step = { ArrowLeft: [5, 0], ArrowRight: [-5, 0], ArrowUp: [0, 5], ArrowDown: [0, -5] }[
          event.key
        ];
      if (!item || !step) return;
      event.preventDefault();
      this.move(item.x + step[0], item.y + step[1]);
      this.changed();
    });
  },
};
