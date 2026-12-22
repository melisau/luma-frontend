const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
function load(files, context = {}) {
  const sandbox = { window: {}, document: { getElementById: () => null }, ...context };
  vm.createContext(sandbox);
  for (const file of files) vm.runInContext(read(file), sandbox);
  return sandbox.window;
}
const { LumaScenes: scenes } = load(['js/scenes.js']);
const app = read('app.html');

test('every scrolling theme can be chosen in the editor and explains its settings', () => {
  for (const style of Object.keys(scenes.STYLES)) {
    assert.ok(app.includes(`<option value="${style}">`), style);
    assert.ok(scenes.EDITOR[style].fields.includes('paper_color'), style);
    assert.ok(scenes.EDITOR[style].paper && scenes.EDITOR[style].note, style);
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
  const { LumaLooks: looks, LumaScenes } = load(['js/scenes.js', 'js/looks.js']);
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
  assert.deepEqual(states, [false, true, false]);
});

test('a corporate event is offered the badge first', () => {
  const { LumaLooks: looks } = load(['js/looks.js']);
  const first = looks.ordered('corporate').slice(0, 3);
  assert.ok(first.every(look => look.opening === 'event_badge'));
  assert.ok(!looks.ordered('wedding').some(look => look.opening === 'event_badge' && look.recommended));
});
