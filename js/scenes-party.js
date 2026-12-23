/* More invitations that join js/scenes.js: New Year, Halloween, space, baby shower, a trip (five kinds), disco,
   concert and the pop-up greeting card. As in js/scenes-birthday.js, this file puts the parts in place and
   paints what a style sheet cannot; css/scenes-party.css decides what moves. */
(() => {
  const scenes = window.LumaScenes,
    { make, fit, animate, join, party, stage, digitRow, confetti, burst, between } =
      window.LumaBirthday.kit,
    { closest } = window.LumaBirthday,
    IMAGES = '/assets/images/opening/party/',
    TAU = Math.PI * 2;

  const pic = (name, className = '') => {
    const image = new Image();
    image.src = `${IMAGES}${name}.webp`;
    image.alt = '';
    image.decoding = 'async';
    if (className) image.className = className;
    return image;
  };
  const styled = (element, style) => {
    element.style.cssText = style;
    return element;
  };
  const list = (count, build) => Array.from({ length: count }, (_, index) => build(index));
  // Things that are scattered always lie in the same places.
  const scatter = (name, count, build) => {
    const random = scenes.seeded(name);
    return list(count, index => build(random, index));
  };
  const words = (about, countdown, details, memories, memoryTitle) => ({
    about,
    countdown,
    details,
    memories,
    memoryTitle,
  });
  const labels = (open, hint, reply) => ({ welcome: '', open, hint, reply });
  const writeReply = (root, reply, data) => {
    reply.querySelector('h2').textContent = scenes.text(data.language)[root.dataset.scene].reply;
  };
  const nameOn = (layer, name) => {
    layer.querySelector('.party-names').textContent = name;
  };
  // A picture that hangs on every card of the details section.
  const onCards = (root, build) =>
    root.querySelectorAll('#details article').forEach((article, index) => {
      const holder = scenes.part('card-thing');
      holder.append(build(index));
      article.append(holder);
    });
  const snow = () => make('snowfall', ...list(3, () => document.createElement('i')));

  /* ---------- Yılbaşı: the clock strikes midnight ---------- */

  const newYearKind = appearance => closest(appearance, { yesil: '#1F4A36', gece: '#16244A' });
  const BAUBLES = { yesil: ['kirmizi', 'altin', 'gumus'], gece: ['lacivert', 'gumus', 'altin'] };
  const bauble = (color, style) => styled(make('bauble', pic(`bauble-${color}`)), style);
  const garlandPart = (kind, side = '') =>
    make(
      `garland-part ${side}`.trim(),
      pic('pine'),
      ...[
        [9, 30, 15, 0],
        [24, 58, 19, 1],
        [40, 70, 13, 2],
        [57, 72, 20, 0],
        [73, 60, 14, 1],
        [88, 34, 18, 2],
      ].map(([x, y, size, color], index) =>
        bauble(BAUBLES[kind][color], `left:${x}%;top:${y}%;--s:${size}%;--i:${index}`),
      ),
    );
  const nightKind = appearance => closest(appearance, { mor: '#4A2F6E', yesil: '#1F3B34' });
  // The two outer parts are shown only on a wide screen, where one branch is not long enough.
  const garland = kind =>
    make(
      'garland',
      garlandPart(kind),
      garlandPart(kind, 'garland-left'),
      garlandPart(kind, 'garland-right'),
    );
  const clock = () =>
    make('clock', pic('dial'), pic('hour', 'clock-hour'), pic('minute', 'clock-minute'));
  join('new_year_party', 'newyear', {
    duration: 3900,
    markup:
      '<div class="bokeh"></div><div class="snow-place"></div><p class="party-names"></p><button type="button" class="newyear-front scene-open"></button><canvas class="party-air" aria-hidden="true"></canvas>',
    editor: {
      fields: ['paper_color'],
      paper: 'Gecenin rengi',
      note: 'Misafir saate dokunur, akrep ve yelkovan gece yarısını vurur, altın konfeti dökülür. Kalan gün sayısı çam dalından sarkan süslerle gösterilir, sonda havai fişekler patlar. Çam yeşili ve gece mavisi vardır.',
    },
    labels: {
      tr: labels(
        'Saati gece yarısına getir ve davetiyeyi aç',
        'Gece yarısı için saate dokunun',
        'Yeni yıla birlikte girelim',
      ),
      en: labels(
        'Bring the clock to midnight and open the invitation',
        'Tap the clock for midnight',
        'Let’s step into the new year together',
      ),
    },
    front(layer, { name, appearance }) {
      const kind = newYearKind(appearance);
      layer.dataset.kind = kind;
      nameOn(layer, name);
      layer.querySelector('.snow-place').replaceWith(snow(), garland(kind));
      layer.querySelector('.scene-open').append(clock());
    },
    open(layer, invitation, calm) {
      if (calm) return;
      const fall = confetti(layer.querySelector('.party-air'), {
        colors: ['#F3C76A', '#FFE9B8', '#C98F2E', '#FFF7E6', '#D8DEE8'],
        count: 190,
        from: [0.5, 0.6],
        power: 1.05,
        seed: 'midnight',
      });
      layer.halt = animate(layer, seconds => (seconds < 1.75 ? true : fall(seconds - 1.75)));
    },
    decorate(root, data, appearance) {
      party(root, data, {
        tr: words(
          'Yılbaşı gecesi',
          'Partiye kalan',
          'Nerede, ne zaman?',
          'Geceden kareler',
          'Yılın ilk anılarını birlikte toplayalım.',
        ),
        en: words(
          'New Year’s Eve',
          'Time to the party',
          'Where and when?',
          'Moments from the night',
          'Let’s gather the first memories of the year.',
        ),
      });
      const kind = newYearKind(appearance);
      root.dataset.kind = kind;
      stage(root, 'newyear-stage', make('bokeh'), snow(), clock(), garland(kind));
      digitRow(root, 'bauble-row', (digit, index) => {
        const number = document.createElement('b');
        number.textContent = digit;
        const ball = make('bauble', pic(`bauble-${BAUBLES[kind][index % 3]}`), number);
        ball.dataset.color = BAUBLES[kind][index % 3];
        return styled(ball, `--i:${index}`);
      });
      onCards(root, index => bauble(BAUBLES[kind][index % 3], `--i:${index}`));
    },
    reply(root, reply, data) {
      writeReply(root, reply, data);
      const canvas = document.createElement('canvas'),
        pin = make('party-pin', ...reply.children);
      canvas.className = 'party-canvas';
      reply.append(pin);
      pin.prepend(scenes.part('newyear-sky'), canvas);
      pin.append(garland(root.dataset.kind));
    },
    // The fireworks follow the scroll position, forwards and backwards.
    drive(root) {
      root.querySelector('.bauble-row')?.build?.();
      const canvas = root.querySelector('.party-canvas'),
        pin = Number(root.querySelector('.scene-reply')?.style.getPropertyValue('--pin') || 0);
      if (!canvas || pin === canvas.shown) return;
      canvas.shown = pin;
      const { context, width, height } = fit(canvas, 1.25),
        side = Math.min(width, height),
        random = scenes.seeded('new year');
      context.globalCompositeOperation = 'lighter';
      for (let index = 0; index < 9; index++)
        burst(
          context,
          {
            x: width * (0.12 + random() * 0.76),
            y: height * (0.12 + random() * 0.34),
            size: side * (0.26 + random() * 0.2),
            ground: height,
            color: ['#FFD27A', '#FF8FA8', '#BFD9FF', '#FFF1CF', '#8CF0B9'][index % 5],
            seed: `n${index}`,
            kind: index % 3 === 1 ? 'willow' : 'peony',
          },
          pin * 7.4 - 0.5 - index * 0.62,
        );
    },
  });

  /* ---------- Halloween: the pumpkin's candle ---------- */

  const BAT =
    '<svg viewBox="0 0 120 56"><path d="M60 17c2-1 3-5 4-9 2 3 3 5 5 6 3 0 5-1 8-3 9-5 24-8 41-3-9 4-13 10-14 18-7-3-13-1-17 6-4-5-10-5-15 0-3 3-7 9-12 20-5-11-9-17-12-20-5-5-11-5-15 0-4-7-10-9-17-6C15 18 11 12 2 8c17-5 32-2 41 3 3 2 5 3 8 3 2-1 3-3 5-6 1 4 2 8 4 9z"/></svg>';
  const bats = (name, count) =>
    make(
      'bats',
      ...scatter(name, count, (random, index) => {
        const bat = make('bat');
        bat.innerHTML = BAT;
        return styled(
          bat,
          `left:${(6 + random() * 88).toFixed(1)}%;top:${(6 + random() * 56).toFixed(1)}%;--s:${(5 + random() * 9).toFixed(1)};--i:${index};--x:${((random() - 0.5) * 150).toFixed(0)};--y:${(-30 - random() * 70).toFixed(0)}`,
        );
      }),
    );
  const pumpkin = (kind, style = '') =>
    styled(
      make(
        'pumpkin',
        pic(`pumpkin-${kind}-out`),
        document.createElement('i'),
        pic(`pumpkin-${kind}-lit`, 'pumpkin-lit'),
      ),
      style,
    );
  const mist = () => make('mist', document.createElement('i'), document.createElement('i'));
  join('halloween_night', 'halloween', {
    duration: 3000,
    markup:
      '<div class="night-stars"></div><div class="big-moon"></div><p class="party-names"></p><button type="button" class="halloween-front scene-open"></button>',
    editor: {
      fields: ['paper_color'],
      paper: 'Gecenin rengi',
      note: 'Misafir balkabağına dokunur, içindeki mum yanar ve yarasalar havalanır. Kalan gün sayısı balkabaklarına oyulmuş olarak görünür, sonda balkabakları tek tek yanar. Mor gece ve karanlık orman vardır; koyu davetiye renkleriyle güzel durur.',
    },
    labels: {
      tr: labels(
        'Balkabağının mumunu yak ve davetiyeyi aç',
        'Mumu yakmak için dokunun',
        'Cesaretin var mı?',
      ),
      en: labels(
        'Light the pumpkin’s candle and open the invitation',
        'Tap to light the candle',
        'Do you dare to come?',
      ),
    },
    front(layer, { name, appearance }) {
      layer.dataset.kind = nightKind(appearance);
      nameOn(layer, name);
      layer.querySelector('.big-moon').append(pic('moon'));
      layer.querySelector('.scene-open').append(pumpkin('a'));
      layer.append(bats('door', 9), mist());
    },
    decorate(root, data, appearance) {
      root.dataset.kind = nightKind(appearance);
      party(root, data, {
        tr: words(
          'Cadılar gecesi',
          'Geceye kalan',
          'Nerede, ne zaman?',
          'Geceden kareler',
          'En ürkütücü kareleri birlikte toplayalım.',
        ),
        en: words(
          'Halloween night',
          'Time to the night',
          'Where and when?',
          'Moments from the night',
          'Let’s gather the spookiest moments.',
        ),
      });
      stage(
        root,
        'halloween-stage',
        make('night-stars'),
        make('big-moon', pic('moon')),
        bats('sky', 6),
        pumpkin('b', '--x:-34;--s:44;--i:1'),
        pumpkin('b', '--x:35;--s:36;--i:2'),
        pumpkin('a', '--x:0;--s:66;--i:0'),
        mist(),
      );
      digitRow(root, 'pumpkin-row', (digit, index) =>
        styled(
          make('pumpkin-digit', document.createElement('i'), pic(`pumpkin-${digit}`)),
          `--i:${index}`,
        ),
      );
      onCards(root, index => pumpkin(index % 2 ? 'b' : 'a', `--i:${index}`));
    },
    reply(root, reply, data) {
      writeReply(root, reply, data);
      const pin = make('party-pin', ...reply.children);
      reply.append(pin);
      pin.prepend(make('big-moon', pic('moon')), bats('reply', 7));
      pin.append(
        make(
          'pumpkin-patch',
          ...[
            [-40, 30, 'b', 4, 1],
            [38, 34, 'b', 5, 3],
            [-15, 40, 'a', 2, 0],
            [18, 30, 'b', 0, 4],
            [-33, 38, 'a', -4, 2],
            [27, 46, 'a', -5, 5],
          ].map(([x, size, kind, y, order]) =>
            pumpkin(kind, `--x:${x};--s:${size};--y:${y};--i:${order}`),
          ),
        ),
        mist(),
      );
    },
    drive(root) {
      root.querySelector('.pumpkin-row')?.build?.();
    },
  });

  /* ---------- Uzay: lift-off ---------- */

  const rocketKind = appearance => closest(appearance, { kirmizi: '#B3211C', mavi: '#1D3F9A' });
  const rocket = kind =>
    make(
      'rocket',
      make('jet', document.createElement('i'), document.createElement('i')),
      pic(`rocket-${kind}`),
    );
  const planet = (name, style = '') => styled(make(`planet planet-${name}`, pic(name)), style);
  // Smoke that rolls out over the ground on both sides of the rocket.
  const smoke = (canvas, from) => {
    const puffs = scatter('smoke', 74, (random, index) => ({
      side: index % 2 ? 1 : -1,
      late: random() * 1.5,
      far: 0.15 + random() * 0.95,
      rise: random() * 0.26,
      size: 0.06 + random() * 0.13,
      tone: 205 + Math.floor(random() * 45),
    }));
    return seconds => {
      const { context, width, height } = fit(canvas, 1),
        unit = Math.max(width, 520);
      for (const puff of puffs) {
        const t = seconds - puff.late;
        if (t < 0) continue;
        const go = 1 - Math.exp(-1.5 * t),
          x = width * from[0] + puff.side * puff.far * go * unit * 0.62,
          y = height * from[1] - puff.rise * go * unit * 0.5,
          size = unit * puff.size * (0.35 + go * 1.25),
          light = 0.34 * Math.min(1, t * 5) * Math.exp(-0.62 * t),
          cloud = context.createRadialGradient(x, y - size * 0.18, size * 0.05, x, y, size);
        cloud.addColorStop(0, `rgba(${puff.tone},${puff.tone - 6},${puff.tone - 10},${light})`);
        cloud.addColorStop(1, `rgba(${puff.tone - 40},${puff.tone - 42},${puff.tone - 30},0)`);
        context.fillStyle = cloud;
        context.fillRect(x - size, y - size, size * 2, size * 2);
      }
      return seconds < 4.5;
    };
  };
  join('space_trip', 'space', {
    duration: 4000,
    markup:
      '<div class="space-far"></div><div class="space-near"></div><p class="party-names"></p><button type="button" class="space-front scene-open"></button><canvas class="party-air" aria-hidden="true"></canvas>',
    editor: {
      fields: ['paper_color'],
      paper: 'Roket rengi',
      note: 'Misafir rokete dokunur, motor çalışır ve roket Ay’dan kalkar. Kaydırdıkça gezegenler yanınızdan geçer, kalan gün sayısı Ay taşından yapılmış rakamlarla görünür ve roket sonda geri iner. Kırmızı ve mavi roket vardır.',
    },
    labels: {
      tr: labels(
        'Roketi ateşle ve davetiyeyi aç',
        'Fırlatmak için rokete dokunun',
        'Mürettebatta yeriniz hazır',
      ),
      en: labels(
        'Launch the rocket and open the invitation',
        'Tap the rocket to launch',
        'Your seat in the crew is ready',
      ),
    },
    front(layer, { name, appearance }) {
      nameOn(layer, name);
      layer
        .querySelector('.scene-open')
        .append(planet('mavi'), make('moon-ground', pic('ground')), rocket(rocketKind(appearance)));
    },
    open(layer, invitation, calm) {
      if (calm) return;
      const jet = layer.querySelector('.rocket').getBoundingClientRect(),
        roll = smoke(layer.querySelector('.party-air'), [0.5, (jet.bottom - 8) / innerHeight]);
      layer.halt = animate(layer, roll);
    },
    decorate(root, data, appearance) {
      const kind = rocketKind(appearance);
      root.dataset.kind = kind;
      party(root, data, {
        tr: words(
          'Görev bilgisi',
          'Fırlatmaya kalan',
          'Buluşma noktası',
          'Görevden kareler',
          'Bu yolculuğun anılarını birlikte toplayalım.',
        ),
        en: words(
          'Mission briefing',
          'Time to launch',
          'Meeting point',
          'Moments from the mission',
          'Let’s gather the memories of this voyage.',
        ),
      });
      const sky = scenes.part('space-sky');
      sky.append(make('space-far'), make('space-near'));
      root.prepend(sky);
      stage(root, 'space-stage', planet('satur'), planet('moon'), rocket(kind));
      digitRow(root, 'moon-row', (digit, index) => styled(pic(`moon-${digit}`), `--i:${index}`));
      root.querySelector('#story')?.append(scenes.part('drift'));
      root.querySelector('#story .drift')?.append(planet('mavi'));
      root.querySelector('#details')?.append(scenes.part('drift drift-right'));
      root.querySelector('#details .drift')?.append(planet('pembe'));
    },
    reply(root, reply, data) {
      writeReply(root, reply, data);
      const pin = make('party-pin', ...reply.children);
      reply.append(pin);
      pin.append(make('landing', make('moon-ground', pic('ground')), rocket(root.dataset.kind)));
    },
    drive(root) {
      root.querySelector('.moon-row')?.build?.();
      const length = root.scrollHeight - root.clientHeight;
      if (length > 0) root.style.setProperty('--far', (root.scrollTop / length).toFixed(4));
    },
  });

  /* ---------- Baby shower: a bear in a balloon ---------- */

  const babyKind = appearance =>
    closest(appearance, { pembe: '#F2C6C2', mavi: '#A9C9E4', krem: '#EAD9B8' });
  const clouds = (name, places) =>
    make(
      `cloud-bank cloud-${name}`,
      ...places.map(([x, y, size, which], index) =>
        styled(
          make('cloud', pic(`cloud-${which}`)),
          `left:${x}%;top:${y}%;--s:${size};--i:${index};--to:${x < 50 ? -1 : 1}`,
        ),
      ),
    );
  const balloon = kind => make('air-balloon', pic(`balloon-${kind}`));
  join('baby_balloon', 'baby', {
    duration: 3100,
    markup:
      '<p class="party-names"></p><button type="button" class="baby-front scene-open"></button>',
    editor: {
      fields: ['paper_color'],
      paper: 'Balon rengi',
      note: 'Misafir balona dokunur, bulutlar iki yana açılır ve ayıcığın balonu yükselir. Kalan gün sayısı ahşap oyuncak küplerle gösterilir. Pembe, mavi ve krem balon vardır.',
    },
    labels: {
      tr: labels(
        'Balonu havalandır ve davetiyeyi aç',
        'Balonu havalandırmak için dokunun',
        'Onu birlikte karşılayalım',
      ),
      en: labels(
        'Let the balloon rise and open the invitation',
        'Tap to let the balloon rise',
        'Let’s welcome the little one together',
      ),
    },
    front(layer, { name, appearance }) {
      const kind = babyKind(appearance);
      layer.dataset.kind = kind;
      nameOn(layer, name);
      layer.querySelector('.scene-open').append(
        balloon(kind),
        clouds('front', [
          [12, 68, 100, 1],
          [86, 70, 108, 2],
          [40, 79, 104, 3],
          [70, 88, 120, 1],
          [16, 92, 120, 2],
          [52, 99, 130, 3],
        ]),
      );
    },
    decorate(root, data, appearance) {
      const kind = babyKind(appearance);
      root.dataset.kind = kind;
      party(root, data, {
        tr: words(
          'Bebeğimiz için',
          'Buluşmamıza kalan',
          'Nerede, ne zaman?',
          'Günden kareler',
          'Ona anlatacağımız anıları birlikte toplayalım.',
        ),
        en: words(
          'For our baby',
          'Time until we meet',
          'Where and when?',
          'Moments from the day',
          'Let’s gather the memories we will tell the little one.',
        ),
      });
      stage(
        root,
        'baby-stage',
        clouds('back', [
          [20, 45, 52, 2],
          [84, 56, 60, 3],
        ]),
        balloon(kind),
        clouds('low', [
          [6, 95, 92, 1],
          [94, 93, 96, 3],
          [50, 102, 110, 2],
        ]),
      );
      digitRow(root, 'block-row', (digit, index) =>
        styled(pic(`blocks/${kind}-${digit}`), `--i:${index}`),
      );
      onCards(root, index => pic(`cloud-${(index % 3) + 1}`));
    },
    reply(root, reply, data) {
      writeReply(root, reply, data);
      const pin = make('party-pin', ...reply.children);
      reply.append(pin);
      pin.prepend(
        clouds('back', [
          [18, 30, 60, 1],
          [82, 44, 66, 2],
        ]),
      );
      pin.append(
        balloon(root.dataset.kind),
        clouds('low', [
          [8, 96, 96, 3],
          [92, 94, 100, 1],
          [48, 103, 120, 2],
        ]),
      );
    },
    drive(root) {
      root.querySelector('.block-row')?.build?.();
    },
  });

  /* ---------- Tur: one ticket, five trips ---------- */

  const TRIPS = {
    ship: ['Gemi turu', 'Boat trip'],
    bus: ['Otobüs turu', 'Coach trip'],
    seaside: ['Deniz kenarı', 'By the sea'],
    history: ['Tarihi gezi', 'Historic tour'],
    winter: ['Kış tatili', 'Winter holiday'],
  };
  const tripOf = () => {
    const chosen = window.LumaPresentation?.current?.trip;
    return Object.hasOwn(TRIPS, chosen || '') ? chosen : 'ship';
  };
  // Real footage. Every shot has an upright and a wide cut and its first picture beside it (assets/images/
  // opening/party/trip), so there is something to see before, or instead of, the film.
  const SHOTS = {
    ship: 'gemi',
    bus: 'otobus',
    seaside: 'sahil',
    history: 'tarih',
    winter: 'kis',
  };
  // The names stay while the browser keeps pictures for a month, so a new cut raises the number.
  const CUT = '?v=4';
  const cut = name =>
    `${IMAGES}trip/${name}${matchMedia('(min-aspect-ratio:1/1)').matches ? '-genis' : ''}`;
  const film = mode => {
    const video = document.createElement('video'),
      source = cut(SHOTS[mode]);
    Object.assign(video, {
      muted: true,
      loop: true,
      playsInline: true,
      poster: `${source}.webp${CUT}`,
    });
    video.setAttribute('muted', '');
    video.setAttribute('playsinline', '');
    video.tabIndex = -1;
    // The first picture is enough for a guest who wants less motion, is saving data or has a very slow connection.
    const line = navigator.connection;
    if (scenes.calm() || line?.saveData || /2g/.test(line?.effectiveType || '')) return video;
    // It is fetched when it is first seen, starts once enough of it is there to go on without stopping (until then
    // its first picture stands still) and only runs while it can be seen.
    let seen = false;
    const go = () => {
      if (seen && !video.waiting) video.play().catch(() => {});
    };
    video.addEventListener('canplaythrough', go);
    new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      if (!seen) video.pause();
      else if (video.src) go();
      else {
        video.preload = 'auto';
        video.autoplay = !video.waiting;
        video.src = `${source}.mp4${CUT}`;
      }
    }).observe(video);
    return video;
  };
  const photo = name =>
    Object.assign(new Image(), {
      src: `${cut(name)}.webp${CUT}`,
      alt: '',
      className: 'trip-photo',
    });
  // The coach is met on the road: its photograph is on the ticket's side and at the end, the drive in between.
  const trip = (mode, parked = false) =>
    make(
      `trip trip-${mode}`,
      parked && mode === 'bus' ? photo('yol') : film(mode),
      ...(mode === 'winter' ? [snow()] : []),
    );
  // A boarding ticket; the smaller end is torn off when it is opened.
  const ticket = (name, mode, lang) => {
    const en = lang === 'en',
      main = make('ticket-main'),
      stub = make('ticket-stub'),
      part = (tag, text, className = '') =>
        Object.assign(document.createElement(tag), { textContent: text, className });
    main.append(
      part('p', TRIPS[mode][en ? 1 : 0], 'ticket-kind'),
      part('p', name, 'party-names'),
      part('p', scenes.eventDay?.() || '', 'ticket-day'),
    );
    stub.append(
      part('p', en ? 'Admit one' : 'Bir kişilik', 'ticket-seat'),
      make('ticket-code'),
      part('p', en ? 'Have a good trip' : 'İyi yolculuklar', 'ticket-wish'),
    );
    return make('ticket', main, stub);
  };
  // What the details are written on: a boarding pass, a map with the way to the meeting point and a luggage tag.
  // The map is drawn, not a real one, so it promises no place; the link under it leads to the real map.
  const BY_WATER = ['ship', 'seaside'];
  const map = mode => {
    const water = BY_WATER.includes(mode),
      ground = water
        ? `<path class="land" d="M-10 -10H118C112 14 84 20 78 44S52 74 30 76 6 96 -10 92Z"/>
           <path class="land" d="M206 190C204 160 226 150 246 146S274 116 300 112 326 104 332 106V190Z"/>
           <path class="land" d="M148 62C158 50 184 52 188 64S172 84 160 82 140 72 148 62Z"/>
           <path class="land" d="M96 138C104 130 120 132 122 142S108 156 100 152 90 144 96 138Z"/>
           <path class="line" d="M224 40q8-7 16 0t16 0M250 62q8-7 16 0t16 0M34 120q8-7 16 0t16 0M52 150q8-7 16 0t16 0"/>`
        : `<path class="park" d="M-10 -10H92C96 22 70 40 48 44S10 62 -10 58Z"/>
           <path class="park" d="M196 190C196 158 222 146 252 148S300 128 332 130V190Z"/>
           <path class="river" d="M-10 118C40 104 74 132 122 118S196 70 236 74 296 40 332 46"/>
           <path class="road" d="M-10 84H332M112 -10V190M214 -10 196 190M-10 156 120 150M214 34 332 14"/>`,
      way = water
        ? 'M62 58C92 96 128 104 150 100S206 78 224 100 244 132 252 136'
        : 'M30 155 112 150V84H258';
    const [x, y] = water ? [252, 136] : [258, 84];
    return scenes.part(
      `trip-map ${water ? 'by-water' : 'by-land'}`,
      `<svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice">${ground}
       <path class="way-ahead" d="${way}"/><path class="way" pathLength="1" d="${way}"/>
       <circle class="way-start" cx="${water ? 62 : 30}" cy="${water ? 58 : 155}" r="6"/>
       <g transform="translate(${x} ${y})"><g class="map-pin"><path d="M0 0C-5-12-15-18-15-30A15 15 0 0 1 15-30C15-18 5-12 0 0Z"/><circle cy="-30" r="5.5"/></g></g></svg>`,
    );
  };
  // What travels down the program, one stop after the other.
  const RIDES = {
    ship: '<path d="M4 25h32l-5 9H10Z"/><path d="M9 23v-6h20l3 6ZM13 15v-5h11l2 5Z"/><path d="M16 8V4h5v4Z"/>',
    bus: '<path fill-rule="evenodd" d="M4 11a3 3 0 0 1 3-3h25a4 4 0 0 1 4 4v15H4ZM8 12v6h7v-6ZM17 12v6h7v-6ZM26 12v6h7v-6Z"/><circle cx="12" cy="29" r="4"/><circle cx="28" cy="29" r="4"/>',
    seaside: '<path d="M18 4v21H6C12 20 16 13 18 4ZM21 9c5 4 9 10 10 16H21Z"/><path d="M5 28h30l-5 7H11Z"/>',
    history: '<path d="M20 4 36 13H4ZM7 15h5v14H7ZM17.5 15h5v14h-5ZM28 15h5v14h-5ZM4 31h32v4H4Z"/>',
    winter: '<path d="M3 9 37 3v2.5L21.5 8.3V13H30a4 4 0 0 1 4 4v13a5 5 0 0 1-5 5H11a5 5 0 0 1-5-5V17a4 4 0 0 1 4-4h8.5V8.8L3 11.5Z"/>',
  };
  const onTheWay = (root, mode, lang) => {
    const en = lang === 'en',
      [date, venue, note] = root.querySelectorAll('#details article');
    if (date) {
      const strip = scenes.part('pass-strip');
      strip.textContent = `${en ? 'Boarding pass' : 'Biniş kartı'} · ${TRIPS[mode][en ? 1 : 0]}`;
      date.prepend(strip);
      date.append(scenes.part('ticket-code'));
    }
    venue?.prepend(map(mode));
    note?.prepend(scenes.part('tag-hole'));
  };

  join('travel', 'tour', {
    duration: 2500,
    markup: '<button type="button" class="tour-front scene-open"></button>',
    editor: {
      fields: ['paper_color'],
      paper: 'Bilet rengi',
      trips: true,
      note: 'Misafir bilete dokunur, biletin koçanı kopar ve yolculuk başlar. Beş gezi çeşidi vardır: gemi, tur otobüsü, deniz kenarı, tarihi gezi ve kış tatili. Kalan gün sayısı istasyon tabelası gibi döner.',
    },
    labels: {
      tr: labels(
        'Bileti kopar ve davetiyeyi aç',
        'Yola çıkmak için bilete dokunun',
        'Yeriniz ayrıldı, geliyor musunuz?',
      ),
      en: labels(
        'Tear the ticket and open the invitation',
        'Tap the ticket to set off',
        'Your seat is saved, are you coming?',
      ),
    },
    front(layer, { name, appearance, lang }) {
      const mode = tripOf();
      layer.dataset.trip = mode;
      layer.style.setProperty('--letters', Math.max(12, name.length));
      layer.prepend(trip(mode, true));
      layer.querySelector('.scene-open').append(ticket(name, mode, lang));
      if (/^#[0-9a-f]{6}$/i.test(appearance.paper_color || ''))
        layer.style.setProperty('--ticket', appearance.paper_color);
    },
    // One film at a time keeps a phone smooth: the ticket lies on the invitation's own film, which simply goes on
    // when it is torn. The coach still stands on its photograph, so its drive waits for the tap.
    ready(layer) {
      const film = document.querySelector('#invitation .tour-stage video');
      if (!film) return;
      if (layer.dataset.trip === 'bus') film.waiting = true;
      else layer.querySelector('.trip').remove();
    },
    // The tap also starts the film where a phone does not let it start by itself.
    open(layer, invitation) {
      const film = invitation?.querySelector('.tour-stage video');
      if (!film) return;
      film.waiting = false;
      if (film.src) film.play().catch(() => {});
    },
    decorate(root, data) {
      const mode = tripOf();
      root.dataset.trip = mode;
      party(root, data, {
        tr: words(
          'Yolculuk',
          'Yola çıkmaya kalan',
          'Buluşma yeri ve saati',
          'Yoldan kareler',
          'Yol hatıralarını birlikte toplayalım.',
        ),
        en: words(
          'The trip',
          'Time to departure',
          'Where and when we meet',
          'Moments from the road',
          'Let’s gather our travel memories.',
        ),
      });
      stage(root, 'tour-stage', trip(mode));
      onTheWay(root, mode, data.language);
      digitRow(root, 'flap-row', (digit, index) => {
        const flap = make('flap', ...list(2, () => document.createElement('b')));
        for (const half of flap.children) half.textContent = digit;
        return styled(flap, `--i:${index}`);
      });
    },
    reply(root, reply, data) {
      writeReply(root, reply, data);
      const pin = make('party-pin', ...reply.children);
      reply.append(pin);
      pin.prepend(trip(root.dataset.trip, true));
    },
    program(root, schedule) {
      if (!schedule.querySelector('.scene-line b')) return;
      const ride = `<i></i><b><svg viewBox="0 0 40 40">${RIDES[root.dataset.trip]}</svg></b>`;
      schedule.append(scenes.part('trip-line', ride, 'span'));
    },
    drive(root) {
      root.querySelector('.flap-row')?.build?.();
    },
  });

  /* ---------- Disko: the mirror ball ---------- */

  const discoKind = appearance => closest(appearance, { renkli: '#7A1E8C', altin: '#C9973F' });
  const LIGHTS = {
    renkli: ['255,64,150', '92,140,255', '255,170,70', '170,90,255', '255,246,235'],
    altin: ['255,196,110', '255,228,176', '255,150,70', '255,246,230', '255,210,140'],
  };
  const mirrorBall = kind => {
    const ball = make('mirror-ball', document.createElement('i'));
    ball.dataset.kind = kind;
    return ball;
  };
  // The spots a turning mirror ball throws on the walls: rows of soft lights that wander and stretch.
  const spots = (canvas, kind) => {
    const dots = scatter('disco', 118, random => ({
        turn: random() * TAU,
        up: random() * 1.5 - 0.55,
        size: 0.7 + random() * 0.9,
        color: Math.floor(random() * 5),
      })),
      lamps = LIGHTS[kind].map(color => {
        const lamp = document.createElement('canvas');
        lamp.width = lamp.height = 64;
        const inside = lamp.getContext('2d'),
          glow = inside.createRadialGradient(32, 32, 3, 32, 32, 32);
        glow.addColorStop(0, `rgba(${color},.95)`);
        glow.addColorStop(0.42, `rgba(${color},.5)`);
        glow.addColorStop(1, `rgba(${color},0)`);
        inside.fillStyle = glow;
        inside.fillRect(0, 0, 64, 64);
        return lamp;
      });
    return (seconds, strength = 1) => {
      const { context, width, height } = fit(canvas, 1),
        side = Math.min(width, height) * 0.055;
      context.globalCompositeOperation = 'lighter';
      for (const dot of dots) {
        const turn = dot.turn + seconds * 0.26,
          near = Math.cos(turn);
        if (near < 0.08) continue;
        const across = Math.sin(turn) / (0.42 + near * 0.58),
          x = width / 2 + across * width * 0.62,
          y = height * 0.26 + (dot.up / (0.42 + near * 0.58)) * height * 0.5,
          wide = side * dot.size * (1 + Math.abs(across) * 1.3),
          high = side * dot.size;
        context.globalAlpha = 0.5 * strength * Math.min(1, near * 3);
        context.drawImage(lamps[dot.color], x - wide, y - high, wide * 2, high * 2);
      }
      context.globalAlpha = 1;
    };
  };
  join('disco_party', 'disco', {
    duration: 3000,
    markup:
      '<canvas class="disco-lights" aria-hidden="true"></canvas><p class="party-names"></p><button type="button" class="disco-front scene-open"></button>',
    editor: {
      fields: ['paper_color'],
      paper: 'Işıkların rengi',
      note: 'Misafir aynalı küreye dokunur, küre dönmeye başlar ve ışıkları bütün davetiyede gezinir. Kalan gün sayısı neon tüplerle yazılır. Renkli ve altın ışık vardır; müzik eklerseniz birlikte başlar. Koyu davetiye renkleriyle güzel durur.',
    },
    labels: {
      tr: labels(
        'Küreyi döndür ve davetiyeyi aç',
        'Partiyi başlatmak için küreye dokunun',
        'Pistte görüşelim mi?',
      ),
      en: labels(
        'Spin the ball and open the invitation',
        'Tap the ball to start the party',
        'See you on the dance floor?',
      ),
    },
    front(layer, { name, appearance }) {
      const kind = discoKind(appearance);
      layer.dataset.kind = kind;
      nameOn(layer, name);
      layer.querySelector('.scene-open').append(mirrorBall(kind));
    },
    open(layer, invitation, calm) {
      if (calm) return;
      const paint = spots(layer.querySelector('.disco-lights'), layer.dataset.kind);
      layer.halt = animate(layer, seconds => {
        paint(seconds * 1.6, between(seconds, 0.15, 0.9));
      });
    },
    decorate(root, data, appearance) {
      const kind = discoKind(appearance);
      root.dataset.kind = kind;
      party(root, data, {
        tr: words(
          'Parti',
          'Müziğin başlamasına kalan',
          'Nerede, ne zaman?',
          'Pistten kareler',
          'Gecenin en iyi anlarını birlikte toplayalım.',
        ),
        en: words(
          'The party',
          'Time until the music starts',
          'Where and when?',
          'Moments from the floor',
          'Let’s gather the best moments of the night.',
        ),
      });
      const holder = scenes.part('disco-sky'),
        canvas = document.createElement('canvas');
      canvas.className = 'disco-lights';
      holder.append(canvas);
      root.prepend(holder);
      stage(root, 'disco-stage', mirrorBall(kind));
      digitRow(root, 'neon-row', (digit, index) =>
        styled(pic(`neon/${kind}-${digit}`), `--i:${index}`),
      );
      const paint = spots(canvas, kind);
      // The lights only move while the invitation is on the screen.
      if (scenes.calm()) requestAnimationFrame(() => canvas.isConnected && paint(2, 0.7));
      else
        animate(holder, seconds => {
          if (root.clientHeight && !root.classList.contains('scene-waiting'))
            paint(seconds + root.scrollTop / 420, 0.8);
        });
    },
    reply(root, reply, data) {
      writeReply(root, reply, data);
      const pin = make('party-pin', ...reply.children);
      reply.append(pin);
      pin.prepend(mirrorBall(root.dataset.kind));
    },
    drive(root) {
      root.querySelector('.neon-row')?.build?.();
    },
  });

  /* ---------- Konser: the lights go up ---------- */

  const concertKind = appearance => closest(appearance, { mor: '#5B2A8C', amber: '#B3541E' });
  const gig = name => {
    const screen = make('gig-screen'),
      text = document.createElement('span');
    text.textContent = name;
    screen.append(text);
    return make(
      'gig',
      make('gig-back'),
      screen,
      pic('stage', 'gig-stage'),
      make('gig-beams', ...list(6, index => styled(document.createElement('i'), `--i:${index}`))),
    );
  };
  const crowd = () => make('crowd', pic('crowd'), pic('crowd'));
  join('concert_stage', 'concert', {
    duration: 3000,
    markup: '<button type="button" class="concert-front scene-open"></button>',
    editor: {
      fields: ['paper_color'],
      paper: 'Sahne ışığı',
      note: 'Misafir sahneye dokunur, ışıklar yanar ve seyirciler ellerini kaldırır. Etkinliğin adı sahnedeki dev ekranda yazar, kalan gün sayısı da aynı ekranda görünür. Mor ve amber ışık vardır; müzik eklerseniz birlikte başlar.',
    },
    labels: {
      tr: labels(
        'Sahne ışıklarını yak ve davetiyeyi aç',
        'Işıkları yakmak için dokunun',
        'Ön sırada yeriniz hazır',
      ),
      en: labels(
        'Turn on the stage lights and open the invitation',
        'Tap to turn on the lights',
        'Your place in the front row is ready',
      ),
    },
    front(layer, { name, appearance }) {
      layer.dataset.kind = concertKind(appearance);
      layer.querySelector('.scene-open').append(gig(name), crowd());
    },
    decorate(root, data, appearance) {
      root.dataset.kind = concertKind(appearance);
      party(root, data, {
        tr: words(
          'Konser',
          'Sahneye kalan',
          'Nerede, ne zaman?',
          'Konserden kareler',
          'Bu geceyi birlikte kaydedelim.',
        ),
        en: words(
          'The concert',
          'Time to showtime',
          'Where and when?',
          'Moments from the concert',
          'Let’s capture this night together.',
        ),
      });
      stage(root, 'concert-stage', gig(''), crowd());
      digitRow(root, 'led-row', digit => {
        const number = document.createElement('b');
        number.textContent = digit;
        return number;
      });
      root.querySelector('#story')?.append(scenes.part('mic'));
      root.querySelector('#story .mic')?.append(pic('mic'));
    },
    reply(root, reply, data) {
      writeReply(root, reply, data);
      const pin = make('party-pin', ...reply.children);
      reply.append(pin);
      pin.prepend(
        make('gig-beams', ...list(6, index => styled(document.createElement('i'), `--i:${index}`))),
      );
      pin.append(crowd());
    },
    drive(root) {
      root.querySelector('.led-row')?.build?.();
    },
  });

  /* ---------- Tebrik kartı: a pop-up card with the sender's photo and words ---------- */

  const cardKind = appearance =>
    closest(appearance, { cicek: '#E9B7A6', kalp: '#A3182C', kutlama: '#24467A' });
  // What stands up in the fold, from the back to the front: [picture, left %, width %, bottom %, depth, turn]
  const POPUPS = {
    cicek: () => [
      ['card/back-pembe', 50, 104, 0, 0, 0],
      ['card/mid-pembe', 50, 104, 0, 34, 0],
      ['card/front-pembe', 50, 104, 0, 70, 0],
    ],
    kalp: () => [
      ['card/back-kirmizi', 50, 92, -4, 0, 0],
      ['card/mid-kirmizi', 50, 92, -4, 26, 0],
      ['card/heart-kirmizi', 50, 40, 30, 56, 0],
      ['card/heart-pembe', 21, 23, 40, 40, -14],
      ['card/heart-altin', 80, 21, 42, 40, 12],
      ['card/front-kirmizi', 50, 88, -10, 84, 0],
    ],
    kutlama: () => [
      ['../birthday/round-inci', 21, 30, 32, 0, -6],
      ['../birthday/round-mavi', 79, 31, 28, 0, 6],
      ['../birthday/round-altin', 50, 33, 45, 18, 0],
      ['card/heart-altin', 30, 26, 16, 40, -10],
      ['../birthday/round-mavi', 70, 22, 14, 46, 5],
      ['../birthday/box-sampanya-closed', 50, 56, -9, 78, 0],
    ],
  };
  // Petals, hearts or paper in the air around the card.
  const cardAir = kind =>
    make(
      `card-air air-${kind}`,
      ...scatter(`air-${kind}`, 16, (random, index) =>
        styled(
          document.createElement('i'),
          `left:${(random() * 100).toFixed(1)}%;--s:${(0.6 + random() * 0.9).toFixed(2)};--t:${(9 + random() * 8).toFixed(1)}s;--d:${(-random() * 17).toFixed(1)}s;--y:${(random() * 100).toFixed(0)};--c:${index % 4}`,
        ),
      ),
    );
  // The picture on the cover, from the back to the front: [picture, left %, width %, bottom %, turn]
  const COVERS = {
    cicek: [
      ['card/back-pembe', 50, 100, 4, 0],
      ['card/cover-pembe', 50, 62, 0, 0],
    ],
    kalp: [
      ['card/back-kirmizi', 50, 100, 4, 0],
      ['card/heart-pembe', 24, 30, 20, -14],
      ['card/heart-altin', 77, 28, 22, 13],
      ['card/heart-kirmizi', 50, 48, 2, 0],
    ],
    kutlama: [
      ['../birthday/round-inci', 24, 32, 8, -8],
      ['../birthday/round-mavi', 77, 32, 6, 8],
      ['../birthday/round-altin', 50, 38, 14, 0],
    ],
  };
  const motif = kind =>
    make(
      `pop-motif motif-${kind}`,
      ...COVERS[kind].map(([name, x, wide, y, turn]) =>
        styled(pic(name), `left:${x}%;width:${wide}%;bottom:${y}%;--r:${turn}deg`),
      ),
    );
  const popUp = (kind, title, photo) => {
    const card = make('pop-card'),
      back = make('pop-back'),
      base = make('pop-base'),
      cover = make('pop-cover');
    card.dataset.card = kind;
    if (photo) {
      const frame = make('pop-photo');
      frame.style.backgroundImage = `url(${JSON.stringify(photo)})`;
      back.append(frame);
    }
    const inside = Object.assign(document.createElement('p'), { textContent: title });
    base.append(inside);
    cover.append(
      make('pop-cover-front', Object.assign(document.createElement('p'), { textContent: title })),
      make('pop-cover-inside'),
    );
    cover.firstChild.prepend(motif(kind));
    const things = make(
      'pop-things',
      ...POPUPS[kind]().map(([name, x, wide, y, depth, turn], index) =>
        styled(
          pic(name),
          `left:${x}%;width:${wide}%;bottom:${y}%;--z:${depth}px;--r:${turn}deg;--i:${index}`,
        ),
      ),
    );
    card.append(back, base, things, cover);
    return make('pop-table', card);
  };
  const ownPhoto = () => {
    const photo = document.getElementById('inviteCoverImage')?.src || '';
    return photo && !LumaConfig.isDefaultCover(photo) ? photo : '';
  };
  join('greeting_card', 'card', {
    duration: 3300,
    markup: '<button type="button" class="card-front scene-open"></button>',
    editor: {
      fields: ['paper_color'],
      paper: 'Kart çeşidi',
      note: 'Davetiye değil, tebrik kartı: misafir karta dokunur, kapak açılır ve içinden üç boyutlu bir buket, kalpler ya da balonlar yükselir. Kapak fotoğrafınız kartın içinde durur, mesajınız altında okunur. Açık renk çiçek, kırmızı kalp, mavi kutlama kartı verir. Geri sayım, mekân ve katılım bölümleri bu kartta gösterilmez.',
    },
    labels: {
      tr: labels('Kartı aç', 'Kartı açmak için dokunun', 'Sevgiyle'),
      en: labels('Open the card', 'Tap to open the card', 'With love'),
    },
    front(layer, { name, appearance }) {
      const kind = cardKind(appearance);
      layer.dataset.kind = kind;
      layer.style.setProperty('--letters', Math.max(12, name.length));
      layer
        .querySelector('.scene-open')
        .append(make('card-envelope', make('envelope-flap')), cardAir(kind), popUp(kind, name, ownPhoto()));
    },
    decorate(root, data, appearance) {
      const kind = cardKind(appearance);
      root.dataset.kind = kind;
      const name = party(root, data, {
        tr: words(
          'Sana bir notum var',
          '',
          '',
          'Birlikte biriktirdiklerimiz',
          'Sen de bir fotoğraf bırak.',
        ),
        en: words('A note for you', '', '', 'What we have shared', 'Leave a photo of your own.'),
      });
      root.querySelector('.party-photo')?.remove();
      stage(root, 'card-stage', cardAir(kind), popUp(kind, name, ownPhoto()));
      // The note is written on a sheet of its own, with the same flowers, hearts or balloons laid on it.
      const story = root.querySelector('#story');
      for (const place of ['top', 'bottom']) {
        const laid = scenes.part(`note-${place}`);
        laid.append(motif(kind));
        story?.append(laid);
      }
      const photo = ownPhoto();
      if (photo) {
        const print = scenes.part('photo-print', '<i></i>');
        print.querySelector('i').style.backgroundImage = `url(${JSON.stringify(photo)})`;
        root.querySelector('#story')?.append(print);
      }
      scenes.lightWords(root.querySelector('#inviteStoryText'));
    },
    // A card asks for no answer.
    reply(root, reply) {
      reply.remove();
    },
  });

  window.LumaParty = { TRIPS };
})();
