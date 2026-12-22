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
  assert.deepEqual(Object.keys(scenes.labels.tr), Object.keys(scenes.labels.en));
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
  calm.drive({ clientHeight: 800, querySelectorAll: () => [element] });
  assert.deepEqual(styles, [['--p', 1], ['--q', 1]]);
});

test('an old event that has no scrolling theme loses nothing when content is applied', () => {
  const root = { dataset: { scene: 'arch' }, querySelectorAll: () => [] };
  const elements = { invitation: root, openingStyle: { value: 'envelope' } };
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

test('door looks set the theme and only its own settings', () => {
  const { LumaLooks: looks, LumaScenes } = load(['js/scenes.js', 'js/looks.js']);
  const doors = looks.LOOKS.filter(look => look.opening);
  assert.equal(doors.length, 3);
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
