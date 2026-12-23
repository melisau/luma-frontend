const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const LumaConfig = (() => {
  const window = { fetch() {} };
  vm.runInNewContext(read('js/config.js'), { window, location: { port: '', pathname: '/', search: '' }, document: {}, URLSearchParams });
  return window.LumaConfig;
})();
function load(files, context = {}) {
  const sandbox = { window: {}, document: { getElementById: () => null }, LumaConfig, ...context };
  vm.createContext(sandbox);
  for (const file of files) vm.runInContext(read(file), sandbox);
  return sandbox.window;
}
const { LumaScenes: scenes, LumaBirthday: birthday } = load(['js/scenes.js', 'js/scenes-birthday.js', 'js/scenes-party.js']);
const app = read('app.html');

test('every scrolling theme can be chosen in the editor and explains its settings', () => {
  for (const style of Object.keys(scenes.STYLES)) {
    assert.ok(app.includes(`<option value="${style}">`), style);
    const { fields, paper, note } = scenes.EDITOR[style];
    assert.ok(note, style);
    // The forest has one colour only, so it has nothing to choose.
    if (style !== 'forest_party') assert.ok(fields.includes('paper_color') && paper, style);
  }
  assert.equal(scenes.has('envelope'), false);
  assert.equal(scenes.has('toString'), false);
  assert.equal(scenes.has(undefined), false);
});

test('Turkish and English guests get the same set of texts', () => {
  const keys = labels =>
    Object.entries(labels).flatMap(([key, value]) =>
      typeof value !== 'object' ? key : Object.keys(value).map(part => `${key}.${part}`),
    );
  assert.deepEqual(keys(scenes.labels.tr), keys(scenes.labels.en));
  for (const scene of Object.values(scenes.STYLES)) {
    assert.ok(scenes.labels.tr[scene].open && scenes.FRONTS[scene].includes('scene-open'), scene);
    assert.ok(scenes.OPENING_MS[scene] > 0, scene);
  }
  assert.equal(scenes.text('en').rsvp, 'RSVP');
  assert.equal(scenes.text(undefined), scenes.labels.tr);
});

test('progress runs from 0 to 1 while a scene moves up the screen, and back', () => {
  const at = top => scenes.progress(top, 200, 800);
  assert.equal(at(800), 0);
  assert.equal(at(0), 1);
  let last = 0;
  for (let top = 800; top >= 0; top -= 50) {
    assert.ok(at(top) >= last, String(top));
    last = at(top);
  }
  // A scene taller than the screen still finishes before it leaves.
  assert.equal(scenes.progress(-700, 1400, 800), 1);
});

test('people who ask for less motion see every scene finished', () => {
  const calm = load(['js/scenes.js'], { matchMedia: () => ({ matches: true }) }).LumaScenes;
  const styles = [];
  const element = { style: { setProperty: (...pair) => styles.push(pair) } };
  calm.drive({ clientHeight: 800, dataset: { scene: 'arch' }, querySelectorAll: () => [element] });
  assert.deepEqual(styles, [['--p', 1], ['--q', 1]]);
});

test('an old event that has no scrolling theme loses nothing when content is applied', () => {
  const root = { dataset: { scene: 'arch' }, querySelectorAll: () => [] };
  const elements = { invitation: root, openingStyle: { value: 'classic' } };
  load(['js/scenes.js'], { document: { getElementById: id => elements[id] } }).LumaScenes.apply({});
  assert.equal('scene' in root.dataset, false);
});

test('opening settings follow the theme in the preview', () => {
  const elements = { mobilePreviewSection: { value: 'inviteHero' }, openingStyle: { value: 'arch_doors' } };
  const { LumaEditorPreview: preview } = load(['js/scenes.js', 'js/editor-preview.js'], {
    document: { getElementById: id => elements[id] },
  });
  const target = {
    id: 'paper_color',
    dataset: {},
    closest: selector => (selector === '.opening-style-panel' ? {} : null),
    matches: () => false,
  };
  assert.equal(preview.sectionFor(target), 'opening-scene');

  const option = value => ({ value, hidden: false });
  const select = {
    value: 'opening-scene',
    options: ['opening-envelope', 'opening-gatefold', 'opening-scene', 'inviteHero'].map(option),
  };
  elements.mobilePreviewSection = select;
  elements.openingStyle.value = 'envelope';
  preview.syncOpeningOptions();
  assert.equal(select.value, 'opening-envelope');
  assert.deepEqual(select.options.map(o => o.hidden), [false, false, true, false]);
  elements.openingStyle.value = 'classic';
  preview.syncOpeningOptions();
  assert.equal(select.value, 'inviteHero');
});

test('looks made for a scrolling theme set that theme', () => {
  const { LumaLooks: looks, LumaScenes } = load([
    'js/scenes.js',
    'js/scenes-birthday.js',
    'js/scenes-party.js',
    'js/looks.js',
  ]);
  const doors = looks.LOOKS.filter(look => look.opening);
  assert.ok(doors.length >= 9);
  for (const look of doors) {
    assert.ok(LumaScenes.has(look.opening), look.id);
    assert.equal(look.backdrop, undefined, look.id);
  }
});

test('the theme loads after the envelope and before the app', () => {
  const order = ['/js/envelope.js', '/js/scenes.js', '/js/app/01-shell.js'].map(file => app.indexOf(file));
  assert.ok(order[0] > 0 && order[0] < order[1] && order[1] < order[2]);
  assert.ok(app.includes('/css/scenes.css'));
});

test('the curtain never moves with the scroll: only the stage lights do', () => {
  assert.equal(scenes.curtainOpen, undefined);
  assert.equal(scenes.swing(0), 0);
  for (let at = 0; at < 8; at += 0.1) assert.ok(Math.abs(scenes.swing(at)) <= 1);
  assert.ok(scenes.swing(0.5) > 0.9 && scenes.swing(1.9) < -0.9);
});

test('one set of curtain pictures serves every colour', () => {
  for (let i = 0; i < scenes.cloth.COUNT; i++)
    assert.ok(
      fs.existsSync(
        path.join(__dirname, '..', 'assets/images/opening/curtain', `${String(i).padStart(2, '0')}.webp`),
      ),
      String(i),
    );
  assert.deepEqual([...scenes.cloth.tint('#000000')], [4, 4, 4]);
  assert.ok(scenes.cloth.tint('#FFFFFF').every(value => value === 255));
  assert.deepEqual([...scenes.cloth.tint('red')], [...scenes.cloth.tint('#741026')]);
});

test('the stamp breaks two names over two lines and keeps any other title whole', () => {
  const lines = [];
  const doc = {
    getElementById: () => null,
    createElement: () => {
      const line = { style: { setProperty: (name, value) => (line.letters = value) } };
      lines.push(line);
      return line;
    },
  };
  const { LumaScenes: live } = load(['js/scenes.js'], { document: doc });
  const texts = name => [...live.stampNames(name)].map(line => line.textContent);
  assert.deepEqual(texts('Elif & Deniz'), ['Elif', '& Deniz']);
  assert.deepEqual(texts('Ayşe ve Mehmet'), ['Ayşe', '& Mehmet']);
  assert.deepEqual(texts("Ela'nın Doğum Günü"), ["Ela'nın Doğum Günü"]);
  assert.equal(lines[0].letters, 7);
});

test('a card taller than the screen rests where its end can be read', () => {
  const card = (top, height) => {
    const styles = {};
    return {
      styles,
      offsetHeight: height,
      getBoundingClientRect: () => ({ top }),
      querySelectorAll: () => [],
      style: { setProperty: (name, value) => (styles[name] = value) },
    };
  };
  const cards = [card(56, 600), card(400, 1200), card(2000, 600), card(0, 0)];
  scenes.driveStamp({ querySelectorAll: () => cards, querySelector: () => null }, 800, 0);
  assert.equal(cards[0].styles['--rest'], '56.00000000000001px');
  assert.equal(cards[1].styles['--rest'], '-440px');
  assert.equal(cards[0].styles['--under'], '0.5000');
  assert.equal(cards[1].styles['--under'], '0.0000');
  assert.deepEqual(cards[3].styles, {}, 'hidden cards are skipped');
});

test('the sealed envelope keeps its own opening while its invitation goes on with it', () => {
  assert.equal(scenes.has('envelope'), false);
  assert.deepEqual([...scenes.suite(-1, 3)], [0, 0, 0], 'every card is still in the envelope');
  const [first, second, third] = scenes.suite(0, 3);
  assert.equal(first, 1, 'the first card is out when the scene has arrived');
  assert.ok(second < 0.01);
  assert.equal(third, 0);
  assert.deepEqual([...scenes.suite(0.35, 2)], [1, 0], 'a card rests before the next one comes');
  assert.deepEqual([...scenes.suite(2, 3)], [1, 1, 1]);
});

test('the ribbon is tied, never untied, on the way down', () => {
  const drawn = [];
  const art = {
    BOW: 26,
    name: (kind, i) => `${kind}-${String(i).padStart(2, '0')}`,
    paint: (target, [[name]]) => drawn.push(name),
  };
  const { LumaScenes: own } = load(['js/scenes.js'], { window: { LumaCeremony: { art } } });
  const root = { ribbon: '#718CA2', querySelector: () => ({}) };
  for (const done of [0, 0.5, 1]) own.tieBow(root, done);
  assert.deepEqual(drawn, ['bow-25', 'bow-13', 'bow-00']);
});

test('details that do not fit on a card, or have their own background, stay a plain list', () => {
  const { LumaScenes: own } = load(['js/scenes.js'], { matchMedia: () => ({ matches: false }) });
  const setup = ({ height = 300, paper = false, background = '' } = {}) => {
    const card = {
      classList: { contains: () => false, toggle() {} },
      querySelector: () => ({ textContent: 'Saat 19:00' }),
      scrollHeight: height,
      clientHeight: 400,
    };
    const details = {
      dataset: {},
      classList: { contains: name => paper && name === 'invitation-paper' },
      style: { backgroundImage: background, setProperty() {} },
      querySelector: () => null,
      querySelectorAll: () => [card],
    };
    own.fitSuite({ dataset: {}, clientWidth: 390 }, details, 844);
    return details.dataset.suite;
  };
  assert.equal(setup(), 'cards');
  assert.equal(setup({ height: 900 }), 'list');
  assert.equal(setup({ paper: true }), undefined);
  assert.equal(setup({ background: 'url(x)' }), undefined);
});

test('the badge pattern belongs to the name: the same every time, different for another event', () => {
  const summit = JSON.stringify(scenes.tiles('Yarının Şirketleri Zirvesi'));
  assert.equal(summit, JSON.stringify(scenes.tiles('Yarının Şirketleri Zirvesi')));
  assert.notEqual(summit, JSON.stringify(scenes.tiles('Ödül Gecesi')));
  for (const name of ['', 'A', 'Yıl Sonu Buluşması', 'Lansman 2027']) {
    const tiles = scenes.tiles(name);
    assert.equal(tiles.length, 16);
    tiles.forEach(([, colour, ground], index) => {
      assert.notEqual(colour, ground, 'a shape is always visible on its tile');
      if (index % 4) assert.notEqual(ground, tiles[index - 1][2]);
      if (index > 3) assert.notEqual(ground, tiles[index - 4][2]);
    });
  }
});

test('a long event name gets smaller letters on the badge', () => {
  assert.equal(scenes.titleSize('Ödül Gecesi'), 1);
  assert.ok(scenes.titleSize('Sürdürülebilirlik Zirvesi') < 0.75);
  assert.equal(scenes.titleSize('Çok '.repeat(60)), 0.5);
});

test('the sample photo of a couple never shows on a corporate invitation', () => {
  const states = [];
  const element = { classList: { toggle: (name, on) => states.push(on) }, style: {} };
  scenes.setMosaicPhoto(element, 'https://x/assets/images/wedding-hero.webp');
  scenes.setMosaicPhoto(element, 'https://x/covers/zirve.webp');
  scenes.setMosaicPhoto(element, '');
  scenes.setMosaicPhoto(element, 'https://x/assets/images/covers/corporate.webp');
  assert.deepEqual(states, [false, true, false, false]);
});

test('an invitation without a photo of its own shows one that suits the event', () => {
  assert.match(LumaConfig.coverFor('wedding'), /wedding-hero/);
  assert.match(LumaConfig.coverFor(undefined), /wedding-hero/);
  for (const type of ['corporate', 'birthday']) {
    const cover = LumaConfig.coverFor(type);
    assert.match(cover, new RegExp(`covers/${type}`));
    assert.ok(fs.existsSync(path.join(__dirname, '..', cover)), cover);
    assert.ok(LumaConfig.isDefaultCover(`https://x${cover}`));
    assert.doesNotMatch(LumaConfig.coverAlt(cover), /gelin/);
  }
  assert.equal(LumaConfig.isDefaultCover('blob:https://x/1'), false);
  assert.equal(LumaConfig.isDefaultCover('/assets/images/memory-presets/birthday.webp'), false);
  assert.equal(LumaConfig.coverAlt('https://x/covers/own.jpg'), '');
});

test('a corporate event is offered the badge first', () => {
  const { LumaLooks: looks } = load(['js/looks.js']);
  const first = looks.forType('corporate').slice(0, 3);
  assert.ok(first.every(look => look.opening === 'event_badge'));
  assert.ok(!looks.forType('wedding').some(look => look.opening === 'event_badge'));
});

test('a birthday is offered its own six themes first', () => {
  const { LumaLooks: looks } = load(['js/looks.js']);
  const first = looks.forType('birthday').slice(0, 11).map(look => look.opening);
  assert.deepEqual([...new Set(first)].sort(), [
    'birthday_cake', 'fireworks', 'forest_party', 'gold_balloons', 'princess_castle', 'race_track',
  ]);
  assert.ok(!looks.forType('wedding').some(look => look.opening === 'birthday_cake'));
});

test('the age is read from the name of the party, not from a date or an hour', () => {
  for (const [name, age] of [
    ['Ela 5 Yaşında', '5'], ['Selin’in 30. yaşı', '30'], ['Lina turns 6', '6'], ['7 yaş partisi', '7'],
    ['Defne’nin Doğum Günü', ''], ['Doğum günü 2027', ''], ['Parti 19:30', ''], ['Parti 12.06.2027', ''], ['', ''],
  ])
    assert.equal(birthday.ageIn(name), age, name);
});

test('any colour the owner picks leads to the closest picture there is', () => {
  const { closest } = birthday;
  const cars = { kirmizi: '#C8102A', mavi: '#0E5FC4', sari: '#F2A900' };
  assert.equal(closest({ paper_color: '#0033aa' }, cars), 'mavi');
  assert.equal(closest({ paper_color: '#ffcc22' }, cars), 'sari');
  assert.equal(closest({}, cars), 'kirmizi');
  assert.equal(closest({ paper_color: 'x' }, cars), 'kirmizi');
});

test('every picture a birthday theme can ask for exists', () => {
  const folder = path.join(__dirname, '..', 'assets/images/opening/birthday');
  const names = [
    ...['cilek', 'cikolata'].flatMap(kind => [
      ...['out', 'lit'].map(state => `cake-${kind}-${state}`),
      ...[0, 1, 2].map(index => `candle-${kind}-${index}`),
      ...['slice', 'sweet-cupcake'].map(part => `${part}-${kind}`),
      ...[1, 2].map(bite => `sweet-cupcake-${kind}-${bite}`),
      ...['clear', 'shade', 'top', 'lean'].map(part => `sweet-macaron-${kind}-${part}`),
    ]),
    'sweet-berry',
    'sweet-berry-1',
    'sweet-berry-2',
    ...[...'0123456789'].flatMap(digit => [`number-${digit}`, `foil-${digit}`]),
    ...['pembe', 'buz'].flatMap(kind => [
      ...Array.from({ length: 24 }, (_, index) => `castle/${kind}-${String(index).padStart(2, '0')}`),
      ...['sky', 'hills', 'castle', 'front', 'cloud', 'star', 'crown', 'coach', 'night'].map(part => `castle/${kind}-${part}`),
    ]),
    ...['kirmizi', 'mavi', 'sari'].map(kind => `car-${kind}`),
    ...['siyah', 'sampanya'].flatMap(kind => ['closed', 'base', 'front', 'lid'].map(part => `box-${kind}-${part}`)),
    ...['altin', 'siyah', 'inci'].map(kind => `round-${kind}`),
    'sea', 'asphalt', 'worn', 'leaf-a', 'leaf-b', 'meadow', 'poppy', 'daisy', 'fern', 'wing',
  ];
  for (const name of names) assert.ok(fs.existsSync(path.join(folder, `${name}.webp`)), name);
});

test('ready-made stickers belong to real looks, exist as pictures and stay few', () => {
  const { LumaLookStickers: stickers, LumaLooks: looks } = load(['js/looks.js', 'js/look-stickers.js']);
  const css = read('css/look-stickers.css');
  for (const [look, list] of Object.entries(stickers.SETS)) {
    assert.ok(looks.find(look), look);
    assert.ok(list.length <= 3, `${look} has too many`);
    for (const [image, place, move, side] of list) {
      assert.ok(fs.existsSync(path.join(__dirname, '..', 'assets/images/stickers/looks', `${image}.webp`)), image);
      assert.ok(stickers.PLACES[place] && css.includes(`.move-${move}{`), `${place} ${move}`);
      assert.ok(['left', 'right'].includes(side));
    }
  }
  assert.equal(stickers.has('sade-beyaz'), false);
  assert.equal(stickers.has('toString'), false);
});

test('an age chosen in the editor comes before the one in the name', () => {
  const window = load(['js/scenes.js', 'js/scenes-birthday.js', 'js/scenes-party.js']);
  const { ageOf, ageIn } = window.LumaBirthday;
  assert.equal(ageOf('Ela 5 Yaşında'), '5');
  for (const [age, shown] of [[9, '9'], ['18', '18'], [100, '100'], [null, '5'], ['', '5'], [0, '5'], [121, '5']]) {
    window.LumaPresentation = { current: { age } };
    assert.equal(ageOf('Ela 5 Yaşında'), shown, String(age));
  }
  assert.equal(ageIn('Dedem 100 yaşında'), '100');
});

test('every car can be driven in every colour', () => {
  for (const car of Object.keys(birthday.CARS))
    for (const color of ['#C8102A', '#0E5FC4', '#F2A900']) {
      const image = birthday.carImage(car, color);
      assert.ok(fs.existsSync(path.join(__dirname, '..', image)), image);
    }
});

test('the photo in the gate has a place of its own and never shows among the other pictures', () => {
  const layers = read('js/visual-layers.js'), gate = read('js/gate-portrait.js');
  assert.match(gate, /POSITION: 'scene-portrait'/);
  assert.match(layers, /if\(item\.position==='scene-portrait'\)return;/);
  assert.match(layers, /this\.portrait=layers\.filter/);
  assert.ok(app.includes('/js/gate-portrait.js') && app.includes('/css/gate-portrait.css'));
});

test('every picture the party, trip and card themes use is in the repository', () => {
  const images = path.join(__dirname, '../assets/images');
  const has = file => assert.ok(fs.existsSync(path.join(images, file)), file);
  const used = [...read('css/scenes-party.css').matchAll(/\/assets\/images\/([\w./-]+\.webp)/g)].map(match => match[1]);
  assert.ok(used.length > 2);
  used.forEach(has);
  const digits = [...'0123456789'];
  const names = [
    ...['dial', 'hour', 'minute', 'pine', 'moon', 'ground', 'satur'],
    ...['pumpkin', 'moon', 'blocks/pembe', 'blocks/mavi', 'blocks/krem', 'neon/renkli', 'neon/altin'].flatMap(kind =>
      digits.map(digit => `${kind}-${digit}`),
    ),
    ...['back', 'mid', 'front'].flatMap(part => [`card/${part}-pembe`, `card/${part}-kirmizi`]),
  ];
  names.forEach(name => has(`opening/party/${name}.webp`));
});

test('every trip has its film and first picture, upright and wide, and only plays where it is wanted', () => {
  const images = path.join(__dirname, '../assets/images/opening/party/trip');
  const source = read('js/scenes-party.js');
  const shots = [...source.match(/const SHOTS = \{([^}]+)\}/)[1].matchAll(/(\w+): '(\w+)'/g)];
  assert.equal(shots.map(shot => shot[1]).sort().join(), 'bus,history,seaside,ship,winter');
  for (const [, , name] of shots)
    for (const cut of [name, `${name}-genis`]) {
      assert.ok(fs.existsSync(path.join(images, `${cut}.webp`)), cut);
      // Sharp enough for a full screen, light enough for a phone on the move.
      const limit = cut === name ? 3e6 : 4.5e6;
      assert.ok(fs.statSync(path.join(images, `${cut}.mp4`)).size < limit, cut);
    }
  for (const cut of ['yol', 'yol-genis']) assert.ok(fs.existsSync(path.join(images, `${cut}.webp`)), cut);
  assert.match(source, /scenes\.calm\(\) \|\| line\?\.saveData/);
  // Only one of them runs while the ticket is waiting.
  assert.match(source, /querySelector\('\.trip'\)\.remove\(\)/);
});

test('the kinds of trip in the editor are the ones the theme can draw', () => {
  const { LumaParty } = load(['js/scenes.js', 'js/scenes-birthday.js', 'js/scenes-party.js']);
  const trips = Object.keys(LumaParty.TRIPS).sort();
  assert.equal(trips.join(), 'bus,history,seaside,ship,winter');
  // The select in the editor is built from this same list, and a trip is a boat trip until one is chosen.
  const presentation = read('js/presentation.js');
  assert.ok(presentation.includes('LumaParty?.TRIPS'));
  assert.match(presentation, /trip:'ship'/);
  assert.equal(scenes.EDITOR.travel.trips, true);
});
