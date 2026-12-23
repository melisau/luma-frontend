/* Birthday invitations: six themes that join js/scenes.js. As there, this file only works out how far things
   are (0 to 1) and paints what a style sheet cannot; css/scenes-birthday.css decides what moves. */
(() => {
  const scenes = window.LumaScenes,
    IMAGES = '/assets/images/opening/birthday/',
    clamp = (value, low = 0, high = 1) => Math.min(high, Math.max(low, value)),
    smooth = value => value * value * (3 - 2 * value),
    between = (value, from, to) => clamp((value - from) / (to - from)),
    TAU = Math.PI * 2;

  // A number in the name ("Ela 5 yaşında", "30. yaş") is used as the age: on the cake, the car, the balloons.
  const ageIn = name =>
    String(name || '').match(/(?:^|[^\d.:])(1[01]\d|120|\d{1,2})(?!\d|[.:]\d)/)?.[1] || '';
  // An age picked in the editor comes first.
  const ageOf = name => {
    const chosen = Number(window.LumaPresentation?.current?.age);
    return chosen >= 1 && chosen <= 120 ? String(Math.floor(chosen)) : ageIn(name);
  };
  const picture = (name, className = '') => {
    const image = new Image();
    image.src = `${IMAGES}${name}.webp`;
    image.alt = '';
    image.decoding = 'async';
    if (className) image.className = className;
    return image;
  };
  const make = (className, ...children) => {
    const element = document.createElement('div');
    element.className = className;
    element.append(...children);
    return element;
  };
  // A canvas as sharp as the screen, but never wastefully large.
  const fit = (canvas, sharpest = 1.5) => {
    const box = canvas.getBoundingClientRect(),
      scale = Math.min(sharpest, window.devicePixelRatio || 1),
      width = Math.round(box.width * scale),
      height = Math.round(box.height * scale);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    const context = canvas.getContext('2d');
    context.setTransform(scale, 0, 0, scale, 0, 0);
    context.clearRect(0, 0, box.width, box.height);
    return { context, width: box.width, height: box.height };
  };
  // Runs until it returns false, the element leaves the page or halt() is called.
  const animate = (element, step) => {
    let frame = 0,
      start = 0;
    const run = now => {
      start ||= now;
      if (element.isConnected && step((now - start) / 1000) !== false)
        frame = requestAnimationFrame(run);
    };
    frame = requestAnimationFrame(run);
    return () => cancelAnimationFrame(frame);
  };
  // The things in these pictures come in a few colours: the one closest to the chosen colour is used.
  const rgb = color => [1, 3, 5].map(at => parseInt(color.slice(at, at + 2), 16));
  const closest = (appearance, choices) => {
    const picked = appearance?.paper_color || '',
      names = Object.keys(choices);
    if (!/^#[0-9a-f]{6}$/i.test(picked)) return names[0];
    const far = name =>
      rgb(choices[name]).reduce((sum, part, at) => sum + (part - rgb(picked)[at]) ** 2, 0);
    return names.sort((a, b) => far(a) - far(b))[0];
  };

  /* ---------- What all six share ---------- */

  const COMMON = {
    tr: {
      about: 'Doğum günü',
      countdown: 'Kutlamaya kalan',
      details: 'Nerede, ne zaman?',
      memories: 'Partiden kareler',
      memoryTitle: 'Bu günü birlikte hatırlayalım.',
      made: 'Liora ile hazırlandı.',
    },
    en: {
      about: 'The birthday',
      countdown: 'Time to the party',
      details: 'Where and when?',
      memories: 'Moments from the party',
      memoryTitle: 'Let’s remember this day together.',
      made: 'Made with Liora.',
    },
  };
  const nameOf = (root, data) =>
    data.names || root.querySelector('#inviteNames')?.textContent || '';
  const party = (root, data, words) => {
    const lang = data.language === 'en' ? 'en' : 'tr',
      l = { ...COMMON[lang], ...words?.[lang] },
      name = nameOf(root, data),
      set = (selector, text) => {
        const element = root.querySelector(selector);
        if (element) element.textContent = text;
      };
    root.dataset.party = '';
    root.style.setProperty('--letters', Math.max(12, name.length));
    root.style.setProperty('--long', Math.max(5, ...name.split(/\s+/).map(word => word.length)));
    set('#story .invite-kicker', l.about);
    set('#inviteCountdown > p', l.countdown);
    set('#details h2', l.details);
    set('#memories .invite-kicker', l.memories);
    set('.invite-footer small', l.made);
    // The suggested memory title speaks of a couple; a title of the owner's own stays.
    const title = root.querySelector('#memories h2');
    if (title && /^Gözünden bizim hikâyemiz\.?$/.test(title.textContent.trim()))
      title.textContent = l.memoryTitle;
    // The owner's photo gets a place of its own; the app's sample photo of a couple never shows.
    const photo = document.getElementById('inviteCoverImage')?.src || '';
    if (photo && !LumaConfig.isDefaultCover(photo)) {
      const frame = scenes.part('party-photo', '<i></i>');
      frame.querySelector('i').style.backgroundImage = `url(${JSON.stringify(photo)})`;
      root.querySelector('#inviteHero')?.after(frame);
    }
    const memory = root.querySelector('#publicMemoryFallback');
    root
      .querySelector('#publicMemoryCollage')
      ?.classList.toggle('no-sample', LumaConfig.isDefaultCover(memory?.src));
    return name;
  };
  const stage = (root, className, ...children) => {
    const element = scenes.part(`party-stage ${className}`);
    element.append(...children);
    root.querySelector('#inviteHero')?.prepend(element);
    return element;
  };
  const daysLeft = root =>
    root.querySelector('#publicCountdown b')?.textContent.trim().slice(0, 4) || '00';
  // How far a tall section with a pinned scene inside has been scrolled.
  const pinned = (section, screen, origin) => {
    const box = section.getBoundingClientRect();
    return clamp((origin - box.top) / Math.max(1, box.height - screen));
  };
  const firstSection = root =>
    [
      ...root.querySelectorAll(
        ':scope > .party-photo, :scope > .invite-section, :scope > .invite-countdown',
      ),
    ].find(section => !section.classList.contains('hidden'));
  // Every theme gets the same two measures: --pass (a section on its way across the screen) and --pin
  // (how far a section that stands still has been scrolled).
  const PASSING = '#story, .party-photo, .scene-reply, .logistics-section, #memories, #details';
  const join = (style, scene, theme) => {
    const { drive, still, front } = theme;
    theme.front = function (layer, details) {
      layer.style.setProperty('--letters', Math.max(12, details.name.length));
      front?.call(this, layer, details);
    };
    theme.drive = function (root, screen, origin) {
      const boxes = [...root.querySelectorAll(PASSING)].map(section => [
          section,
          section.getBoundingClientRect(),
        ]),
        pins = [...root.querySelectorAll('#inviteCountdown, .scene-reply')].map(section => [
          section,
          pinned(section, screen, origin),
        ]);
      // The theme's own part reads positions too, so it goes before anything is written.
      drive?.call(this, root, screen, origin);
      for (const [section, box] of boxes) {
        const value = between(origin + screen - box.top, 0, screen + box.height).toFixed(4);
        // A theme that names the parts that use it (passing) spares the rest of the section.
        for (const part of theme.passing ? section.querySelectorAll(theme.passing) : [section])
          scenes.put(part, '--pass', value);
      }
      for (const [section, value] of pins) scenes.put(section, '--pin', value.toFixed(4));
    };
    theme.still = function (root, screen) {
      for (const section of root.querySelectorAll(PASSING))
        section.style.setProperty('--pass', '.5');
      for (const section of root.querySelectorAll('#inviteCountdown, .scene-reply'))
        section.style.setProperty('--pin', '1');
      still?.call(this, root, screen);
    };
    scenes.add(style, scene, theme);
  };
  // Pictures of digits stand in for the days; the figures themselves stay there for screen readers.
  const digitRow = (root, className, build) => {
    const countdown = root.querySelector('#inviteCountdown'),
      row = scenes.part(`day-picture ${className}`);
    row.build = () => {
      const days = daysLeft(root);
      if (row.days === days) return;
      row.days = days;
      row.style.setProperty('--count', days.length);
      row.replaceChildren(...[...days].map(build));
    };
    row.build();
    countdown?.querySelector('#publicCountdown')?.before(row);
    return row;
  };

  /* Paper, foil or petals thrown into the air: each piece falls and turns by itself. */
  const confetti = (canvas, { colors, count = 130, from = [0.5, 0.6], power = 1, seed = 'x' }) => {
    const random = scenes.seeded(seed),
      pieces = Array.from({ length: count }, () => {
        const angle = -Math.PI / 2 + (random() - 0.5) * 2.1,
          speed = (0.55 + random() * 0.95) * power;
        return {
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed * 1.25,
          size: 5 + random() * 8,
          turn: random() * TAU,
          spin: (random() - 0.5) * 9,
          flip: 4 + random() * 7,
          drift: random() * TAU,
          color: colors[Math.floor(random() * colors.length)],
          round: random() < 0.25,
          late: random() * 0.18,
        };
      });
    return seconds => {
      const { context, width, height } = fit(canvas),
        unit = Math.max(width, height) * 0.9;
      let alive = false;
      for (const piece of pieces) {
        const t = seconds - piece.late;
        if (t < 0) {
          alive = true;
          continue;
        }
        const slow = (1 - Math.exp(-2.1 * t)) / 2.1,
          x = width * from[0] + piece.vx * slow * unit + Math.sin(t * 2 + piece.drift) * 12,
          y = height * from[1] + piece.vy * slow * unit + (0.16 * t * t * unit) / (1 + t * 0.35);
        if (y > height + 20) continue;
        alive = true;
        const wide = Math.cos(t * piece.flip + piece.drift);
        context.save();
        context.translate(x, y);
        context.rotate(piece.turn + piece.spin * t);
        context.scale(1, wide);
        context.globalAlpha = 0.72 + 0.28 * Math.abs(wide);
        context.fillStyle = piece.color;
        context.beginPath();
        if (piece.round) context.arc(0, 0, piece.size * 0.42, 0, TAU);
        else context.rect(-piece.size / 2, -piece.size * 0.3, piece.size, piece.size * 0.6);
        context.fill();
        context.restore();
      }
      return alive;
    };
  };

  /* ---------- Pasta: the candles are blown out, the invitation is read down a cake ---------- */

  // Where the candles stand, in percent of the picture of the cake.
  const CANDLES = [
    [36.3, 30.8, 0],
    [42.2, 31.6, 1],
    [50, 31.9, 2],
    [57.8, 31.6, 1],
    [63.7, 30.8, 0],
  ];
  const flame = () => {
    const holder = document.createElement('i');
    holder.className = 'flame';
    holder.innerHTML = '<b></b><s></s>';
    return holder;
  };
  const cakeKind = appearance => closest(appearance, { cilek: '#F9E9E2', cikolata: '#5B3423' });
  const cake = (kind, name) => {
    const holder = make(
        'cake',
        picture(`cake-${kind}-out`),
        picture(`cake-${kind}-lit`, 'cake-lit'),
      ),
      age = ageOf(name);
    // An age is burnt as number candles, otherwise there are five thin ones.
    const stands = age
      ? [...age].map((digit, index) => [
          50 + (index - (age.length - 1) / 2) * (age.length > 2 ? 11 : 13.4),
          31.4,
          digit,
        ])
      : CANDLES;
    stands.forEach(([x, y, kindOf], index) => {
      const candle = make(
        age ? 'candle candle-number' : 'candle',
        picture(age ? `number-${kindOf}` : `candle-${kind}-${kindOf}`),
        flame(),
      );
      candle.style.cssText = `left:${x}%;bottom:${(100 - y).toFixed(1)}%;--i:${index}`;
      holder.append(candle);
    });
    return holder;
  };
  // A dessert that loses a bite at every touch; after the second one a fresh one takes its place.
  function bitten(name, label, colors) {
    const sweet = scenes.part('sweet', '', 'button'),
      looks = [picture(`sweet-${name}`), picture(`sweet-${name}-1`), picture(`sweet-${name}-2`)];
    sweet.type = 'button';
    sweet.setAttribute('aria-label', label);
    sweet.append(...looks);
    let bites = 0;
    sweet.addEventListener('click', event => {
      bites = (bites + 1) % looks.length;
      looks.forEach((look, index) => look.classList.toggle('is-eaten', index !== bites));
      navigator.vibrate?.(10);
      if (scenes.calm()) return;
      const fresh = bites === 0;
      sweet.animate(
        fresh
          ? [{ scale: 0.7, opacity: 0.2 }, { scale: 1.05, opacity: 1, offset: 0.7 }, { scale: 1 }]
          : [
              { scale: 1 },
              { scale: '1.04 .93', rotate: '-2deg', offset: 0.3 },
              { scale: '.985 1.02', rotate: '1deg', offset: 0.65 },
              { scale: 1 },
            ],
        { duration: fresh ? 420 : 340, easing: 'cubic-bezier(.3,.7,.3,1)', composite: 'replace' },
      );
      if (!fresh) crumbs(sweet, event, colors);
    });
    looks.slice(1).forEach(look => look.classList.add('is-eaten'));
    return sweet;
  }
  function crumbs(sweet, event, colors) {
    const box = sweet.getBoundingClientRect(),
      x = event.detail ? event.clientX - box.left : box.width * 0.6,
      y = event.detail ? event.clientY - box.top : box.height * 0.5;
    for (let index = 0; index < 11; index++) {
      const crumb = document.createElement('i'),
        size = 3 + Math.random() * 6,
        side = (Math.random() - 0.4) * box.width * 0.5;
      crumb.style.cssText = `left:${x}px;top:${y}px;width:${size}px;height:${size * (0.7 + Math.random() * 0.4)}px;background:${colors[index % colors.length]}`;
      sweet.append(crumb);
      crumb.animate(
        [
          { transform: 'translate(-50%,-50%)' },
          {
            transform: `translate(${side * 0.6}px,${-12 - Math.random() * 30}px) rotate(120deg)`,
            easing: 'cubic-bezier(.5,0,.9,.6)',
            offset: 0.32,
          },
          {
            transform: `translate(${side}px,${box.height * (0.35 + Math.random() * 0.2)}px) rotate(300deg)`,
            opacity: 1,
            offset: 0.85,
          },
          { transform: `translate(${side}px,${box.height * 0.5}px) rotate(320deg)`, opacity: 0 },
        ],
        { duration: 620 + Math.random() * 320, easing: 'cubic-bezier(.1,.6,.5,1)' },
      ).onfinish = () => crumb.remove();
    }
  }
  // Three macarons. The upper two can be taken and pulled away; let go, they roll back to their place.
  function macarons(kind, label) {
    const sweet = scenes.part('sweet sweet-macarons', '', 'button'),
      part = name => picture(`sweet-macaron-${kind}-${name}`),
      shade = part('shade'),
      pieces = [
        { node: part('top'), away: [-0.1, -0.13, -9], leans: [-0.07, -0.012], middle: '37% 34%' },
        { node: part('lean'), away: [0.13, 0.015, 8], leans: [0.022, 0.002], middle: '75% 60%' },
      ].map(piece => ({ ...piece, x: 0, y: 0, dx: 0, dy: 0, held: false }));
    sweet.type = 'button';
    sweet.setAttribute('aria-label', label);
    for (const { node, middle } of pieces) node.style.transformOrigin = middle;
    sweet.append(part('clear'), shade, ...pieces.map(piece => piece.node));
    let running = false,
      before = 0,
      grip = null,
      open = 0;
    const draw = () => {
      let apart = 0;
      for (const { node, x, y, away } of pieces) {
        apart = Math.max(apart, Math.hypot(x, y));
        node.style.transform =
          x || y
            ? `translate(${(x * 100).toFixed(2)}%,${(y * 100).toFixed(2)}%) rotate(${(x * Math.abs(away[2]) * 7).toFixed(2)}deg)`
            : '';
      }
      shade.style.opacity = clamp(1 - apart * 9).toFixed(3);
    };
    const roll = now => {
      const seconds = Math.min(0.033, (now - before) / 1000);
      before = now;
      let still = true;
      for (const piece of pieces) {
        if (piece.held) continue;
        const x = open * piece.leans[0],
          y = open * piece.leans[1];
        piece.dx += (-190 * (piece.x - x) - 15 * piece.dx) * seconds;
        piece.dy += (-190 * (piece.y - y) - 15 * piece.dy) * seconds;
        piece.x += piece.dx * seconds;
        piece.y += piece.dy * seconds;
        if (Math.hypot(piece.x - x, piece.y - y) > 0.0006 || Math.hypot(piece.dx, piece.dy) > 0.01)
          still = false;
        else {
          piece.x = x;
          piece.y = y;
          piece.dx = piece.dy = 0;
        }
      }
      draw();
      running = !still && sweet.isConnected;
      if (running) requestAnimationFrame(roll);
    };
    const go = () => {
      if (running) return;
      running = true;
      before = performance.now();
      requestAnimationFrame(roll);
    };
    // The further it is pulled, the harder it pulls back.
    const soft = value => 0.62 * Math.tanh(value / 0.62);
    sweet.addEventListener('pointerdown', event => {
      if (event.button || grip) return;
      sweet.pulled = false;
      const box = sweet.getBoundingClientRect(),
        x = (event.clientX - box.left) / box.width,
        y = (event.clientY - box.top) / box.height,
        piece = x > 0.62 || (x > 0.5 && y > 0.5) ? pieces[1] : pieces[0];
      grip = {
        id: event.pointerId,
        piece,
        x: event.clientX,
        y: event.clientY,
        size: box.width,
        moved: false,
      };
      sweet.setPointerCapture(event.pointerId);
    });
    sweet.addEventListener('pointermove', event => {
      if (grip?.id !== event.pointerId) return;
      const x = event.clientX - grip.x,
        y = event.clientY - grip.y;
      if (!grip.moved && Math.hypot(x, y) < 5) return;
      grip.moved = grip.piece.held = true;
      grip.piece.node.style.zIndex = 2;
      pieces.find(piece => piece !== grip.piece).node.style.zIndex = '';
      grip.piece.x = soft(x / grip.size);
      grip.piece.y = soft(y / grip.size);
      grip.piece.dx = grip.piece.dy = 0;
      draw();
    });
    const release = event => {
      if (grip?.id !== event.pointerId) return;
      grip.piece.held = false;
      sweet.pulled = grip.moved;
      grip = null;
      go();
    };
    sweet.addEventListener('pointerup', release);
    sweet.addEventListener('pointercancel', release);
    // Under the mouse they lean apart a little and stay so: they can be taken.
    const lean = amount => () => {
      if (scenes.calm()) return;
      open = amount;
      go();
    };
    sweet.addEventListener('pointerenter', event => event.pointerType === 'mouse' && lean(1)());
    sweet.addEventListener('pointerleave', lean(0));
    sweet.addEventListener('focus', () => sweet.matches(':focus-visible') && lean(1)());
    sweet.addEventListener('blur', lean(0));
    // A touch without pulling: both jump apart and come back.
    sweet.addEventListener('click', () => {
      if (sweet.pulled) return (sweet.pulled = false);
      navigator.vibrate?.(10);
      if (scenes.calm()) return;
      for (const piece of pieces) {
        piece.dx = piece.away[0] * 34;
        piece.dy = piece.away[1] * 34;
      }
      go();
    });
    return sweet;
  }

  join('birthday_cake', 'cake', {
    duration: 3300,
    markup:
      '<p class="party-names"></p><button type="button" class="cake-front scene-open"></button><canvas class="party-air" aria-hidden="true"></canvas>',
    editor: {
      fields: ['paper_color'],
      paper: 'Pasta rengi',
      age: true,
      note: 'Misafir dokunur, mumlar üflenir ve davetiye açılır. Etkinlik adında yaş varsa (örneğin “Ela 5 yaşında”) pastanın üzerinde rakam mumlar yanar. Pasta iki renktir: çilekli ve çikolatalı.',
    },
    labels: {
      tr: {
        welcome: '',
        open: 'Mumları üfle ve davetiyeyi aç',
        hint: 'Mumları üflemek için dokunun',
        reply: 'Size de bir dilim ayırdık',
        bite: 'Bir ısırık al',
        pull: 'Makaronları ayır',
      },
      en: {
        welcome: '',
        open: 'Blow out the candles and open the invitation',
        hint: 'Tap to blow out the candles',
        reply: 'We saved you a slice',
        bite: 'Take a bite',
        pull: 'Pull the macarons apart',
      },
    },
    front(layer, { name, appearance }) {
      layer.querySelector('.party-names').textContent = name;
      layer.dataset.kind = cakeKind(appearance);
      layer.querySelector('.scene-open').append(cake(layer.dataset.kind, name));
    },
    open(layer, invitation, calm) {
      if (calm) return;
      land(layer.querySelector('.cake'), invitation?.querySelector('.party-stage .cake'));
      const throwIt = confetti(layer.querySelector('.party-air'), {
        colors:
          layer.dataset.kind === 'cilek'
            ? ['#E2698A', '#F6D58A', '#A9D6CF', '#FFFFFF', '#C7A6E0']
            : ['#D9A441', '#F3E3CC', '#D98B6A', '#FFFFFF'],
        from: [0.5, 0.52],
      });
      layer.halt = animate(layer, seconds => (seconds < 1.15 ? true : throwIt(seconds - 1.15)));
    },
    decorate(root, data, appearance) {
      const kind = cakeKind(appearance),
        name = party(root, data);
      root.dataset.kind = kind;
      stage(root, 'cake-stage', cake(kind, name));
      digitRow(root, 'number-row', (digit, index) => {
        const candle = make('candle candle-number', picture(`number-${digit}`), flame());
        candle.style.setProperty('--i', index);
        return candle;
      });
      // A small dessert stands above each piece of information: two are bitten at a touch, the macarons come apart.
      const words = scenes.text(data.language).cake,
        sweets = [
          () =>
            bitten(
              `cupcake-${kind}`,
              words.bite,
              kind === 'cilek' ? ['#D9A860', '#F6C3CC'] : ['#6B3A1F', '#8A5130'],
            ),
          () => macarons(kind, words.pull),
          () => bitten('berry', words.bite, ['#C9182A', '#351609']),
        ];
      root.querySelectorAll('#details article').forEach((article, index) => {
        const sweet = sweets[index % sweets.length]();
        sweet.style.setProperty('--turn', index);
        // Once touched it has no more need to call.
        sweet.addEventListener('pointerdown', () => sweet.classList.add('is-known'));
        article.prepend(sweet);
      });
      const story = root.querySelector('#story'),
        random = scenes.seeded(name),
        sprinkles = scenes.part('sprinkles');
      for (let index = 0; index < 26; index++) {
        const piece = document.createElement('i');
        piece.style.cssText = `left:${(random() * 100).toFixed(1)}%;--from:${(-20 - random() * 60).toFixed(0)};--to:${(30 + random() * 75).toFixed(0)};--turn:${(random() * 720 - 360).toFixed(0)}deg;--c:${index % 5}`;
        sprinkles.append(piece);
      }
      story?.append(sprinkles);
    },
    reply(root, reply, data) {
      reply.querySelector('h2').textContent = scenes.text(data.language).cake.reply;
      const plate = scenes.part('cake-slice');
      plate.append(picture(`slice-${root.dataset.kind}`));
      reply.prepend(plate);
    },
    drive(root, screen, origin) {
      root.querySelector('.number-row')?.build?.();
      for (const sweet of root.querySelectorAll('.sweet:not(.is-near)')) {
        const box = sweet.getBoundingClientRect();
        if (box.top - origin < screen * 0.7 && box.bottom > origin) sweet.classList.add('is-near');
      }
    },
  });
  // Moves a picture of the opening onto the same picture of the invitation, so one takes over from the other.
  function land(from, to) {
    const start = from?.getBoundingClientRect(),
      end = to?.getBoundingClientRect();
    if (!start?.width || !end?.width) return;
    from.style.setProperty(
      '--land',
      `translate(${(end.left + end.width / 2 - start.left - start.width / 2).toFixed(1)}px,${(end.top + end.height / 2 - start.top - start.height / 2).toFixed(1)}px) scale(${(end.width / start.width).toFixed(4)})`,
    );
  }

  /* ---------- Havai fişek: the name is written in sparks over a bay at night ---------- */

  const SPARKS = {
    altin: ['#FFD27A', '#FFF1CF', '#FFB347'],
    renkli: ['#FF6FA3', '#7FD6FF', '#FFD27A', '#B79BFF', '#8CF0B9'],
  };
  const sparkKind = appearance => closest(appearance, { renkli: '#2B2F77', altin: '#C9973F' });
  // The directions of one shell's sparks, worked out once.
  const rays = shell =>
    (shell.rays ||= (() => {
      const random = scenes.seeded(shell.seed),
        ring = shell.kind === 'ring';
      return Array.from({ length: ring ? 46 : 92 }, () => {
        const turn = random() * TAU,
          up = random() * 2 - 1,
          flat = Math.sqrt(1 - up * up),
          speed = ring ? 1 : 0.86 + random() * 0.2;
        return [
          (ring ? Math.cos(turn) : Math.cos(turn) * flat) * speed,
          (ring ? Math.sin(turn) * 0.42 + Math.cos(turn) * 0.3 : up) * speed,
        ];
      });
    })());
  // One shell, worked out for any moment t (seconds after it bursts), so scrolling can run it both ways.
  const burst = (context, shell, t) => {
    const { x, y, size, color, kind } = shell;
    if (t < 0) {
      // On its way up: a bright head with a thin tail.
      const rise = clamp(1 + t / 0.9),
        height = y + (shell.ground - y) * (1 - rise) ** 1.7,
        length = 60 * (1 - rise * 0.6);
      if (rise <= 0) return;
      const tail = context.createLinearGradient(0, height, 0, height + length);
      tail.addColorStop(0, 'rgba(255,236,200,.95)');
      tail.addColorStop(1, 'rgba(255,190,110,0)');
      context.fillStyle = tail;
      context.fillRect(x + Math.sin(rise * 9) * 2 - 1, height, 2, length);
      return;
    }
    const willow = kind === 'willow',
      life = willow ? 2.6 : 1.9;
    if (t > life) return;
    // The flash.
    if (t < 0.32) {
      const glow = context.createRadialGradient(x, y, 0, x, y, size * 0.9);
      const light = 1 - t / 0.32;
      glow.addColorStop(0, `rgba(255,248,230,${0.8 * light})`);
      glow.addColorStop(0.12, `rgba(255,226,180,${0.34 * light})`);
      glow.addColorStop(0.4, `rgba(255,200,140,${0.08 * light})`);
      glow.addColorStop(1, 'rgba(255,190,120,0)');
      context.fillStyle = glow;
      context.fillRect(x - size, y - size, size * 2, size * 2);
    }
    const drag = willow ? 1.7 : 2.6,
      fall = (willow ? 0.34 : 0.17) * size,
      far = time => (1 - Math.exp(-drag * time)) * size,
      fade = (1 - t / life) ** 1.15,
      trail = willow ? 0.42 : 0.17,
      // The tail is three pieces, each brighter than the one behind it.
      times = [0, 1, 2, 3].map(piece => Math.max(0, t - (trail * (3 - piece)) / 3)),
      reach = times.map(far),
      drop = times.map(time => fall * time * time),
      list = rays(shell);
    context.lineCap = 'round';
    context.lineWidth = Math.max(0.8, size * 0.0105 * (0.5 + fade * 0.7));
    // Four groups of sparks twinkle in turn; drawn together, they cost a handful of strokes.
    for (let group = 0; group < 4; group++) {
      const flicker = t > life * 0.45 ? 0.35 + 0.65 * Math.sin(t * 34 + group * 1.7) ** 2 : 1;
      context.strokeStyle = group === 3 ? '#FFF6E2' : color;
      for (let piece = 0; piece < 3; piece++) {
        context.globalAlpha = fade * flicker * [0.16, 0.42, 1][piece];
        context.beginPath();
        for (let index = group; index < list.length; index += 4) {
          const [dx, dy] = list[index];
          context.moveTo(x + dx * reach[piece], y + dy * reach[piece] + drop[piece]);
          context.lineTo(x + dx * reach[piece + 1], y + dy * reach[piece + 1] + drop[piece + 1]);
        }
        context.stroke();
      }
      const dot = Math.max(1.2, size * 0.012);
      context.fillStyle = '#FFFDF5';
      for (let index = group; index < list.length; index += 4)
        context.fillRect(
          x + list[index][0] * reach[3] - dot / 2,
          y + list[index][1] * reach[3] + drop[3] - dot / 2,
          dot,
          dot,
        );
    }
    context.globalAlpha = 1;
  };
  // Points spread evenly over drawn letters: [x, y] in the pixels of the box they were drawn in.
  const lettersToPoints = (draw, width, height, wanted) => {
    const canvas = document.createElement('canvas');
    canvas.width = Math.ceil(width);
    canvas.height = Math.ceil(height);
    const context = canvas.getContext('2d', { willReadFrequently: true });
    draw(context);
    const { data } = context.getImageData(0, 0, canvas.width, canvas.height),
      points = [];
    for (let y = 1; y < canvas.height; y += 2)
      for (let x = 1; x < canvas.width; x += 2)
        if (data[(y * canvas.width + x) * 4 + 3] > 120) points.push([x, y]);
    const random = scenes.seeded(`${wanted}`);
    for (let index = points.length - 1; index > 0; index--) {
      const other = Math.floor(random() * (index + 1));
      [points[index], points[other]] = [points[other], points[index]];
    }
    return points.slice(0, wanted);
  };
  // A burning sparkler: short bright lines that fly off its tip and fork.
  const sparkler = (context, x, y, time, strength = 1, reach = 74) => {
    const glow = context.createRadialGradient(x, y, 0, x, y, reach * 1.5);
    glow.addColorStop(0, `rgba(255,226,160,${0.55 * strength})`);
    glow.addColorStop(0.35, `rgba(255,170,80,${0.16 * strength})`);
    glow.addColorStop(1, 'rgba(255,150,60,0)');
    context.fillStyle = glow;
    context.fillRect(x - reach * 1.5, y - reach * 1.5, reach * 3, reach * 3);
    const beat = Math.floor(time * 30),
      random = scenes.seeded(`s${beat}`);
    context.lineCap = 'round';
    for (let group = 0; group < 4; group++) {
      context.strokeStyle = group % 2 ? '#FFF3D0' : '#FFC46B';
      context.globalAlpha = [0.95, 0.8, 0.55, 0.4][group];
      context.lineWidth = [1.5, 1.1, 0.9, 0.7][group];
      context.beginPath();
      for (let index = 0; index < 12 * strength; index++) {
        const angle = random() * TAU,
          length = reach * (0.25 + random() ** 1.6) * (0.7 + 0.3 * strength),
          start = length * random() * 0.55,
          x2 = x + Math.cos(angle) * length,
          y2 = y + Math.sin(angle) * length + length * length * 0.0011;
        context.moveTo(x + Math.cos(angle) * start, y + Math.sin(angle) * start);
        context.lineTo(x2, y2);
        if (random() < 0.4)
          for (const side of [-0.5, 0.45, 0.05]) {
            context.moveTo(x2, y2);
            context.lineTo(
              x2 + Math.cos(angle + side) * length * 0.18,
              y2 + Math.sin(angle + side) * length * 0.18,
            );
          }
      }
      context.stroke();
    }
    context.globalAlpha = 1;
    context.fillStyle = '#FFFDF2';
    context.beginPath();
    context.arc(x, y, 3.2, 0, TAU);
    context.fill();
  };
  // Where the water begins, as a part of the screen, and the sky above it upside down.
  const WATER = 0.68;
  const mirrored = (canvas, height) => {
    const copy = (mirrored.canvas ||= document.createElement('canvas')),
      context = copy.getContext('2d');
    copy.width = canvas.width / 4;
    copy.height = (canvas.height - height) / 4;
    context.setTransform(1, 0, 0, -1, 0, copy.height);
    context.drawImage(canvas, 0, 0, canvas.width, height, 0, 0, copy.width, copy.height);
    return copy;
  };
  const sky = () => {
    const holder = scenes.part('night-sky');
    holder.append(make('night-stars'), picture('sea', 'night-sea'));
    return holder;
  };
  join('fireworks', 'fireworks', {
    duration: 4300,
    markup:
      '<div class="night-stars"></div><img class="night-sea" alt=""><p class="party-names"></p><canvas class="party-air" aria-hidden="true"></canvas><button type="button" class="spark-front scene-open"><i></i><canvas aria-hidden="true"></canvas></button>',
    editor: {
      fields: ['paper_color'],
      paper: 'Havai fişek rengi',
      note: 'Misafir maytaba dokunur, havai fişek yükselir ve isim gökyüzüne kıvılcımlarla yazılır. Sonrasında gökyüzü kaydırdıkça patlar. Koyu davetiye renkleriyle güzel durur.',
    },
    labels: {
      tr: {
        welcome: '',
        open: 'Havai fişeği ateşle ve davetiyeyi aç',
        hint: 'Ateşlemek için dokunun',
        reply: 'Bu geceyi birlikte kutlayalım mı?',
      },
      en: {
        welcome: '',
        open: 'Light the firework and open the invitation',
        hint: 'Tap to light it',
        reply: 'Shall we celebrate this night together?',
      },
    },
    front(layer, { name, appearance }) {
      layer.dataset.kind = sparkKind(appearance);
      layer.querySelector('.night-sea').src = `${IMAGES}sea.webp`;
      layer.querySelector('.party-names').textContent = name;
      // The editor's preview runs no scripts and shows a still picture of the burning sparkler.
      const canvas = layer.querySelector('.spark-front canvas'),
        inside = canvas.getContext('2d');
      canvas.width = canvas.height = 480;
      inside.globalCompositeOperation = 'lighter';
      sparkler(inside, 240, 240, 0.14, 1, 144);
      canvas.wanted = canvas.shown = 'still';
    },
    ready(layer, calm) {
      // A dozen pictures of sparks are drawn once and then shown in turn: that costs a phone next to nothing.
      const canvas = layer.querySelector('.spark-front canvas'),
        drawn = [];
      let last = -1;
      const paint = seconds => {
        const beat = Math.floor(seconds * 22);
        if (beat === last) return true;
        last = beat;
        const which = (beat * 5) % 12,
          { context, width } = fit(canvas, 2);
        if (!drawn[which]) {
          const copy = (drawn[which] = document.createElement('canvas'));
          copy.width = canvas.width;
          copy.height = canvas.height;
          const inside = copy.getContext('2d');
          inside.scale(canvas.width / width, canvas.width / width);
          inside.globalCompositeOperation = 'lighter';
          sparkler(inside, width / 2, width / 2, which / 30, 1, width * 0.3);
        }
        context.drawImage(drawn[which], 0, 0, width, width);
        return !calm;
      };
      layer.halt = animate(layer, paint);
      // Worked out ahead, so that the tap is answered at once.
      setTimeout(() => {
        const heading = document.querySelector('#invitation h1');
        if (layer.isConnected && !calm) this.letters(heading, heading?.getBoundingClientRect());
      }, 500);
    },
    // The name as points of light, exactly where the invitation will show it.
    letters(heading, target) {
      if (!target?.width) return [];
      const key = `${heading.textContent}/${target.left}/${target.top}/${target.width}`;
      if (this.found?.key === key) return this.found.points;
      const style = getComputedStyle(heading),
        range = document.createRange(),
        size = parseFloat(style.fontSize);
      this.found = {
        key,
        points: lettersToPoints(
          context => {
            context.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
            if ('letterSpacing' in context) context.letterSpacing = style.letterSpacing;
            context.textBaseline = 'middle';
            // Written word by word at the places the browser gave them.
            const text = heading.firstChild;
            for (const match of heading.textContent.matchAll(/\S+/g)) {
              range.setStart(text, match.index);
              range.setEnd(text, match.index + match[0].length);
              for (const rect of [range.getBoundingClientRect()])
                context.fillText(match[0], rect.left, rect.top + rect.height / 2 + size * 0.02);
            }
          },
          innerWidth,
          innerHeight,
          Math.min(1500, 420 + target.width * 2.2),
        ),
      };
      return this.found.points;
    },
    open(layer, invitation, calm) {
      layer.halt?.();
      layer.querySelector('.spark-front canvas').remove();
      if (calm) return;
      const canvas = layer.querySelector('.party-air'),
        box = layer.querySelector('.spark-front i').getBoundingClientRect(),
        heading = invitation?.querySelector('h1'),
        target = heading?.getBoundingClientRect(),
        colors = SPARKS[layer.dataset.kind],
        width = innerWidth,
        height = innerHeight,
        centre = [width / 2, target ? target.top + target.height / 2 : height * 0.3];
      const points = this.letters(heading, target);
      const random = scenes.seeded('name'),
        // Eight groups, so that they can twinkle and still be drawn in one go each.
        sparks = Array.from({ length: 8 }, (_, group) => {
          const list = points
            .filter((point, index) => index % 8 === group)
            .map(([x, y]) => ({
              x,
              y,
              angle: random() * TAU,
              far: 0.35 + random() * 0.8,
              late: random() * 0.35,
              size: 0.7 + random() * 0.9,
            }));
          list.color = group < 6 ? ['#FFF6E0', '#FFD98E', '#FFE9BD'][group % 3] : colors[group - 6];
          return list;
        }),
        side = Math.min(width, height),
        shells = [
          [0.2, 0.2, 0.2, 1.5],
          [0.82, 0.16, 0.24, 1.75],
          [0.3, 0.52, 0.2, 2.05],
          [0.78, 0.46, 0.22, 2.3],
        ].map(([x, y, size, when], index) => ({
          x: width * x,
          y: height * y,
          size: side * size * 1.5,
          when,
          ground: height * WATER,
          color: colors[(index + 1) % colors.length],
          seed: `o${index}`,
          kind: index % 2 ? 'peony' : 'willow',
        })),
        first = {
          x: centre[0],
          y: centre[1],
          size: side * 0.62,
          ground: box.top,
          color: colors[0],
          seed: 'first',
          kind: 'peony',
        };
      layer.halt = animate(layer, seconds => {
        const { context } = fit(canvas);
        context.globalCompositeOperation = 'lighter';
        if (seconds < 0.5)
          sparkler(
            context,
            box.left + box.width / 2,
            box.top,
            seconds,
            1 + seconds,
            80 + seconds * 60,
          );
        burst(context, first, seconds - 1.1);
        for (const shell of shells) burst(context, shell, seconds - shell.when);
        const t = seconds - 1.1;
        if (t > 0) {
          const fade = 1 - between(t, 2.35, 3.05);
          sparks.forEach((group, order) => {
            context.globalAlpha =
              fade * clamp(t * 5) * (0.55 + 0.45 * Math.sin(seconds * 17 + order * 2.1));
            context.fillStyle = group.color;
            for (const spark of group) {
              const go = between(t - spark.late, 0.05, 1.15),
                near = 1 - (1 - go) ** 3,
                reach = Math.sin(Math.min(1, go * 1.25) * Math.PI) * side * 0.26 * spark.far,
                dot = spark.size * (3 - near);
              context.fillRect(
                centre[0] + (spark.x - centre[0]) * near + Math.cos(spark.angle) * reach - dot / 2,
                centre[1] + (spark.y - centre[1]) * near + Math.sin(spark.angle) * reach - dot / 2,
                dot,
                dot,
              );
            }
          });
          context.globalAlpha = 1;
        }
        return seconds < 4.4;
      });
    },
    decorate(root, data, appearance) {
      party(root, data);
      root.dataset.kind = sparkKind(appearance);
      const holder = sky(),
        canvas = document.createElement('canvas');
      canvas.className = 'night-canvas';
      holder.append(canvas);
      root.prepend(holder);
      root
        .querySelector('#publicCountdown')
        ?.before(scenes.part('day-picture spark-days', '', 'canvas'));
      scenes.lightWords(root.querySelector('#inviteStoryText'));
    },
    reply(root, reply, data) {
      reply.querySelector('h2').textContent = scenes.text(data.language).fireworks.reply;
      const still = make('reply-pin', ...reply.children);
      reply.append(still);
    },
    // Each shell belongs to a place on the page: it climbs, bursts and fades while the guest passes it.
    shells(root, screen, width) {
      const length = root.scrollHeight - screen,
        side = Math.min(width, screen),
        colors = SPARKS[root.dataset.kind] || SPARKS.renkli,
        random = scenes.seeded(root.querySelector('h1')?.textContent || 'sky'),
        list = [];
      const add = (at, x, y, size, kind) =>
        list.push({
          at,
          x: width * x,
          y: screen * y,
          size: side * size,
          ground: screen * WATER,
          color: colors[list.length % colors.length],
          seed: `b${list.length}`,
          kind,
        });
      for (let at = screen * 0.55, side_ = 0; at < length - screen * 0.9; at += screen * 0.52)
        add(
          at,
          ++side_ % 2 ? 0.1 + random() * 0.2 : 0.7 + random() * 0.2,
          0.14 + random() * 0.3,
          0.26 + random() * 0.16,
          ['peony', 'willow', 'ring', 'peony'][Math.floor(random() * 4)],
        );
      // The finale over the reply.
      const reply = root.querySelector('.scene-reply');
      if (reply) {
        const top =
          reply.getBoundingClientRect().top -
          root.getBoundingClientRect().top +
          root.scrollTop -
          screen * 0.35;
        [
          [0, 0.5, 0.2, 0.7, 'peony'],
          [0.1, 0.2, 0.3, 0.44, 'willow'],
          [0.17, 0.82, 0.26, 0.5, 'peony'],
          [0.26, 0.34, 0.14, 0.4, 'ring'],
          [0.33, 0.68, 0.12, 0.56, 'willow'],
        ].forEach(([late, x, y, size, kind]) => add(top + late * screen, x, y, size, kind));
      }
      return list;
    },
    drive(root, screen, origin) {
      const canvas = root.querySelector('.night-canvas');
      if (!canvas) return;
      const width = root.clientWidth,
        key = `${root.scrollHeight}/${screen}/${width}/${root.dataset.kind}`;
      if (root.shellKey !== key) {
        root.shellKey = key;
        root.shells = this.shells(root, screen, width);
      }
      if (canvas.getContext && canvas.offsetWidth) {
        const { context } = fit(canvas);
        context.globalCompositeOperation = 'lighter';
        for (const shell of root.shells) {
          const t = ((root.scrollTop - shell.at) / screen) * 2.6;
          if (t > -0.9 && t < 2.6) burst(context, shell, t);
        }
        // Their light lies on the water.
        const water = screen * WATER;
        context.setTransform(1, 0, 0, 1, 0, 0);
        const sharp = canvas.height / screen;
        context.globalAlpha = 0.34 * Number(root.style.getPropertyValue('--shore') || 1);
        if (context.globalAlpha > 0.01)
          context.drawImage(
            mirrored(canvas, water * sharp),
            0,
            water * sharp,
            canvas.width,
            canvas.height - water * sharp,
          );
        context.globalAlpha = 1;
      }
      // The bay lies under the first and the last scene; in between only the sky is left to read on.
      const reply = root.querySelector('.scene-reply'),
        box = reply?.getBoundingClientRect(),
        near = box
          ? Math.min(
              1 - clamp((box.top - origin) / screen),
              clamp(((box.bottom - origin) / screen) * 1.6 - 0.6),
            )
          : 0;
      root.style.setProperty(
        '--shore',
        Math.max(1 - clamp((root.scrollTop / screen) * 1.6), near).toFixed(4),
      );
      this.days(root, screen, origin);
    },
    // The number of days is drawn by a moving sparkler.
    days(root, screen, origin, done) {
      const countdown = root.querySelector('#inviteCountdown'),
        canvas = countdown?.querySelector('.spark-days');
      if (!canvas?.getContext || !canvas.offsetWidth) return;
      const progress = done ?? clamp(pinned(countdown, screen, origin) * 1.35),
        text = daysLeft(root),
        key = `${text}/${canvas.offsetWidth}/${canvas.offsetHeight}`;
      if (canvas.key !== key) {
        canvas.key = key;
        canvas.points = lettersToPoints(
          context => {
            const size = Math.min(
              canvas.offsetHeight * 0.92,
              (canvas.offsetWidth * 0.92) / (text.length * 0.56),
            );
            context.font = `500 ${size}px 'Playfair Display',Georgia,serif`;
            context.textAlign = 'center';
            context.textBaseline = 'middle';
            context.fillText(text, canvas.offsetWidth / 2, canvas.offsetHeight / 2);
          },
          canvas.offsetWidth,
          canvas.offsetHeight,
          2400,
        ).sort((a, b) => a[0] - b[0]);
      } else if (canvas.drawn === progress) return;
      canvas.drawn = progress;
      root.dataset.drawn = '';
      const { context } = fit(canvas),
        count = Math.round(canvas.points.length * progress),
        random = scenes.seeded('days'),
        colors = SPARKS[root.dataset.kind] || SPARKS.renkli;
      context.globalCompositeOperation = 'lighter';
      for (let group = 0; group < 7; group++) {
        context.fillStyle = group < 6 ? ['#FFE9BD', '#FFC46B', '#FFF6E0'][group % 3] : colors[0];
        context.globalAlpha = 0.5 + (group % 4) * 0.16;
        for (let index = group; index < count; index += 7) {
          const [x, y] = canvas.points[index],
            dot = (1.2 + random() * 1.6) * (1 + 0.7 * clamp(1 - (count - index) / 260));
          context.fillRect(x - dot / 2, y - dot / 2, dot, dot);
        }
      }
      context.globalAlpha = 1;
      const head = canvas.points[count - 1];
      if (head && progress < 1) {
        const near = canvas.points.slice(Math.max(0, count - 30), count);
        sparkler(
          context,
          head[0],
          near.reduce((sum, point) => sum + point[1], 0) / near.length,
          progress * 9,
          1,
          46,
        );
      }
    },
    still(root, screen) {
      this.days(root, screen, 0, 1);
    },
  });

  /* ---------- Prenses şatosu: a pop-up card ---------- */

  const FRAMES = 24;
  const castleKind = appearance => closest(appearance, { pembe: '#D9708F', buz: '#6F88CE' });
  const castleFrames = {};
  const loadCastle = kind =>
    (castleFrames[kind] ||= Array.from({ length: FRAMES }, (_, index) => {
      const image = new Image();
      image.src = `${IMAGES}castle/${kind}-${String(index).padStart(2, '0')}.webp`;
      return image;
    }));
  // The closed card is drawn as lines, not taken from the film, so it is sharp on every screen. The
  // points are those of the film's first picture (600 x 1068); it lies over that until the card opens.
  const COVER_COLORS = {
    pembe: ['#E796A8', '#D0708A', '#A84FA8'],
    buz: ['#9DB4E2', '#7590CB', '#6A5BC4'],
  };
  const starPath = (x, y, size) =>
    `M${Array.from({ length: 10 }, (_, index) => {
      const turn = (index * Math.PI) / 5 - Math.PI / 2,
        far = index % 2 ? size * 0.44 : size;
      return `${(x + Math.cos(turn) * far).toFixed(1)} ${(y + Math.sin(turn) * far).toFixed(1)}`;
    }).join('L')}Z`;
  const castleCover = kind => {
    const [light, deep, gem] = COVER_COLORS[kind],
      ring = Array.from({ length: 24 }, (_, index) => {
        const turn = (index * Math.PI) / 12;
        return starPath(300 + Math.cos(turn) * 138, 503 + Math.sin(turn) * 138, index % 2 ? 4 : 7.5);
      }).join(''),
      corners = [[142, 292], [457, 292], [140, 776], [460, 776]]
        .map(([x, y]) => starPath(x, y, 17))
        .join(''),
      diamond = x => `M${x} 490l11 20-11 20-11-20Z`;
    const cover = make('castle-cover');
    cover.innerHTML = `<svg viewBox="0 0 600 1068" aria-hidden="true"><defs><linearGradient id="castlePaper" x1="0" y1="0" x2=".35" y2="1"><stop stop-color="${light}"/><stop offset="1" stop-color="${deep}"/></linearGradient><linearGradient id="castleFoil" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#FBE7B2"/><stop offset=".3" stop-color="#D3A24C"/><stop offset=".5" stop-color="#FFF3CF"/><stop offset=".72" stop-color="#C08D38"/><stop offset="1" stop-color="#F3D793"/></linearGradient><filter id="castleRaise" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="2" dy="4" stdDeviation="2.6" flood-color="#5b1f3c" flood-opacity=".42"/></filter></defs>
<path fill="${deep}" d="M518 234l7 4 5 598-6 2Z"/><path fill="url(#castlePaper)" d="M83 234H518L524 838H78Z"/><path fill="none" stroke="#fff" stroke-opacity=".45" d="M83.500 235H517.500"/>
<g fill="none" stroke="url(#castleFoil)"><path stroke-width="3.500" d="M104 254H497L501 818H99Z"/><path stroke-width="1.600" d="M114 264H487L490 807H110Z"/></g>
<g fill="url(#castleFoil)" filter="url(#castleRaise)"><path d="${ring}"/><path d="${corners}"/></g>
<g filter="url(#castleRaise)"><g fill="url(#castleFoil)" stroke="#fff3cf" stroke-width=".8" stroke-linejoin="round"><path d="M212 474L257 504 300 450 343 504 388 474 374 553H227Z"/><circle cx="300" cy="429" r="11.500"/><circle cx="212" cy="455" r="10"/><circle cx="388" cy="455" r="10"/></g><path fill="none" stroke="#9a6a22" stroke-opacity=".6" stroke-width="1.500" d="M229 541H372"/><path fill="#fff" d="${diamond(256)}${diamond(344)}"/><path fill="${gem}" d="${diamond(300)}"/><path fill="#fff" fill-opacity=".35" d="M300 490l11 20h-11ZM256 490l-11 20h11Z"/></g></svg>`;
    return cover;
  };
  join('princess_castle', 'castle', {
    duration: 3000,
    markup:
      '<p class="party-names"></p><button type="button" class="castle-front scene-open"><canvas></canvas></button>',
    editor: {
      fields: ['paper_color'],
      paper: 'Şato rengi',
      note: 'Misafir taçlı karta dokunur, kart açılır ve içinden kâğıttan bir şato yükselir. Kaydırdıkça şatonun kapısından içeri girilir, akşam olur ve pencereler yanar. Pembe ve buz mavisi olarak iki rengi vardır.',
    },
    labels: {
      tr: {
        welcome: '',
        open: 'Kartı aç ve davetiyeyi görüntüle',
        hint: 'Açmak için karta dokunun',
        reply: 'Sizi şatoda bekliyoruz',
      },
      en: {
        welcome: '',
        open: 'Open the card and view the invitation',
        hint: 'Tap the card to open',
        reply: 'We await you at the castle',
      },
    },
    paint(canvas, frames, progress) {
      const wanted = Math.round(clamp(progress) * (FRAMES - 1));
      let index = wanted;
      while (index >= 0 && !(frames[index].complete && frames[index].naturalWidth)) index--;
      if (index < 0) {
        frames[0].addEventListener('load', () => this.paint(canvas, frames, progress), {
          once: true,
        });
        canvas.wanted = 'wait';
        return;
      }
      canvas.wanted = `${wanted}`;
      if (canvas.shown === `${index}`) return;
      // The next pictures are unpacked beside the page, not while it moves. Only a few are kept: they are large.
      const ready = (canvas.ready ||= new Map());
      for (const [at, sheet] of ready) {
        if (Math.abs(at - index) < 6) continue;
        sheet.close?.();
        ready.delete(at);
      }
      if (window.createImageBitmap)
        for (let at = index + 1; at < Math.min(FRAMES, index + 5); at++) {
          if (ready.has(at) || !frames[at].complete || !frames[at].naturalWidth) continue;
          ready.set(at, {});
          fetch(frames[at].src)
            .then(answer => answer.blob())
            .then(createImageBitmap)
            .then(sheet => (ready.has(at) ? ready.set(at, sheet) : sheet.close()))
            .catch(() => ready.delete(at));
        }
      const image = frames[index],
        sheet = ready.get(index);
      if (canvas.width !== image.naturalWidth || canvas.height !== image.naturalHeight) {
        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;
      }
      const context = canvas.getContext('2d');
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.drawImage(sheet?.width ? sheet : image, 0, 0);
      canvas.shown = `${index}`;
    },
    front(layer, { name, appearance }) {
      layer.dataset.kind = castleKind(appearance);
      layer.querySelector('.party-names').textContent = name;
      this.paint(layer.querySelector('canvas'), loadCastle(layer.dataset.kind), 0);
      layer.querySelector('.castle-front').append(castleCover(layer.dataset.kind));
    },
    open(layer, invitation, calm) {
      const canvas = layer.querySelector('canvas'),
        frames = loadCastle(layer.dataset.kind);
      if (calm) {
        this.paint(canvas, frames, 1);
        return;
      }
      land(canvas, invitation?.querySelector('.castle-stage .castle-scene'));
      layer.halt = animate(layer, seconds => {
        const t = clamp((seconds - 0.1) / 2.05);
        this.paint(canvas, frames, smooth(t));
        return t < 1;
      });
    },
    decorate(root, data, appearance) {
      const kind = castleKind(appearance);
      party(root, data);
      root.dataset.kind = kind;
      const scene = make(
        'castle-scene',
        ...['sky', 'hills', 'castle', 'front'].map(layer => {
          const file = `castle/${kind}-${layer}`;
          // Wide screens see more land: the garden goes on here, sky and hills in the style sheet.
          return make(
            `castle-layer castle-${layer}`,
            ...Array.from({ length: layer === 'front' ? 5 : 1 }, () => picture(file)),
          );
        }),
      );
      stage(root, 'castle-stage', scene);
      const crown = scenes.part('day-picture drop-crown');
      crown.append(picture(`castle/${kind}-crown`));
      root.querySelector('#publicCountdown')?.before(crown);
      const clouds = scenes.part('paper-clouds');
      clouds.append(
        ...[0, 1, 2, 3].map(index => {
          const cloud = picture(`castle/${kind}-cloud`);
          cloud.style.setProperty('--i', index);
          return cloud;
        }),
      );
      firstSection(root)?.prepend(clouds);
      for (const article of root.querySelectorAll('#details article')) {
        const string = scenes.part('star-string');
        string.append(picture(`castle/${kind}-star`));
        article.prepend(string);
      }
      const coach = scenes.part('coach');
      coach.append(picture(`castle/${kind}-coach`));
      root.querySelector('.logistics-section')?.prepend(coach);
    },
    reply(root, reply, data) {
      reply.querySelector('h2').textContent = scenes.text(data.language).castle.reply;
      const night = scenes.part('castle-night');
      const keep = make('castle-keep', picture(`castle/${root.dataset.kind}-night`)),
        portrait = window.LumaVisualLayers?.portrait;
      if (portrait) {
        // The owner's photo stands in the light of the gate, behind the flowers.
        const photo = new Image();
        photo.src = window.LumaEventData?.coverFullUrl(portrait.src) || portrait.src;
        photo.alt = nameOf(root, data);
        photo.style.objectPosition = `${portrait.x}% ${portrait.y}%`;
        keep.append(make('gate-photo', photo));
      }
      night.append(keep);
      reply.prepend(night);
    },
    drive(root, screen, origin) {
      const coach = root.querySelector('.coach'),
        box = coach?.getBoundingClientRect();
      if (box) coach.style.setProperty('--go', between(origin + screen - box.top, 0, screen + 90));
    },
  });

  /* ---------- Yarış pisti: a car drives down the invitation ---------- */

  const carKind = appearance =>
    closest(appearance, { kirmizi: '#C8102A', mavi: '#0E5FC4', sari: '#F2A900' });
  // The kinds of car to choose from. The racing car has the plain file names.
  const CARS = {
    racer: 'Klasik yarış arabası',
    city: 'Normal araba',
    sport: 'Spor araba',
    jeep: 'Jip',
  };
  const carPicture = (type, kind) => (type === 'racer' ? `car-${kind}` : `car-${type}-${kind}`);
  const car = (kind, name) => {
    const number = document.createElement('b');
    number.textContent = ageOf(name) || String(name).trim().charAt(0).toLocaleUpperCase('tr');
    const chosen = window.LumaPresentation?.current?.car,
      type = Object.hasOwn(CARS, chosen || '') ? chosen : 'racer',
      element = make('car', picture(carPicture(type, kind)), number);
    element.dataset.car = type;
    return element;
  };
  join('race_track', 'race', {
    duration: 3500,
    markup:
      '<div class="race-road" aria-hidden="true"><i class="race-grid"></i><p class="party-names"></p></div><button type="button" class="race-front scene-open"></button><div class="race-lights" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div><canvas class="party-air" aria-hidden="true"></canvas>',
    editor: {
      fields: ['paper_color'],
      paper: 'Araba rengi',
      cars: true,
      age: true,
      note: 'Misafir dokunur, ışıklar söner ve araba kalkar; sonra davetiyeyi kaydırdıkça araba pist boyunca ilerler. Etkinlik adında yaş varsa arabanın numarası olur. Kırmızı, mavi ve sarı araba vardır.',
    },
    labels: {
      tr: {
        welcome: '',
        open: 'Yarışı başlat ve davetiyeyi aç',
        hint: 'Yarışı başlatmak için dokunun',
        reply: 'Bitiş çizgisinde buluşalım mı?',
      },
      en: {
        welcome: '',
        open: 'Start the race and open the invitation',
        hint: 'Tap to start the race',
        reply: 'Shall we meet at the finish line?',
      },
    },
    front(layer, { name, appearance }) {
      layer.dataset.kind = carKind(appearance);
      const names = layer.querySelector('.party-names');
      names.textContent = name;
      layer.querySelector('.scene-open').append(car(layer.dataset.kind, name));
    },
    // Tyre smoke while the car pulls away.
    open(layer, invitation, calm) {
      if (calm) return;
      const canvas = layer.querySelector('.party-air'),
        wheels = layer.querySelector('.car'),
        box = wheels.getBoundingClientRect(),
        random = scenes.seeded('smoke'),
        puffs = Array.from({ length: 70 }, (_, index) => ({
          side: index % 2 ? 0.14 : 0.86,
          when: 1.02 + random() * 0.55,
          dx: (random() - 0.5) * 90,
          dy: 30 + random() * 90,
          size: 14 + random() * 34,
          life: 0.8 + random() * 0.9,
        }));
      layer.halt = animate(layer, seconds => {
        const { context } = fit(canvas);
        for (const puff of puffs) {
          const t = (seconds - puff.when) / puff.life;
          if (t < 0 || t > 1) continue;
          const away = Math.max(0, puff.when - 1.15) ** 2 * innerHeight * 3.2,
            x = box.left + box.width * puff.side + puff.dx * t,
            y = box.top + box.height * 0.8 - away + puff.dy * t,
            size = puff.size * (0.5 + t * 1.5),
            cloud = context.createRadialGradient(x, y, 0, x, y, size);
          cloud.addColorStop(0, `rgba(236,232,226,${0.36 * (1 - t) ** 1.4})`);
          cloud.addColorStop(1, 'rgba(236,232,226,0)');
          context.fillStyle = cloud;
          context.fillRect(x - size, y - size, size * 2, size * 2);
        }
        return seconds < 3.3;
      });
    },
    decorate(root, data, appearance) {
      const kind = carKind(appearance),
        name = party(root, data);
      root.dataset.kind = kind;
      const road = scenes.part('road');
      road.innerHTML =
        '<svg><defs><pattern id="asphalt" width="256" height="256" patternUnits="userSpaceOnUse"><image width="256" height="256"/></pattern></defs><path class="road-kerb"/><path class="road-kerb road-kerb-red"/><path class="road-edge"/><path class="road-top"/><path class="road-line"/></svg>';
      road.querySelector('image').setAttribute('href', `${IMAGES}asphalt.webp`);
      road.append(make('start-line'), car(kind, name));
      root.prepend(road);
      delete root.roadKey;
      root
        .querySelector('#publicCountdown')
        ?.before(scenes.part('day-picture speedo', this.speedo()));
    },
    speedo() {
      const marks = Array.from({ length: 41 }, (_, index) => {
        const angle = ((-210 + index * 6) * Math.PI) / 180,
          long = index % 5 === 0,
          a = long ? 80 : 86;
        return `<path d="M${(100 + Math.cos(angle) * a).toFixed(1)} ${(100 + Math.sin(angle) * a).toFixed(1)}L${(100 + Math.cos(angle) * 93).toFixed(1)} ${(100 + Math.sin(angle) * 93).toFixed(1)}" stroke-width="${long ? 2.4 : 1}"${index > 32 ? ' class="hot"' : ''}/>`;
      }).join('');
      return `<svg viewBox="0 0 200 170">${marks}<g class="needle"><path d="M100 104L98.4 100 100 14 101.6 100z"/></g></svg>`;
    },
    reply(root, reply, data) {
      reply.querySelector('h2').textContent = scenes.text(data.language).race.reply;
      reply.prepend(scenes.part('finish'));
    },
    // The road runs down one edge of the page and changes sides between the sections.
    lay(root, screen) {
      const road = root.querySelector('.road'),
        width = root.clientWidth,
        height = root.scrollHeight,
        origin = root.getBoundingClientRect().top - root.scrollTop;
      const lane = width < 720 ? 43 : Math.min(150, width * 0.13),
        wide = width < 720 ? 66 : 96;
      const top = selector => {
        const box = root.querySelector(selector)?.getBoundingClientRect();
        return box?.height ? [box.top - origin, box.bottom - origin] : null;
      };
      // [y, x] the road passes through, with a straight piece along each section.
      const points = [],
        left = lane,
        right = width - lane,
        middle = width / 2,
        // Long, easy bends: the car changes sides slowly.
        gap = width < 720 ? Math.min(200, screen * 0.235) : Math.min(260, screen * 0.29);
      const run = (selector, x) => {
        const box = top(selector);
        if (box && box[1] - box[0] > gap * 1.2)
          points.push([box[0] + gap * 0.6, x], [box[1] - gap * 0.6, x]);
      };
      points.push([screen * 0.6, middle], [screen * 0.92, middle]);
      run('.party-photo', left);
      run('#story', left);
      run('#inviteCountdown', right);
      run('#details', left);
      run('.logistics-section', right);
      const finish = top('.finish');
      if (finish) points.push([finish[0] - gap, middle], [finish[1] + wide * 2.1, middle]);
      points.sort((a, b) => a[0] - b[0]);
      const end = points.at(-1)[0] - wide * 0.95;
      let path = `M${points[0][1]} ${points[0][0]}`;
      for (let index = 1; index < points.length; index++) {
        const [y0, x0] = points[index - 1],
          [y1, x1] = points[index],
          bend = (y1 - y0) * 0.5;
        path += `C${x0} ${y0 + bend} ${x1} ${y1 - bend} ${x1} ${y1}`;
      }
      const svg = road.querySelector('svg');
      svg.setAttribute('width', width);
      svg.setAttribute('height', height);
      road.style.height = `${height}px`;
      road.style.setProperty('--road', `${wide}px`);
      road.style.setProperty('--start', `${points[0][0]}px`);
      road.style.setProperty('--finish', `${points.at(-1)[0]}px`);
      svg.querySelectorAll(':scope > path').forEach(line => line.setAttribute('d', path));
      // A table of where the road is at every height, so scrolling only has to look things up.
      const line = svg.querySelector('.road-top'),
        total = line.getTotalLength(),
        steps = Math.min(500, Math.ceil(total / 24)),
        table = [];
      for (let index = 0; index <= steps; index++) {
        const point = line.getPointAtLength((total * index) / steps);
        table.push([point.y, point.x]);
      }
      // The road driven so far, summed over the height of the page: gives an average over any stretch at once.
      const step = total / steps,
        sums = [0];
      for (let index = 1; index <= steps; index++)
        sums.push(sums[index - 1] + (table[index][0] - table[index - 1][0]) * (index - 0.5) * step);
      root.road = { table, sums, step, from: points[0][0] + wide * 0.9, to: end };
      // Where the road runs, the words make room.
      root.style.setProperty('--lane', `${lane + wide / 2 + (width < 720 ? 18 : 40)}px`);
    },
    drive(root, screen, origin) {
      const road = root.querySelector('.road'),
        key = `${root.clientWidth}/${root.scrollHeight}/${screen}`;
      if (!road) return;
      if (root.roadKey !== key) {
        root.roadKey = key;
        this.lay(root, screen);
        root.roadKey = `${root.clientWidth}/${root.scrollHeight}/${screen}`;
        root.carAt = null;
        const start = origin - root.scrollTop;
        root.stops = [...root.querySelectorAll('.scene-line')].map(line => [
          line,
          line.getBoundingClientRect().top - start,
        ]);
      }
      const { from, to } = root.road,
        far = Math.max(1, root.scrollHeight - screen),
        moved = (root.moved = root.scrollTop),
        // The car starts under the name and is a little further up the screen as the page goes on.
        middle = moved + screen * (0.7 - 0.18 * between(moved, 0, far)),
        // Where the road crosses the page the car sets off a little early and arrives a little late,
        // so it goes with the scroll without racing sideways. It never leaves the screen.
        reach = screen * 0.24 * Math.min(1, moved / (screen * 0.4), (far - moved) / (screen * 0.5)),
        height = value => clamp(value, from, to);
      root.carGoal = this.lengthBetween(root.road, height(middle - reach), height(middle + reach));
      root.carFrom = this.lengthAt(root.road, height(moved + screen * 0.16));
      root.carTo = this.lengthAt(root.road, height(moved + screen * 0.86));
      if (root.carAt == null || scenes.calm()) this.place(root, root.carGoal);
      else {
        this.place(root, clamp(root.carAt, root.carFrom, root.carTo));
        this.follow(root);
      }
    },
    // The length of road that has been driven when the car is at this height of the page.
    lengthAt({ table, step }, y) {
      let low = 0,
        high = table.length - 1;
      while (high - low > 1) {
        const mid = (low + high) >> 1;
        if (table[mid][0] <= y) low = mid;
        else high = mid;
      }
      const t = clamp((y - table[low][0]) / Math.max(0.01, table[high][0] - table[low][0]));
      return (low + t) * step;
    },
    lengthBetween(road, top, bottom) {
      const sum = y => {
        const { table, sums, step } = road,
          at = this.lengthAt(road, y) / step,
          low = Math.min(table.length - 2, Math.floor(at));
        return sums[low] + (y - table[low][0]) * ((low + at) / 2) * step;
      };
      return bottom - top < 2
        ? this.lengthAt(road, (top + bottom) / 2)
        : (sum(bottom) - sum(top)) / (bottom - top);
    },
    // A turn of the mouse wheel jumps; the car glides to its place in a moment.
    follow(root) {
      if (root.carRolls) return;
      root.carRolls = true;
      let before = performance.now();
      const roll = now => {
        const seconds = Math.min(0.05, Math.max(0, now - before) / 1000),
          way = root.carGoal - root.carAt;
        before = now;
        if (!root.isConnected || root.dataset.scene !== 'race' || Math.abs(way) < 0.5) {
          root.carRolls = false;
          return;
        }
        const next = root.carAt + way * (1 - Math.exp(-seconds * 11));
        this.place(root, clamp(next, root.carFrom, root.carTo));
        requestAnimationFrame(roll);
      };
      requestAnimationFrame(roll);
    },
    place(root, length) {
      root.carAt = length;
      const { table, step } = root.road,
        road = root.querySelector('.road'),
        moved = root.moved,
        at = clamp(length / step, 0, table.length - 1),
        low = Math.min(table.length - 2, Math.floor(at)),
        [from, to] = [table[low], table[low + 1]],
        y = from[0] + (to[0] - from[0]) * (at - low),
        x = from[1] + (to[1] - from[1]) * (at - low),
        a = table[Math.max(0, low - 1)],
        b = table[Math.min(table.length - 1, low + 2)],
        turn = (Math.atan2(b[1] - a[1], b[0] - a[0]) * -180) / Math.PI;
      road.querySelector('.car').style.transform =
        `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%) rotate(${(180 + turn).toFixed(2)}deg)`;
      for (const [line, top] of root.stops) line.classList.toggle('is-passed', top < y);
    },
    still(root, screen) {
      this.drive(root, screen, root.getBoundingClientRect().top);
    },
  });

  /* ---------- Orman: leaves part, flowers open ---------- */

  const flower = (kind, style) => {
    const image = picture(kind, 'bloom');
    image.style.cssText = style;
    return image;
  };
  join('forest_party', 'forest', {
    covers: '#inviteHero, .meadow',
    duration: 2900,
    markup:
      '<i class="forest-light"></i><div class="leaves leaves-back"><i></i><i></i></div><div class="leaves"><i></i><i></i></div><button type="button" class="forest-front scene-open"><span class="forest-tag"><b class="party-names"></b></span></button><canvas class="party-air" aria-hidden="true"></canvas>',
    editor: {
      fields: [],
      paper: '',
      note: 'Misafir etikete dokunur, yapraklar iki yana açılır ve ışık içeri girer. Kaydırdıkça çiçekler açar, sayının etrafında çiçekten bir çelenk oluşur, akşam olunca ateş böcekleri uçar.',
    },
    labels: {
      tr: {
        welcome: '',
        open: 'Yaprakları arala ve davetiyeyi aç',
        hint: 'Yaprakları aralamak için dokunun',
        reply: 'Çimlerin üzerinde yeriniz hazır',
      },
      en: {
        welcome: '',
        open: 'Part the leaves and open the invitation',
        hint: 'Tap to part the leaves',
        reply: 'Your place on the grass is ready',
      },
    },
    front(layer, { name }) {
      layer.querySelector('.party-names').textContent = name;
    },
    open(layer, invitation, calm) {
      if (calm) return;
      const fall = confetti(layer.querySelector('.party-air'), {
        colors: ['#F7EFDF', '#E9573F', '#F2C14E', '#A9C46C', '#FFFFFF'],
        count: 60,
        from: [0.5, 0.42],
        power: 0.7,
        seed: 'petal',
      });
      layer.halt = animate(layer, seconds => (seconds < 0.5 ? true : fall(seconds - 0.5)));
    },
    decorate(root, data) {
      party(root, data);
      stage(root, 'forest-stage', make('leaves', make('leaf-side'), make('leaf-side')));
      const meadow = () => {
        const strip = scenes.part('meadow');
        strip.append(picture('meadow'), picture('meadow'), picture('meadow'));
        return strip;
      };
      root.querySelector('#inviteHero')?.append(meadow());
      // A wreath that opens flower by flower around the days.
      const wreath = scenes.part('day-picture wreath'),
        random = scenes.seeded('wreath'),
        COUNT = 22;
      for (let index = 0; index < COUNT; index++) {
        const angle = (index / COUNT) * TAU - Math.PI / 2;
        if (index % 2 === 0)
          wreath.append(
            flower(
              'fern',
              `left:${(50 + Math.cos(angle) * 43).toFixed(1)}%;top:${(50 + Math.sin(angle) * 43).toFixed(1)}%;--s:${(20 + random() * 6).toFixed(0)}%;--r:${((angle * 180) / Math.PI + 165 + random() * 40).toFixed(0)}deg;--i:${(index / COUNT).toFixed(3)}`,
            ),
          );
        wreath.append(
          flower(
            index % 3 === 1 ? 'poppy' : 'daisy',
            `left:${(50 + Math.cos(angle) * (41 + random() * 6)).toFixed(1)}%;top:${(50 + Math.sin(angle) * (41 + random() * 6)).toFixed(1)}%;--s:${(12 + random() * 7).toFixed(1)}%;--r:${(random() * 120).toFixed(0)}deg;--i:${(index / COUNT).toFixed(3)}`,
          ),
        );
      }
      root.querySelector('#publicCountdown')?.before(wreath);
      root.querySelectorAll('#details article').forEach((article, index) => {
        const corner = scenes.part('corner-flowers');
        corner.append(
          flower('fern', '--s:88%;--r:-38deg;left:46%;top:58%;--i:0'),
          flower('fern', '--s:76%;--r:34deg;left:66%;top:62%;--i:.1'),
          flower(index % 2 ? 'daisy' : 'poppy', '--s:52%;--r:0deg;left:50%;top:66%;--i:.3'),
          flower(index % 2 ? 'poppy' : 'daisy', '--s:34%;--r:40deg;left:80%;top:80%;--i:.45'),
        );
        article.append(corner);
      });
      const story = root.querySelector('#story');
      story?.append(
        scenes.part('butterfly', '<i></i><i></i>'),
        scenes.part('butterfly butterfly-small', '<i></i><i></i>'),
      );
    },
    reply(root, reply, data) {
      reply.querySelector('h2').textContent = scenes.text(data.language).forest.reply;
      const strip = scenes.part('meadow');
      strip.append(picture('meadow'), picture('meadow'), picture('meadow'));
      const flies = scenes.part('fireflies'),
        random = scenes.seeded('flies');
      for (let index = 0; index < 22; index++) {
        const fly = document.createElement('i');
        fly.style.cssText = `left:${(random() * 96 + 2).toFixed(1)}%;top:${(random() * 74 + 6).toFixed(1)}%;--d:${(random() * 5).toFixed(2)}s;--l:${(3 + random() * 4).toFixed(2)}s;--i:${random().toFixed(2)}`;
        flies.append(fly);
      }
      reply.append(flies, strip);
    },
  });

  /* ---------- Altın balon: a gift box in the dark ---------- */

  const boxKind = appearance => closest(appearance, { siyah: '#0B0A0C', sampanya: '#EADCC8' });
  const balloon = (kind, style, number) => {
    const holder = make(
      number ? 'balloon balloon-number' : 'balloon',
      picture(number ? `foil-${number}` : `round-${kind}`),
      document.createElement('i'),
    );
    holder.style.cssText = style;
    return holder;
  };
  const balloons = name => {
    const age = ageOf(name),
      kinds = ['altin', 'inci', 'siyah'],
      big = age.length > 2 ? 37 : 44,
      // How far below its place each balloon starts, so that all of them rise out of the box.
      from = (y, size) =>
        `--dy:calc(${((96 - y) * 0.86).toFixed(1)}svh - ${(size * 0.9).toFixed(1)}vmin);`;
    const list = [
      [14, 30, 25, 'inci'],
      [86, 24, 27, 'altin'],
      [27, 58, 20, 'siyah'],
      [74, 62, 22, 'inci'],
      [50, 12, 21, 'altin'],
      [8, 70, 17, 'altin'],
      [93, 64, 18, 'siyah'],
    ].map(([x, y, size, kind], index) =>
      balloon(
        kind,
        `--dx:${50 - x}vw;${from(y, size)}left:${x}%;top:${y}%;--s:${size};--i:${index};--k:${kinds.indexOf(kind)}`,
      ),
    );
    [...age].forEach((digit, index) =>
      list.push(
        balloon(
          '',
          `${from(42, big)}left:${50 + (index - (age.length - 1) / 2) * big * 0.77}%;top:42%;--s:${big};--i:${index + 2}`,
          digit,
        ),
      ),
    );
    return make('balloons', ...list);
  };
  join('gold_balloons', 'luxe', {
    duration: 3500,
    markup:
      '<p class="party-names"></p><button type="button" class="luxe-front scene-open"></button><canvas class="party-air" aria-hidden="true"></canvas>',
    editor: {
      fields: ['paper_color'],
      paper: 'Kutu rengi',
      age: true,
      note: 'Misafir hediye kutusuna dokunur, kapak kalkar ve altın balonlar yükselir. Etkinlik adında yaş varsa folyo balonlar o yaşı yazar. Kalan gün sayısı da altın folyo balonlarla gösterilir. Siyah ve şampanya kutu vardır.',
    },
    labels: {
      tr: {
        welcome: '',
        open: 'Hediye kutusunu ve davetiyeyi aç',
        hint: 'Kutuyu açmak için dokunun',
        reply: 'En güzel hediye gelmeniz',
      },
      en: {
        welcome: '',
        open: 'Open the gift box and the invitation',
        hint: 'Tap to open the box',
        reply: 'Your presence is the best present',
      },
    },
    front(layer, { name, appearance }) {
      const kind = boxKind(appearance);
      layer.dataset.kind = kind;
      layer.querySelector('.party-names').textContent = name;
      layer
        .querySelector('.scene-open')
        .append(
          make(
            'gift',
            picture(`box-${kind}-base`),
            document.createElement('s'),
            balloons(name),
            picture(`box-${kind}-front`),
            picture(`box-${kind}-lid`, 'gift-lid'),
          ),
        );
    },
    open(layer, invitation, calm) {
      if (calm) return;
      const throwIt = confetti(layer.querySelector('.party-air'), {
        colors: ['#F3C76A', '#FFE9B8', '#C98F2E', '#FFF7E6'],
        count: 170,
        from: [0.5, 0.62],
        power: 1.05,
        seed: 'gold',
      });
      layer.halt = animate(layer, seconds => (seconds < 0.55 ? true : throwIt(seconds - 0.55)));
    },
    decorate(root, data, appearance) {
      const name = party(root, data);
      root.dataset.kind = boxKind(appearance);
      stage(root, 'luxe-stage', balloons(name));
      digitRow(root, 'foil-row', (digit, index) => {
        const holder = make('foil', picture(`foil-${digit}`), document.createElement('i'));
        holder.style.setProperty('--i', index);
        return holder;
      });
    },
    reply(root, reply, data) {
      reply.querySelector('h2').textContent = scenes.text(data.language).luxe.reply;
      const gift = scenes.part('luxe-gift');
      gift.append(picture(`box-${root.dataset.kind}-closed`));
      reply.prepend(gift);
    },
    drive(root) {
      root.querySelector('.foil-row')?.build?.();
    },
  });

  window.LumaBirthday = {
    ageIn,
    ageOf,
    closest,
    CARS,
    carImage: (type, color) => `${IMAGES}${carPicture(type, carKind({ paper_color: color }))}.webp`,
    // What js/scenes-party.js builds its own themes with.
    kit: {
      make,
      fit,
      animate,
      join,
      party,
      stage,
      digitRow,
      confetti,
      burst,
      between,
      pinned,
    },
  };
})();
