const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const load = file => {
  const context = { window: {} };
  vm.runInNewContext(read(file), context);
  return context.window;
};
const { LumaEditorSteps: steps } = load('js/editor-steps.js');
const i18n = require('../js/app-i18n.js');

test('the editor has five steps, in the order an invitation is made', () => {
  assert.deepEqual([...steps.STEPS].map(step => step.key), ['look', 'opening', 'words', 'place', 'photos']);
});

test('every panel of the editor form belongs to exactly one step', () => {
  // A panel without a step would show in all of them; one in two steps would hide in one.
  const sources = ['js/looks.js', 'js/invitation-colors.js', 'js/presentation.js', 'js/visual-editor.js', 'js/visual-layers.js'];
  const app = read('app.html');
  const form = app.slice(app.indexOf('<form id="inviteEditorForm"'), app.indexOf('</form>', app.indexOf('<form id="inviteEditorForm"')));
  const panels = form.split('<section class="editor-panel').slice(1).map(part => `editor-panel${part}`);
  const all = [...panels, ...sources.map(read).filter(source => /editor-panel (looks|invitation-colors|presentation)-panel/.test(source))];
  const selectors = steps.STEPS.flatMap(step => step.panels);
  const belongs = (source, selector) =>
    selector[0] === '#' ? source.includes(`id="${selector.slice(1)}"`) : new RegExp(`editor-panel [\\w -]*${selector.slice(1)}|${selector.slice(1)}"`).test(source.slice(0, 200)) || source.includes(`editor-panel ${selector.slice(1)}`);
  for (const panel of panels) {
    const matches = selectors.filter(selector => belongs(panel, selector));
    assert.equal(matches.length, 1, panel.slice(0, 160));
  }
  for (const selector of ['.looks-panel', '.invitation-colors-panel', '.presentation-panel'])
    assert.ok(all.some(source => belongs(source, selector)), selector);
});

test('words and place are ready once filled, look and opening once chosen', () => {
  const none = { appearance: false, colors: false };
  assert.deepEqual({ ...steps.ready(none, {}) }, { look: false, opening: false, words: false, place: false });
  assert.deepEqual(
    { ...steps.ready({ appearance: true, colors: true }, { name: 'Elif & Deniz', date: '2027-06-20T19:00', city: 'Bodrum' }) },
    { look: true, opening: true, words: true, place: true },
  );
  assert.equal(steps.ready(none, { date: '2027-06-20T19:00' }).place, false);
  assert.equal(steps.ready(none, { name: '   ' }).words, false);
});

test('a missing field in a hidden step opens that step, and its folded settings', () => {
  const opened = [];
  const go = steps.go;
  steps.go = key => opened.push(key);
  const more = { open: false };
  const panel = { hidden: true, dataset: { step: 'place' } };
  steps.reveal({ closest: selector => (selector === 'details' ? more : panel) });
  steps.reveal({ closest: selector => (selector === 'details' ? null : { ...panel, hidden: false }) });
  steps.go = go;
  assert.deepEqual(opened, ['place']);
  assert.equal(more.open, true);
});

test('"Devam" confirms the look and the opening, never the other steps', () => {
  const { LumaInvitationProgress: progress } = load('js/invitation-progress.js');
  const context = { window: {}, LumaPresentation: { confirmations: {} } };
  vm.runInNewContext(read('js/invitation-progress.js'), context);
  const live = context.window.LumaInvitationProgress;
  live.dirty = {};
  live.render = () => {};
  live.confirm('look');
  live.confirm('words');
  assert.deepEqual({ ...context.LumaPresentation.confirmations }, { colors: true });
  live.confirm('opening');
  assert.deepEqual({ ...live.dirty }, { colors: true, appearance: true });
  assert.ok(progress);
});

test('every step reads in English too', () => {
  for (const step of steps.STEPS)
    for (const text of [step.title, step.heading, step.help]) assert.ok(i18n.translate(text), text);
  for (const step of steps.STEPS.slice(1)) assert.ok(i18n.translate(`Devam: ${step.title}`), step.title);
  assert.equal(i18n.translate('13 renk'), '13 colors');
});

test('every look has a picture of its opening', () => {
  const { LumaLooks } = load('js/looks.js');
  for (const look of LumaLooks.LOOKS) {
    assert.ok(fs.existsSync(path.join(__dirname, '..', 'assets/images/looks', `${look.id}.webp`)), look.id);
    if (look.backdrop) for (const color of Object.values(look.backdrop)) assert.match(color, /^#[0-9A-F]{6}$/i);
  }
});
