const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');

test('there is no copied landing.html; the server serves index.html at /landing.html', () => {
  assert.equal(fs.existsSync(path.join(__dirname, '..', 'landing.html')), false);
});

test('every text on the landing page has a Turkish version', () => {
  const html = read('index.html');
  const i18n = read('js/landing-i18n.js');
  for (const id of ['hero-title', 'themes-title', 'guests-title', 'photos-title', 'faq-title', 'closing-title']) {
    assert.ok(html.includes(`id="${id}"`), id);
    assert.ok(i18n.includes(`'#${id}'`), `${id} translated`);
  }
  const themes = [...html.matchAll(/<article class="theme" data-theme="(\w+)">/g)].map(match => match[1]);
  assert.ok(themes.length >= 2);
  for (const theme of themes) for (const part of [' h3', '>p', ' .theme-front']) assert.ok(i18n.includes(`[data-theme="${theme}"]${part}`), theme + part);
  assert.equal((html.match(/<li><b>/g) || []).length, (i18n.match(/\.guest-sample li:nth-child/g) || []).length);
});

test('landing images exist and carry their size, so the page does not jump', () => {
  const html = read('index.html');
  for (const [tag, src] of html.matchAll(/<img [^>]*src="([^"]+)"[^>]*>/g)) {
    assert.ok(fs.existsSync(path.join(__dirname, '..', src)), src);
    assert.match(tag, /width="\d+" height="\d+"/, src);
  }
});

test('landing says Liora is free right now, in both languages', () => {
  const html = read('index.html');
  const i18n = read('js/landing-i18n.js');
  assert.match(html, /Is Liora free\?/);
  assert.match(html, /class="closing-note"/);
  assert.match(i18n, /şu anda tüm özellikler ücretsiz/);
  assert.match(i18n, /Şu anda ücretsiz/);
});

test('landing text is never smaller than 12px', () => {
  assert.doesNotMatch(read('css/landing.css'), /font-size:(?:[0-9]|1[01])px/);
});

test('the hero doors open once per visit and never for reduced motion', () => {
  const css = read('css/landing.css');
  const html = read('index.html');
  assert.match(css, /\.doors-seen \.hero-doors\{display:none\}/);
  assert.match(css, /@media\(prefers-reduced-motion:reduce\)\{[^@]*\.hero-doors\{display:none\}/);
  assert.match(css, /\.hero-doors\{[^}]*pointer-events:none/);
  // Not deferred: it has to run before the first paint.
  assert.match(html, /<script src="js\/landing-doors\.js\?v=\d+"><\/script>/);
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

test('panel helper grays use one readable muted tone, photo overlays excluded', () => {
  const css = read('css/ui.css');
  const block = css.slice(css.indexOf(':root{--muted-readable:#5f625b}'));
  assert.ok(block.length > 40, 'muted tone block exists');
  for (const selector of ['.editor-field>span', '.invitation-progress-note', '.look-option small', '.date-preview small', '.visual-empty']) {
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
