const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');

test('there is no copied landing.html; the server serves index.html at /landing.html', () => {
  assert.equal(fs.existsSync(path.join(__dirname, '..', 'landing.html')), false);
});

test('landing has a features section with four translated cards', () => {
  const html = read('index.html');
  const i18n = read('js/landing-i18n.js');
  assert.match(html, /<section class="features wrap" id="features"/);
  assert.equal((html.match(/<div class="feature-grid">[\s\S]*?<\/div>/)[0].match(/<article>/g) || []).length, 4);
  for (let n = 1; n <= 4; n++) {
    assert.ok(i18n.includes(`.feature-grid article:nth-child(${n}) h3`), `card ${n} title translated`);
    assert.ok(i18n.includes(`.feature-grid article:nth-child(${n}) p`), `card ${n} text translated`);
  }
  assert.ok(i18n.includes("'Özellikler'"));
});

test('landing says Liora is free right now, in both languages', () => {
  const html = read('index.html');
  const i18n = read('js/landing-i18n.js');
  assert.match(html, /Is Liora free\?/);
  assert.match(html, /class="closing-note"/);
  assert.match(i18n, /şu anda tüm özellikler ücretsiz/);
  assert.match(i18n, /Şu anda ücretsiz/);
});

test('landing text is never smaller than 12px and the occasions label is translated', () => {
  const css = read('css/landing.css');
  assert.doesNotMatch(css, /font-size:(?:[0-9]|1[01])px/);
  assert.match(read('js/landing-i18n.js'), /\['\.occasions', 'Her tür kutlama için', 'aria-label'\]/);
});

test('hero text sits above the photo up to 1150px and motion respects reduced motion', () => {
  const css = read('css/landing.css');
  assert.match(css, /@media\(max-width:1150px\)\{\s*\.hero\{flex-direction:column/);
  assert.match(css, /@media\(prefers-reduced-motion:no-preference\)\{\s*\.hero-copy>\*\{animation:hero-rise/);
});

test('login copy no longer calls the couple an admin', () => {
  const main = require('./helpers/main-source.cjs')();
  assert.doesNotMatch(main, /'Yönetici girişi'/);
  assert.doesNotMatch(main, /yeni bir yönetici hesabı/);
  assert.match(main, /'Hesabına giriş yap'/);
});

test('login shows the invitation photo on wide screens only', () => {
  assert.match(read('app.html'), /<figure class="auth-visual" aria-hidden="true"><img src="\/assets\/images\/landing\/hero-stationery\.webp"/);
  const css = read('css/ui.css');
  assert.match(css, /\.auth-visual\{display:none\}/);
  assert.match(css, /@media\(min-width:1050px\)\{[\s\S]*\.auth-visual\{display:block/);
});

test('editor checklist lives in the form column with short step copy', () => {
  const progress = read('js/invitation-progress.js');
  assert.match(progress, /document\.getElementById\('inviteEditorForm'\)\.prepend\(section\)/);
  assert.doesNotMatch(progress, /bölümün sonundaki/);
  assert.match(read('css/invitation-progress.css'), /#inviteEditorForm>\.invitation-progress\{grid-column:1\/-1/);
});

test('panel helper grays use one readable muted tone, photo overlays excluded', () => {
  const css = read('css/ui.css');
  const block = css.slice(css.indexOf(':root{--muted-readable:#5f625b}'));
  assert.ok(block.length > 40, 'muted tone block exists');
  for (const selector of ['.editor-field>span', '.invitation-progress-note', '.editor-preview-title small', '.look-option small', '.date-preview small', '.visual-empty']) {
    assert.ok(block.includes(selector), selector);
  }
  assert.match(block, /\.editor-panel small:not\(\.cover-overlay small\)/);
  assert.match(read('app.html'), /\/css\/ui\.css\?v=\d+/);
});

test('every page links the Liora favicon and the icon files exist', () => {
  for (const file of ['index.html', 'app.html', 'slideshow.html', 'gizlilik.html', 'aydinlatma.html', 'kosullar.html', '404.html']) {
    const html = read(file);
    assert.match(html, /<link rel="icon" href="\/assets\/icons\/favicon\.svg" type="image\/svg\+xml">/, file);
    assert.match(html, /<link rel="apple-touch-icon" href="\/assets\/icons\/apple-touch-icon\.png">/, file);
  }
  for (const icon of ['favicon.svg', 'favicon.ico', 'apple-touch-icon.png']) {
    assert.ok(fs.existsSync(path.join(__dirname, '..', 'assets', 'icons', icon)), icon);
  }
  assert.match(read('assets/icons/favicon.svg'), /fill="#25463b"/);
});

test('404 page is branded, not indexed, and links home', () => {
  const html = read('404.html');
  assert.match(html, /<meta name="robots" content="noindex" \/>/);
  assert.match(html, /<a class="primary" href="\/">Ana sayfaya dön<\/a>/);
  assert.doesNotMatch(html, /<script/);
});

test('panel uses the landing wordmark, no round L badge', () => {
  assert.doesNotMatch(read('app.html'), /class="brand-mark"/);
  const css = read('css/ui.css');
  assert.match(css, /\.brand\{font-family:'Cormorant Garamond',Georgia,serif;font-weight:400;font-size:36px/);
  assert.match(css, /\.brand-mark\{display:none\}/);
});

test('draft editor logo has no inherited sidebar height or padding', () => {
  assert.match(read('css/ui.css'), /body\.guest-draft \.guest-draft-home\{[^}]*height:auto;padding:0;margin:0 0 22px\}/);
});
