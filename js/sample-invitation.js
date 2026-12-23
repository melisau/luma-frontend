// The sample invitations that the home page links to: the name in /app.html?ornek=… and the look it opens in.
const SAMPLE_LOOKS = {
  1: 'orman',
  zarf: 'orman',
  kapi: 'kapi-fildisi',
  perde: 'perde-bordo',
  pul: 'pul-deniz',
  kurumsal: 'kart-kobalt',
  odul: 'kart-grafit',
  konferans: 'kart-petrol',
  gala: 'perde-gece',
  pasta: 'pasta-cilek',
  fisek: 'fisek-renkli',
  sato: 'sato-pembe',
  yaris: 'yaris-kirmizi',
  orman: 'orman-gelincik',
  balon: 'altin-siyah',
  yilbasi: 'yilbasi-cam',
  halloween: 'halloween-mor',
  uzay: 'uzay-kirmizi',
  bebek: 'bebek-pembe',
  gemi: 'tur-gemi',
  otobus: 'tur-otobus',
  sahil: 'tur-sahil',
  tarih: 'tur-tarih',
  kis: 'tur-kis',
  disko: 'disko-renkli',
  konser: 'konser-mor',
  tebrik: 'tebrik-cicek',
  kalp: 'tebrik-kalp',
  kutlama: 'tebrik-kutlama',
  resmi: 'tebrik-resmi',
};
function sampleLook() {
  const name = new URLSearchParams(location.search).get('ornek') || '';
  return Object.hasOwn(SAMPLE_LOOKS, name) ? SAMPLE_LOOKS[name] : null;
}
function isSampleRequest() {
  return sampleLook() !== null;
}
// The editor stays out of sight behind a sample.
if (isSampleRequest()) document.documentElement.classList.add('sample-loading');
