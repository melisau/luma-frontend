// Ready-made looks: one click sets the envelope, the invitation colours and the font together.
// The owner can still change any single setting afterwards; nothing is saved until "Kaydet".
window.LumaLooks = {
  EVENT_TYPES: {
    wedding: 'Düğün', engagement: 'Nişan', nikah: 'Nikâh', henna: 'Kına gecesi', circumcision: 'Sünnet düğünü',
    birthday: 'Doğum günü', baby_shower: 'Baby shower', new_year: 'Yılbaşı partisi', halloween: 'Halloween', party: 'Parti',
    concert: 'Konser', travel: 'Gezi ve tur', greeting: 'Tebrik kartı', corporate: 'Kurumsal etkinlik', other: 'Diğer'
  },
  FONTS: { classic: 'Klasik · Zarif serif', modern: 'Modern · Belirgin başlıklar', script: 'El yazısı · İsimler kaligrafik', clean: 'Sade · Yalın yazı' },
  LOOKS: [
    { id: 'kapi-fildisi', name: 'Kemerli Kapı · Fildişi', note: 'Kabartma kâğıt kapılar, fildişi ve zeytin', types: ['wedding', 'engagement', 'nikah'], font: 'script', opening: 'arch_doors',
      envelope: { envelope_color: '#25463B', paper_color: '#FFFDF7', ribbon_color: '#718CA2', seal_motif: 'monogram', seal_color: '#C9AA78' },
      palette: { background: '#F8F5EC', text: '#3B3A33', heading: '#5A5B33', hero_text: '#FFFFFF', details_background: '#F1ECDF', memory_background: '#F8F5EC', memory_text: '#3B3A33', badge_background: '#8A5A4A', badge_text: '#FFFFFF', button_background: '#5A5B33', button_text: '#FFFFFF', countdown_background: '#EFE8D8', countdown_text: '#5A5B33' } },
    { id: 'kapi-adacayi', name: 'Kemerli Kapı · Adaçayı', note: 'Adaçayı yeşili kapılar, kır ve bahçe davetleri için', types: ['wedding', 'nikah', 'baby_shower', 'other'], font: 'script', opening: 'arch_doors',
      envelope: { envelope_color: '#25463B', paper_color: '#DCE5D2', ribbon_color: '#718CA2', seal_motif: 'monogram', seal_color: '#E0C998' },
      palette: { background: '#F6F7F0', text: '#2F3A31', heading: '#34543F', hero_text: '#FFFFFF', details_background: '#E8EDDF', memory_background: '#F6F7F0', memory_text: '#2F3A31', badge_background: '#8A6A3F', badge_text: '#FFFFFF', button_background: '#34543F', button_text: '#FFFFFF', countdown_background: '#34543F', countdown_text: '#F6F7F0' } },
    { id: 'kapi-pudra', name: 'Kemerli Kapı · Pudra', note: 'Pudra pembesi kapılar, gül kurusu yazılar', types: ['wedding', 'engagement', 'henna', 'baby_shower'], font: 'script', opening: 'arch_doors',
      envelope: { envelope_color: '#25463B', paper_color: '#F6DDD6', ribbon_color: '#718CA2', seal_motif: 'monogram', seal_color: '#F0D2B4' },
      palette: { background: '#FDF7F4', text: '#4C3A39', heading: '#8A4B50', hero_text: '#FFFFFF', details_background: '#F8E8E3', memory_background: '#FDF7F4', memory_text: '#4C3A39', badge_background: '#8A4B50', badge_text: '#FFFFFF', button_background: '#8A4B50', button_text: '#FFFFFF', countdown_background: '#F3DAD4', countdown_text: '#7A3F45' } },
    { id: 'perde-bordo', name: 'Saten Perde · Bordo', note: 'Bordo saten perde ve altın yazılar; kına gecesi ve akşam davetleri', types: ['henna', 'wedding', 'engagement'], font: 'classic', opening: 'satin_curtain',
      envelope: { envelope_color: '#25463B', paper_color: '#7A0C1B', ribbon_color: '#718CA2' },
      palette: { background: '#1C060A', text: '#F8EDD8', heading: '#F0D49A', hero_text: '#FFFFFF', details_background: '#1C060A', memory_background: '#1C060A', memory_text: '#F8EDD8', badge_background: '#8A2A3C', badge_text: '#FFFFFF', button_background: '#F0D49A', button_text: '#2A120F', countdown_background: '#1C060A', countdown_text: '#F8EDD8' } },
    { id: 'kart-kobalt', name: 'Yaka Kartı · Kobalt', note: 'Askılı yaka kartı ve etkinliğe özel desen; lansman, zirve, toplantı', types: ['corporate'], font: 'clean', opening: 'event_badge',
      envelope: { envelope_color: '#25463B', paper_color: '#1F3FE0', ribbon_color: '#718CA2' },
      palette: { background: '#F5F6F3', text: '#171B26', heading: '#0F1424', hero_text: '#FFFFFF', details_background: '#E2E6EC', memory_background: '#F5F6F3', memory_text: '#171B26', badge_background: '#FF5B35', badge_text: '#0F1424', button_background: '#1F3FE0', button_text: '#FFFFFF', countdown_background: '#1F3FE0', countdown_text: '#FFFFFF' } },
    { id: 'kart-grafit', name: 'Yaka Kartı · Grafit', note: 'Koyu grafit ve şampanya; gala, ödül gecesi', types: ['corporate'], font: 'clean', opening: 'event_badge',
      envelope: { envelope_color: '#25463B', paper_color: '#3A3E44', ribbon_color: '#718CA2' },
      palette: { background: '#141618', text: '#E8E8E3', heading: '#F5F4EF', hero_text: '#FFFFFF', details_background: '#1F2326', memory_background: '#141618', memory_text: '#E8E8E3', badge_background: '#5E666E', badge_text: '#FFFFFF', button_background: '#D3B684', button_text: '#141618', countdown_background: '#0D0F10', countdown_text: '#F5F4EF' } },
    { id: 'kart-petrol', name: 'Yaka Kartı · Petrol', note: 'Petrol yeşili ve hardal; konferans, yıl sonu buluşması', types: ['corporate'], font: 'clean', opening: 'event_badge',
      envelope: { envelope_color: '#25463B', paper_color: '#0F5560', ribbon_color: '#718CA2' },
      palette: { background: '#F4F5EF', text: '#16282C', heading: '#0B3138', hero_text: '#FFFFFF', details_background: '#DEE6E2', memory_background: '#F4F5EF', memory_text: '#16282C', badge_background: '#EDB447', badge_text: '#0B3138', button_background: '#0F5560', button_text: '#FFFFFF', countdown_background: '#0B3138', countdown_text: '#F4F5EF' } },
    { id: 'pasta-cilek', name: 'Pasta · Çilek', note: 'Çilekli pasta, üflenen mumlar; her yaşa', types: ['birthday'], font: 'modern', opening: 'birthday_cake',
      envelope: { envelope_color: '#25463B', paper_color: '#F9E9E2', ribbon_color: '#718CA2' },
      palette: { background: '#FFF6F1', text: '#4A2A33', heading: '#A93259', hero_text: '#FFFFFF', details_background: '#FBE1E3', memory_background: '#FFF6F1', memory_text: '#4A2A33', badge_background: '#B8386A', badge_text: '#FFFFFF', button_background: '#B8386A', button_text: '#FFFFFF', countdown_background: '#2C101B', countdown_text: '#FFE6CC' } },
    { id: 'pasta-cikolata', name: 'Pasta · Çikolata', note: 'Çikolatalı pasta ve altın toplar', types: ['birthday'], font: 'modern', opening: 'birthday_cake',
      envelope: { envelope_color: '#25463B', paper_color: '#5B3423', ribbon_color: '#718CA2' },
      palette: { background: '#FBF3E8', text: '#3D251A', heading: '#5B3423', hero_text: '#FFFFFF', details_background: '#F0DEC6', memory_background: '#FBF3E8', memory_text: '#3D251A', badge_background: '#5B3423', badge_text: '#FFFFFF', button_background: '#5B3423', button_text: '#FFFFFF', countdown_background: '#1E0F08', countdown_text: '#F6DFBF' } },
    { id: 'fisek-renkli', name: 'Havai Fişek · Renkli', note: 'Deniz kenarında gece, renkli patlamalar', types: ['birthday'], font: 'classic', opening: 'fireworks',
      envelope: { envelope_color: '#25463B', paper_color: '#2B2F77', ribbon_color: '#718CA2' },
      palette: { background: '#050917', text: '#E9ECF7', heading: '#FFF1CF', hero_text: '#FFFFFF', details_background: '#050917', memory_background: '#050917', memory_text: '#E9ECF7', badge_background: '#FFD27A', badge_text: '#141A30', button_background: '#FFD27A', button_text: '#141A30', countdown_background: '#050917', countdown_text: '#E9ECF7' } },
    { id: 'fisek-altin', name: 'Havai Fişek · Altın', note: 'Gece ve yalnız altın kıvılcımlar', types: ['birthday'], font: 'classic', opening: 'fireworks',
      envelope: { envelope_color: '#25463B', paper_color: '#C9973F', ribbon_color: '#718CA2' },
      palette: { background: '#0A090D', text: '#F3ECE0', heading: '#F6D58F', hero_text: '#FFFFFF', details_background: '#0A090D', memory_background: '#0A090D', memory_text: '#F3ECE0', badge_background: '#F6D58F', badge_text: '#1C1408', button_background: '#F6D58F', button_text: '#1C1408', countdown_background: '#0A090D', countdown_text: '#F3ECE0' } },
    { id: 'sato-pembe', name: 'Prenses Şatosu · Pembe', note: 'Kart açılır, kâğıttan şato yükselir', types: ['birthday'], font: 'script', opening: 'princess_castle',
      envelope: { envelope_color: '#25463B', paper_color: '#D9708F', ribbon_color: '#718CA2' },
      palette: { background: '#FFF4F1', text: '#5A3350', heading: '#9A2F68', hero_text: '#FFFFFF', details_background: '#FBE0E6', memory_background: '#FFF4F1', memory_text: '#5A3350', badge_background: '#B03068', badge_text: '#FFFFFF', button_background: '#B03068', button_text: '#FFFFFF', countdown_background: '#D8BCEB', countdown_text: '#54265F' } },
    { id: 'sato-buz', name: 'Prenses Şatosu · Buz mavisi', note: 'Buz mavisi kâğıt şato, lila kuleler', types: ['birthday'], font: 'script', opening: 'princess_castle',
      envelope: { envelope_color: '#25463B', paper_color: '#6F88CE', ribbon_color: '#718CA2' },
      palette: { background: '#F4F8FE', text: '#2E3B63', heading: '#33489B', hero_text: '#FFFFFF', details_background: '#DDE9FA', memory_background: '#F4F8FE', memory_text: '#2E3B63', badge_background: '#3F5AB8', badge_text: '#FFFFFF', button_background: '#3F5AB8', button_text: '#FFFFFF', countdown_background: '#B9CBF3', countdown_text: '#26346C' } },
    { id: 'yaris-kirmizi', name: 'Yarış Pisti · Kırmızı', note: 'Kırmızı araba kaydırdıkça pistte ilerler', types: ['birthday'], font: 'clean', opening: 'race_track',
      envelope: { envelope_color: '#25463B', paper_color: '#C8102A', ribbon_color: '#718CA2' },
      palette: { background: '#F3EFE6', text: '#22242A', heading: '#15171C', hero_text: '#FFFFFF', details_background: '#E9E3D6', memory_background: '#F3EFE6', memory_text: '#22242A', badge_background: '#C8102A', badge_text: '#FFFFFF', button_background: '#C8102A', button_text: '#FFFFFF', countdown_background: '#2B2D31', countdown_text: '#FFFFFF' } },
    { id: 'yaris-mavi', name: 'Yarış Pisti · Mavi', note: 'Mavi araba kaydırdıkça pistte ilerler', types: ['birthday'], font: 'clean', opening: 'race_track',
      envelope: { envelope_color: '#25463B', paper_color: '#0E5FC4', ribbon_color: '#718CA2' },
      palette: { background: '#EEF3F6', text: '#1D2730', heading: '#0F1B2B', hero_text: '#FFFFFF', details_background: '#DBE6ED', memory_background: '#EEF3F6', memory_text: '#1D2730', badge_background: '#0E5FC4', badge_text: '#FFFFFF', button_background: '#0E5FC4', button_text: '#FFFFFF', countdown_background: '#2B2D31', countdown_text: '#FFFFFF' } },
    { id: 'orman-gelincik', name: 'Orman · Gelincik', note: 'Aralanan yapraklar, gelincik ve papatyalar', types: ['birthday'], font: 'classic', opening: 'forest_party',
      envelope: { envelope_color: '#25463B', paper_color: '#3E8A3E', ribbon_color: '#718CA2' },
      palette: { background: '#F8F6E9', text: '#2C3A25', heading: '#2B5328', hero_text: '#FFFFFF', details_background: '#E9EFD8', memory_background: '#F8F6E9', memory_text: '#2C3A25', badge_background: '#2F5A2C', badge_text: '#FFFFFF', button_background: '#2F5A2C', button_text: '#FFFFFF', countdown_background: '#F8F6E9', countdown_text: '#2B5328' } },
    { id: 'altin-siyah', name: 'Altın Balon · Siyah', note: 'Siyah kutu, altın folyo balonlar; şık akşamlar', types: ['birthday'], font: 'modern', opening: 'gold_balloons',
      envelope: { envelope_color: '#25463B', paper_color: '#0B0A0C', ribbon_color: '#718CA2' },
      palette: { background: '#0D0B0C', text: '#EFE6D8', heading: '#F0CB7E', hero_text: '#FFFFFF', details_background: '#151112', memory_background: '#0D0B0C', memory_text: '#EFE6D8', badge_background: '#F0CB7E', badge_text: '#1A1410', button_background: '#F0CB7E', button_text: '#1A1410', countdown_background: '#0D0B0C', countdown_text: '#EFE6D8' } },
    { id: 'altin-sampanya', name: 'Altın Balon · Şampanya', note: 'Şampanya rengi kutu, altın ve inci balonlar', types: ['birthday'], font: 'modern', opening: 'gold_balloons',
      envelope: { envelope_color: '#25463B', paper_color: '#EADCC8', ribbon_color: '#718CA2' },
      palette: { background: '#FAF4EA', text: '#3F3326', heading: '#80591C', hero_text: '#FFFFFF', details_background: '#F2E7D5', memory_background: '#FAF4EA', memory_text: '#3F3326', badge_background: '#80591C', badge_text: '#FFFFFF', button_background: '#80591C', button_text: '#FFFFFF', countdown_background: '#F2E7D5', countdown_text: '#5E4114' } },
    { id: 'yilbasi-cam', name: 'Yılbaşı · Çam yeşili', note: 'Çam dalları, kırmızı ve altın süsler, gece yarısını vuran saat', types: ['new_year'], solo: true, font: 'modern', opening: 'new_year_party',
      envelope: { envelope_color: '#25463B', paper_color: '#1F4A36', ribbon_color: '#718CA2' },
      palette: { background: '#0B1F16', text: '#F1EBDC', heading: '#F0CB7E', hero_text: '#FFFFFF', details_background: '#10291E', memory_background: '#0B1F16', memory_text: '#F1EBDC', badge_background: '#A3182C', badge_text: '#FFFFFF', button_background: '#F0CB7E', button_text: '#14241B', countdown_background: '#0B1F16', countdown_text: '#F1EBDC' } },
    { id: 'yilbasi-gece', name: 'Yılbaşı · Gece mavisi', note: 'Lacivert ve gümüş süsler, karlı bir gece', types: ['new_year'], solo: true, font: 'modern', opening: 'new_year_party',
      envelope: { envelope_color: '#25463B', paper_color: '#16244A', ribbon_color: '#718CA2' },
      palette: { background: '#0A1128', text: '#E9EDF7', heading: '#E9D3A0', hero_text: '#FFFFFF', details_background: '#101A38', memory_background: '#0A1128', memory_text: '#E9EDF7', badge_background: '#3B5384', badge_text: '#FFFFFF', button_background: '#E9D3A0', button_text: '#10182C', countdown_background: '#0A1128', countdown_text: '#E9EDF7' } },
    { id: 'halloween-mor', name: 'Halloween · Gece moru', note: 'Balkabağının mumu yanar, yarasalar havalanır', types: ['halloween'], solo: true, font: 'modern', opening: 'halloween_night',
      envelope: { envelope_color: '#25463B', paper_color: '#4A2F6E', ribbon_color: '#718CA2' },
      palette: { background: '#0E0A18', text: '#EFE6F2', heading: '#FFB45A', hero_text: '#FFFFFF', details_background: '#171026', memory_background: '#0E0A18', memory_text: '#EFE6F2', badge_background: '#6A3FA0', badge_text: '#FFFFFF', button_background: '#F08A24', button_text: '#1A0D04', countdown_background: '#0E0A18', countdown_text: '#EFE6F2' } },
    { id: 'halloween-orman', name: 'Halloween · Karanlık orman', note: 'Yeşile çalan bir gece, yanan balkabakları', types: ['halloween'], solo: true, font: 'modern', opening: 'halloween_night',
      envelope: { envelope_color: '#25463B', paper_color: '#1F3B34', ribbon_color: '#718CA2' },
      palette: { background: '#08120F', text: '#E8EFE6', heading: '#FFB45A', hero_text: '#FFFFFF', details_background: '#0E1D18', memory_background: '#08120F', memory_text: '#E8EFE6', badge_background: '#2F6B4E', badge_text: '#FFFFFF', button_background: '#F08A24', button_text: '#1A0D04', countdown_background: '#08120F', countdown_text: '#E8EFE6' } },
    { id: 'uzay-kirmizi', name: 'Uzay · Kırmızı roket', note: 'Ay’dan kalkan roket, gezegenler, Ay taşından rakamlar', types: ['birthday', 'party'], solo: true, font: 'modern', opening: 'space_trip',
      envelope: { envelope_color: '#25463B', paper_color: '#B3211C', ribbon_color: '#718CA2' },
      palette: { background: '#050817', text: '#E9ECF7', heading: '#FFF1CF', hero_text: '#FFFFFF', details_background: '#050817', memory_background: '#050817', memory_text: '#E9ECF7', badge_background: '#C8372B', badge_text: '#FFFFFF', button_background: '#FFD27A', button_text: '#141A30', countdown_background: '#050817', countdown_text: '#E9ECF7' } },
    { id: 'uzay-mavi', name: 'Uzay · Mavi roket', note: 'Mavi roket ve yıldızlı bir gece', types: ['birthday', 'party'], solo: true, font: 'modern', opening: 'space_trip',
      envelope: { envelope_color: '#25463B', paper_color: '#1D3F9A', ribbon_color: '#718CA2' },
      palette: { background: '#050817', text: '#E9ECF7', heading: '#CFE0FF', hero_text: '#FFFFFF', details_background: '#050817', memory_background: '#050817', memory_text: '#E9ECF7', badge_background: '#3F66C8', badge_text: '#FFFFFF', button_background: '#CFE0FF', button_text: '#0F1A38', countdown_background: '#050817', countdown_text: '#E9ECF7' } },
    { id: 'bebek-pembe', name: 'Bebek Balonu · Pembe', note: 'Bulutların arasından yükselen ayıcık, ahşap küpler', types: ['baby_shower'], solo: true, font: 'modern', opening: 'baby_balloon',
      envelope: { envelope_color: '#25463B', paper_color: '#F2C6C2', ribbon_color: '#718CA2' },
      palette: { background: '#FFF7F3', text: '#5A3A3C', heading: '#96434D', hero_text: '#FFFFFF', details_background: '#FBE3DF', memory_background: '#FFF7F3', memory_text: '#5A3A3C', badge_background: '#A9505B', badge_text: '#FFFFFF', button_background: '#96434D', button_text: '#FFFFFF', countdown_background: '#FFF7F3', countdown_text: '#5A3A3C' } },
    { id: 'bebek-mavi', name: 'Bebek Balonu · Mavi', note: 'Açık mavi gökyüzü, mavi balon ve ahşap küpler', types: ['baby_shower'], solo: true, font: 'modern', opening: 'baby_balloon',
      envelope: { envelope_color: '#25463B', paper_color: '#A9C9E4', ribbon_color: '#718CA2' },
      palette: { background: '#F6FAFD', text: '#2B4055', heading: '#2C5A85', hero_text: '#FFFFFF', details_background: '#DCEAF5', memory_background: '#F6FAFD', memory_text: '#2B4055', badge_background: '#2F6391', badge_text: '#FFFFFF', button_background: '#2C5A85', button_text: '#FFFFFF', countdown_background: '#F6FAFD', countdown_text: '#2B4055' } },
    { id: 'bebek-krem', name: 'Bebek Balonu · Krem', note: 'Cinsiyeti sürpriz kalanlar için krem ve bal rengi', types: ['baby_shower'], solo: true, font: 'modern', opening: 'baby_balloon',
      envelope: { envelope_color: '#25463B', paper_color: '#EAD9B8', ribbon_color: '#718CA2' },
      palette: { background: '#FFFBF2', text: '#4B3A22', heading: '#7A5420', hero_text: '#FFFFFF', details_background: '#F6EAD0', memory_background: '#FFFBF2', memory_text: '#4B3A22', badge_background: '#7A5420', badge_text: '#FFFFFF', button_background: '#7A5420', button_text: '#FFFFFF', countdown_background: '#FFFBF2', countdown_text: '#4B3A22' } },
    { id: 'tur-gemi', name: 'Yolculuk · Gemi', note: 'Okyanusta ilerleyen gemi; tekne ve gemi turları', types: ['travel'], solo: true, font: 'modern', opening: 'travel', trip: 'ship',
      envelope: { envelope_color: '#25463B', paper_color: '#1C4C96', ribbon_color: '#718CA2' },
      palette: { background: '#F4F9FC', text: '#1D3246', heading: '#163F68', hero_text: '#FFFFFF', details_background: '#DCEBF4', memory_background: '#F4F9FC', memory_text: '#1D3246', badge_background: '#B4532F', badge_text: '#FFFFFF', button_background: '#163F68', button_text: '#FFFFFF', countdown_background: '#F4F9FC', countdown_text: '#1D3246' } },
    { id: 'tur-otobus', name: 'Yolculuk · Otobüs', note: 'Vadideki yolda ilerleyen tur otobüsü', types: ['travel'], solo: true, font: 'modern', opening: 'travel', trip: 'bus',
      envelope: { envelope_color: '#25463B', paper_color: '#1C4C97', ribbon_color: '#718CA2' },
      palette: { background: '#FBFAF1', text: '#2C3522', heading: '#2F5130', hero_text: '#FFFFFF', details_background: '#EAEFD9', memory_background: '#FBFAF1', memory_text: '#2C3522', badge_background: '#A8501F', badge_text: '#FFFFFF', button_background: '#2F5130', button_text: '#FFFFFF', countdown_background: '#FBFAF1', countdown_text: '#2C3522' } },
    { id: 'tur-sahil', name: 'Yolculuk · Deniz kenarı', note: 'Turkuaz deniz, kumsala vuran dalgalar ve şemsiyeler', types: ['travel'], solo: true, font: 'modern', opening: 'travel', trip: 'seaside',
      envelope: { envelope_color: '#25463B', paper_color: '#D9503C', ribbon_color: '#718CA2' },
      palette: { background: '#FDF8EF', text: '#24414A', heading: '#0D5C70', hero_text: '#FFFFFF', details_background: '#F3E6CF', memory_background: '#FDF8EF', memory_text: '#24414A', badge_background: '#B8452F', badge_text: '#FFFFFF', button_background: '#0D5C70', button_text: '#FFFFFF', countdown_background: '#FDF8EF', countdown_text: '#24414A' } },
    { id: 'tur-tarih', name: 'Yolculuk · Tarihi gezi', note: 'Antik tapınak ve üstünden geçen bulutlar', types: ['travel'], solo: true, font: 'modern', opening: 'travel', trip: 'history',
      envelope: { envelope_color: '#25463B', paper_color: '#8A5A34', ribbon_color: '#718CA2' },
      palette: { background: '#FCF6EC', text: '#43321F', heading: '#7A4A20', hero_text: '#FFFFFF', details_background: '#F2E3CB', memory_background: '#FCF6EC', memory_text: '#43321F', badge_background: '#7A4A20', badge_text: '#FFFFFF', button_background: '#7A4A20', button_text: '#FFFFFF', countdown_background: '#FCF6EC', countdown_text: '#43321F' } },
    { id: 'tur-kis', name: 'Yolculuk · Kış tatili', note: 'Karlı dağlar, çamlar ve yağan kar', types: ['travel'], solo: true, font: 'modern', opening: 'travel', trip: 'winter',
      envelope: { envelope_color: '#25463B', paper_color: '#B3201E', ribbon_color: '#718CA2' },
      palette: { background: '#F6FAFD', text: '#22364A', heading: '#1F4468', hero_text: '#FFFFFF', details_background: '#DFEBF5', memory_background: '#F6FAFD', memory_text: '#22364A', badge_background: '#A8201E', badge_text: '#FFFFFF', button_background: '#A8201E', button_text: '#FFFFFF', countdown_background: '#F6FAFD', countdown_text: '#22364A' } },
    { id: 'disko-renkli', name: 'Disko · Renkli', note: 'Dönen aynalı küre, duvarda gezen ışıklar, neon rakamlar', types: ['party', 'birthday'], solo: true, font: 'modern', opening: 'disco_party',
      envelope: { envelope_color: '#25463B', paper_color: '#7A1E8C', ribbon_color: '#718CA2' },
      palette: { background: '#0B0714', text: '#F1EAF7', heading: '#FFC9E4', hero_text: '#FFFFFF', details_background: '#150D24', memory_background: '#0B0714', memory_text: '#F1EAF7', badge_background: '#B0297A', badge_text: '#FFFFFF', button_background: '#FF9CCB', button_text: '#2A0A1C', countdown_background: '#0B0714', countdown_text: '#F1EAF7' } },
    { id: 'disko-altin', name: 'Disko · Altın', note: 'Altın ışıklar; şık bir gece', types: ['party', 'new_year', 'birthday'], solo: true, font: 'modern', opening: 'disco_party',
      envelope: { envelope_color: '#25463B', paper_color: '#C9973F', ribbon_color: '#718CA2' },
      palette: { background: '#0D0906', text: '#F4ECDD', heading: '#F6D58F', hero_text: '#FFFFFF', details_background: '#19120A', memory_background: '#0D0906', memory_text: '#F4ECDD', badge_background: '#8A5F1C', badge_text: '#FFFFFF', button_background: '#F6D58F', button_text: '#1C1408', countdown_background: '#0D0906', countdown_text: '#F4ECDD' } },
    { id: 'konser-mor', name: 'Konser · Mor', note: 'Sahne ışıkları, dev ekran ve kalabalık', types: ['concert', 'party'], solo: true, font: 'clean', opening: 'concert_stage',
      envelope: { envelope_color: '#25463B', paper_color: '#5B2A8C', ribbon_color: '#718CA2' },
      palette: { background: '#07050E', text: '#EFEAF7', heading: '#FFFFFF', hero_text: '#FFFFFF', details_background: '#120C20', memory_background: '#07050E', memory_text: '#EFEAF7', badge_background: '#7A3FC0', badge_text: '#FFFFFF', button_background: '#D9B3FF', button_text: '#1C0A30', countdown_background: '#07050E', countdown_text: '#EFEAF7' } },
    { id: 'konser-amber', name: 'Konser · Amber', note: 'Sıcak sahne ışıkları; akustik ve caz geceleri', types: ['concert'], solo: true, font: 'clean', opening: 'concert_stage',
      envelope: { envelope_color: '#25463B', paper_color: '#B3541E', ribbon_color: '#718CA2' },
      palette: { background: '#0B0705', text: '#F6ECE2', heading: '#FFFFFF', hero_text: '#FFFFFF', details_background: '#1A110B', memory_background: '#0B0705', memory_text: '#F6ECE2', badge_background: '#A84A18', badge_text: '#FFFFFF', button_background: '#FFC078', button_text: '#241003', countdown_background: '#0B0705', countdown_text: '#F6ECE2' } },
    { id: 'tebrik-cicek', name: 'Tebrik Kartı · Çiçek', note: 'Açılınca buket yükselir; anneler günü, teşekkür, geçmiş olsun', types: ['greeting'], solo: true, font: 'script', opening: 'greeting_card',
      envelope: { envelope_color: '#25463B', paper_color: '#E9B7A6', ribbon_color: '#718CA2' },
      palette: { background: '#FFFAF6', text: '#4A2F2C', heading: '#9A4A4A', hero_text: '#FFFFFF', details_background: '#F6E4DA', memory_background: '#FFFAF6', memory_text: '#4A2F2C', badge_background: '#9A4A4A', badge_text: '#FFFFFF', button_background: '#9A4A4A', button_text: '#FFFFFF', countdown_background: '#FFFAF6', countdown_text: '#4A2F2C' } },
    { id: 'tebrik-kalp', name: 'Tebrik Kartı · Kalp', note: 'Güller ve saten kalpler; sevgililer günü, yıl dönümü', types: ['greeting'], solo: true, font: 'script', opening: 'greeting_card',
      envelope: { envelope_color: '#25463B', paper_color: '#A3182C', ribbon_color: '#718CA2' },
      palette: { background: '#FFF8F6', text: '#4A1F26', heading: '#8F1427', hero_text: '#FFFFFF', details_background: '#F8E0DC', memory_background: '#FFF8F6', memory_text: '#4A1F26', badge_background: '#8F1427', badge_text: '#FFFFFF', button_background: '#8F1427', button_text: '#FFFFFF', countdown_background: '#FFF8F6', countdown_text: '#4A1F26' } },
    { id: 'tebrik-kutlama', name: 'Tebrik Kartı · Kutlama', note: 'Balonlar ve hediye kutusu; doğum günü, mezuniyet, yeni iş', types: ['greeting'], solo: true, font: 'script', opening: 'greeting_card',
      envelope: { envelope_color: '#25463B', paper_color: '#24467A', ribbon_color: '#718CA2' },
      palette: { background: '#F8FBFF', text: '#22344D', heading: '#24467A', hero_text: '#FFFFFF', details_background: '#E0EAF5', memory_background: '#F8FBFF', memory_text: '#22344D', badge_background: '#24467A', badge_text: '#FFFFFF', button_background: '#24467A', button_text: '#FFFFFF', countdown_background: '#F8FBFF', countdown_text: '#22344D' } },
    { id: 'tebrik-resmi', name: 'Tebrik Kartı · Resmi', note: 'Grafit ve altın; yeni iş, terfi, iş arkadaşları', types: ['greeting'], solo: true, font: 'classic', opening: 'greeting_card',
      envelope: { envelope_color: '#25463B', paper_color: '#23262B', ribbon_color: '#718CA2' },
      palette: { background: '#FAF8F3', text: '#2F333A', heading: '#23262B', hero_text: '#FFFFFF', details_background: '#E6E2D8', memory_background: '#FAF8F3', memory_text: '#2F333A', badge_background: '#23262B', badge_text: '#FFFFFF', button_background: '#23262B', button_text: '#FFFFFF', countdown_background: '#FAF8F3', countdown_text: '#2F333A' } },
    { id: 'perde-gece', name: 'Saten Perde · Gece', note: 'Gece mavisi saten; gala ve akşam davetleri', types: ['corporate', 'wedding', 'birthday', 'henna', 'circumcision', 'other'], font: 'classic', opening: 'satin_curtain',
      envelope: { envelope_color: '#25463B', paper_color: '#1E3058', ribbon_color: '#718CA2' },
      palette: { background: '#080E20', text: '#EEF0F6', heading: '#EBD3A0', hero_text: '#FFFFFF', details_background: '#080E20', memory_background: '#080E20', memory_text: '#EEF0F6', badge_background: '#3B5384', badge_text: '#FFFFFF', button_background: '#EBD3A0', button_text: '#10182C', countdown_background: '#080E20', countdown_text: '#EEF0F6' } },
    { id: 'perde-orman', name: 'Saten Perde · Orman', note: 'Koyu yeşil saten ve altın', types: ['nikah', 'engagement', 'other'], font: 'classic', opening: 'satin_curtain',
      envelope: { envelope_color: '#25463B', paper_color: '#1D4838', ribbon_color: '#718CA2' },
      palette: { background: '#07140D', text: '#F0F1E6', heading: '#E6D09A', hero_text: '#FFFFFF', details_background: '#07140D', memory_background: '#07140D', memory_text: '#F0F1E6', badge_background: '#2F6B4E', badge_text: '#FFFFFF', button_background: '#E6D09A', button_text: '#12241A', countdown_background: '#07140D', countdown_text: '#F0F1E6' } },
    { id: 'pul-deniz', name: 'Pul · Deniz', note: 'Fotoğraflı pul ve kartpostal; sahil ve şehir dışı davetler', types: ['wedding', 'nikah', 'birthday', 'engagement', 'circumcision'], font: 'modern', opening: 'postage_stamp',
      envelope: { envelope_color: '#25463B', paper_color: '#24476B', ribbon_color: '#718CA2' },
      palette: { background: '#FDFBF6', text: '#22384D', heading: '#24476B', hero_text: '#24476B', details_background: '#F2F5F6', memory_background: '#FDFBF6', memory_text: '#22384D', badge_background: '#8F4D4C', badge_text: '#FFFFFF', button_background: '#24476B', button_text: '#FFFFFF', countdown_background: '#EEF3F6', countdown_text: '#22384D' } },
    { id: 'pul-zeytin', name: 'Pul · Zeytin', note: 'Zeytin yeşili zeminde kartpostal; bağ ve bahçe davetleri', types: ['wedding', 'engagement', 'other'], font: 'modern', opening: 'postage_stamp',
      envelope: { envelope_color: '#25463B', paper_color: '#4D5B30', ribbon_color: '#718CA2' },
      palette: { background: '#FDFBF6', text: '#343D22', heading: '#4D5B30', hero_text: '#4D5B30', details_background: '#F4F4EA', memory_background: '#FDFBF6', memory_text: '#343D22', badge_background: '#8A5A3A', badge_text: '#FFFFFF', button_background: '#4D5B30', button_text: '#FFFFFF', countdown_background: '#F1F2E4', countdown_text: '#343D22' } },
    { id: 'pul-gul', name: 'Pul · Gül kurusu', note: 'Gül kurusu zeminde kartpostal', types: ['baby_shower', 'engagement', 'birthday'], font: 'modern', opening: 'postage_stamp',
      envelope: { envelope_color: '#25463B', paper_color: '#8F4D4C', ribbon_color: '#718CA2' },
      palette: { background: '#FDFBF6', text: '#4C2F2E', heading: '#8F4D4C', hero_text: '#8F4D4C', details_background: '#FAF1EF', memory_background: '#FDFBF6', memory_text: '#4C2F2E', badge_background: '#4D5B30', badge_text: '#FFFFFF', button_background: '#8F4D4C', button_text: '#FFFFFF', countdown_background: '#F8ECE9', countdown_text: '#4C2F2E' } },
    { id: 'orman', name: 'Orman Yeşili', note: 'Koyu yeşil zarf, krem davetiye', types: ['wedding', 'engagement', 'nikah'], font: 'classic',
      envelope: { envelope_color: '#25463B', paper_color: '#FFFDF7', ribbon_color: '#718CA2' },
      palette: { background: '#F8F5EF', text: '#242B27', heading: '#25463B', hero_text: '#FFFFFF', details_background: '#EDF0E7', memory_background: '#F8F5EF', memory_text: '#242B27', badge_background: '#925551', badge_text: '#FFFFFF', button_background: '#25463B', button_text: '#FFFFFF', countdown_background: '#25463B', countdown_text: '#FFFFFF' } },
    { id: 'gece-altin', name: 'Gece & Altın', note: 'Siyah zemin, altın vurgular; akşam davetleri için', types: ['wedding', 'engagement', 'corporate', 'henna'], font: 'modern',
      backdrop: { background: '#0E0E0E', text: '#D4AF6A' },
      envelope: { envelope_color: '#161616', paper_color: '#F4ECDD', ribbon_color: '#C9A55A' },
      palette: { background: '#121212', text: '#EDE6D6', heading: '#D4AF6A', hero_text: '#FFFFFF', details_background: '#1C1C1C', memory_background: '#121212', memory_text: '#EDE6D6', badge_background: '#C9A55A', badge_text: '#121212', button_background: '#C9A55A', button_text: '#121212', countdown_background: '#0B0B0B', countdown_text: '#D4AF6A' } },
    { id: 'zeytin-altin', name: 'Zeytin & Altın', note: 'Zeytin yeşili ve sıcak altın; kır ve bağ düğünleri', types: ['wedding', 'nikah', 'engagement'], font: 'classic',
      backdrop: { background: '#EFEAD9', text: '#4F5C31' },
      envelope: { envelope_color: '#5B6B3A', paper_color: '#F7F3EA', ribbon_color: '#B8975A' },
      palette: { background: '#F7F3EA', text: '#3E4430', heading: '#5B6B3A', hero_text: '#FFFFFF', details_background: '#ECE9DC', memory_background: '#F7F3EA', memory_text: '#3E4430', badge_background: '#B8975A', badge_text: '#FFFFFF', button_background: '#5B6B3A', button_text: '#FFFFFF', countdown_background: '#4A5730', countdown_text: '#F7F3EA' } },
    { id: 'pudra-botanik', name: 'Pudra Botanik', note: 'Pudra pembesi, gül kurusu; isimler el yazısıyla', types: ['wedding', 'engagement', 'baby_shower'], font: 'script',
      backdrop: { background: '#F6E6E1', text: '#8A5656' },
      envelope: { envelope_color: '#D9B8B0', paper_color: '#FFF8F5', ribbon_color: '#A87C7C' },
      palette: { background: '#FFF8F5', text: '#5A4646', heading: '#9A6B6B', hero_text: '#FFFFFF', details_background: '#F7E9E5', memory_background: '#FFF8F5', memory_text: '#5A4646', badge_background: '#C98F8F', badge_text: '#FFFFFF', button_background: '#9A6B6B', button_text: '#FFFFFF', countdown_background: '#9A6B6B', countdown_text: '#FFF8F5' } },
    { id: 'kina-gecesi', name: 'Kına Gecesi', note: 'Kadife kırmızı ve altın', types: ['henna', 'circumcision'], font: 'script',
      backdrop: { background: '#36080F', text: '#E6C98A' },
      envelope: { envelope_color: '#7A1023', paper_color: '#FBF3E4', ribbon_color: '#C9A55A' },
      palette: { background: '#FBF3E4', text: '#4A1A20', heading: '#7A1023', hero_text: '#FFFFFF', details_background: '#F3E2CF', memory_background: '#FBF3E4', memory_text: '#4A1A20', badge_background: '#C9A55A', badge_text: '#4A1A20', button_background: '#7A1023', button_text: '#FFFFFF', countdown_background: '#5C0C1A', countdown_text: '#F3D9A0' } },
    { id: 'deniz', name: 'Deniz Esintisi', note: 'Lacivert ve açık mavi; sahil ve tekne davetleri', types: ['wedding', 'nikah', 'birthday', 'circumcision'], font: 'modern',
      backdrop: { background: '#E3ECF3', text: '#24476B' },
      envelope: { envelope_color: '#24476B', paper_color: '#F6F9FB', ribbon_color: '#C9D7E3' },
      palette: { background: '#F6F9FB', text: '#22384D', heading: '#24476B', hero_text: '#FFFFFF', details_background: '#E6EEF4', memory_background: '#F6F9FB', memory_text: '#22384D', badge_background: '#D4A65A', badge_text: '#FFFFFF', button_background: '#24476B', button_text: '#FFFFFF', countdown_background: '#1C3A57', countdown_text: '#FFFFFF' } },
    { id: 'pastel-kutlama', name: 'Pastel Kutlama', note: 'Açık mavi ve pembe; çocuk ve bebek kutlamaları', types: ['birthday', 'baby_shower', 'circumcision'], font: 'clean',
      backdrop: { background: '#FFF3E6', text: '#A8406A' },
      envelope: { envelope_color: '#A8D5E2', paper_color: '#FFFDF5', ribbon_color: '#F4B6C2' },
      palette: { background: '#FFFDF5', text: '#3D4A5C', heading: '#D96C8E', hero_text: '#FFFFFF', details_background: '#EAF6F9', memory_background: '#FFFDF5', memory_text: '#3D4A5C', badge_background: '#F4B6C2', badge_text: '#3D4A5C', button_background: '#D96C8E', button_text: '#FFFFFF', countdown_background: '#5BA9BE', countdown_text: '#FFFFFF' } },
    { id: 'kurumsal', name: 'Kurumsal Lacivert', note: 'Lacivert ve sade altın; lansman, gala, toplantı', types: ['corporate'], font: 'modern',
      backdrop: { background: '#131B2E', text: '#D9C08E' },
      envelope: { envelope_color: '#1F2A44', paper_color: '#F7F7F5', ribbon_color: '#B9975B' },
      palette: { background: '#FFFFFF', text: '#1F2A44', heading: '#1F2A44', hero_text: '#FFFFFF', details_background: '#F1F3F7', memory_background: '#FFFFFF', memory_text: '#1F2A44', badge_background: '#B9975B', badge_text: '#FFFFFF', button_background: '#1F2A44', button_text: '#FFFFFF', countdown_background: '#1F2A44', countdown_text: '#FFFFFF' } },
    { id: 'sade-beyaz', name: 'Sade Beyaz', note: 'Bol beyaz alan, siyah yazı', types: ['nikah', 'corporate', 'other', 'birthday'], font: 'clean',
      backdrop: { background: '#F1F1EE', text: '#2A2A2A' },
      envelope: { envelope_color: '#E8E4DC', paper_color: '#FFFFFF', ribbon_color: '#8C8C8C' },
      palette: { background: '#FFFFFF', text: '#181818', heading: '#181818', hero_text: '#FFFFFF', details_background: '#F4F4F2', memory_background: '#FFFFFF', memory_text: '#181818', badge_background: '#151515', badge_text: '#FFFFFF', button_background: '#151515', button_text: '#FFFFFF', countdown_background: '#151515', countdown_text: '#FFFFFF' } }
  ],

  // What the name field suggests, where "Ela'nın Doğum Günü" would be odd.
  NAME_HINTS: {
    corporate: 'Örn. Yıl Sonu Buluşması 2027', new_year: 'Örn. 2027\'ye Merhaba', halloween: 'Örn. Cadılar Gecesi',
    party: 'Örn. Disko Gecesi', concert: 'Örn. Yaz Konseri', travel: 'Örn. Ege Turu', greeting: 'Örn. Canım Annem'
  },

  // Openings made for one kind of event; every other opening suits all of them.
  ONLY_FOR: {
    event_badge: 'corporate', birthday_cake: 'birthday', fireworks: 'birthday', princess_castle: 'birthday',
    race_track: 'birthday', forest_party: 'birthday', gold_balloons: 'birthday',
    new_year_party: 'new_year', halloween_night: 'halloween', space_trip: ['birthday', 'party'], baby_balloon: 'baby_shower',
    travel: 'travel', disco_party: ['party', 'new_year', 'birthday'], concert_stage: ['concert', 'party'], greeting_card: 'greeting'
  },
  // The looks made for this event type, and nothing else. A look already chosen stays in the list,
  // at its end, so the owner still sees what the invitation wears after changing the event type.
  forType(eventType, current = '') {
    const fits = look => look.types.includes(eventType), chosen = this.find(current);
    // What was made for this very event comes before what suits several.
    const own = look => Boolean(this.ONLY_FOR[look.opening]);
    const looks = this.LOOKS.filter(fits).sort((a, b) => own(b) - own(a)).map(look => ({ ...look, fits: true }));
    return chosen && !fits(chosen) ? [...looks, { ...chosen, fits: false }] : looks;
  },
  suits(opening, eventType) { return !this.ONLY_FOR[opening] || [this.ONLY_FOR[opening]].flat().includes(eventType); },
  find(id) { return this.LOOKS.find(look => look.id === id) || null; },

  init() {
    const panel = document.createElement('section');
    panel.className = 'editor-panel looks-panel';
    const typeOptions = Object.entries(this.EVENT_TYPES).map(([value, label]) => `<option value="${value}">${label}</option>`).join('');
    panel.innerHTML = `<div class="editor-panel-head"><span>✧</span><div><h2>Hazır görünümler</h2><p>Ne kutladığınızı seçin; yalnızca ona uygun görünümler listelenir. Bir görünüm zarfı, davetiye renklerini ve yazı tipini birlikte ayarlar, sonra her birini ayrıca değiştirebilirsiniz.</p></div></div>
      <label class="editor-field"><span>Ne kutluyorsunuz?</span><select id="eventTypeSelect" data-presentation="event_type">${typeOptions}</select></label>
      <input type="hidden" data-presentation="look" id="lookInput">
      <div id="lookGrid" class="look-grid" role="list"></div>
      <label class="editor-field look-stickers-field" hidden><span>Hazır çıkartmalar</span><select data-presentation="stickers"><option value="look">Göster · Kaydırdıkça gelir, büyür, gider</option><option value="none">Gösterme</option></select></label>
      <p id="lookStatus" class="look-status" role="status"></p>`;
    document.querySelector('.opening-style-panel').before(panel);
    document.getElementById('eventTypeSelect').addEventListener('change', () => this.render());
    // The font choice belongs to the invitation (stage 2), next to its colours.
    const fontField = document.createElement('label'); fontField.className = 'editor-field font-field';
    fontField.innerHTML = `<span>Yazı tipi</span><select id="fontSelect" data-presentation="font">${Object.entries(this.FONTS).map(([value, label]) => `<option value="${value}">${label}</option>`).join('')}</select>`;
    document.querySelector('.invitation-colors-panel .editor-more').before(fontField);
    document.getElementById('fontSelect').addEventListener('change', () => { LumaPresentation.apply(LumaPresentation.readEditor()); window.LumaEditorPreview?.schedule(); });
    this.render();
  },

  // A picture of the opening this look sets up (assets/images/looks, one per look). A look that also suits
  // couples has a second picture for company events and birthdays, without two people's names on it; the picture of
  // a "solo" look never shows two names.
  pictureOf(look, eventType) {
    const own = !look.solo && look.types.length > 1 && look.types.includes(eventType) && ['corporate', 'birthday'].includes(eventType);
    return own ? `${look.id}-${eventType}` : look.id;
  },
  swatch(look, eventType) {
    return `<span class="look-swatch" style="background:${look.backdrop?.background || look.envelope.paper_color}"><img src="/assets/images/looks/${this.pictureOf(look, eventType)}.webp?v=3" width="288" height="380" alt="" loading="lazy" decoding="async"></span>`;
  },

  // The opening menu offers what suits the event type, plus the opening the invitation already has.
  setOpening(value) {
    const select = document.getElementById('openingStyle'); if (!select) return;
    this.openings ||= [...select.options].map(option => [option.value, option.textContent]);
    const type = document.getElementById('eventTypeSelect')?.value || 'wedding';
    select.replaceChildren(...this.openings.filter(([opening]) => opening === value || this.suits(opening, type)).map(([opening, label]) => new Option(label, opening)));
    select.value = value;
  },

  render() {
    this.setOpening(document.getElementById('openingStyle')?.value);
    const grid = document.getElementById('lookGrid'); if (!grid) return;
    const type = document.getElementById('eventTypeSelect').value || 'wedding';
    const name = document.getElementById('contentCoupleNames');
    if (name) name.placeholder = this.NAME_HINTS[type] || 'Örn. Ela\'nın Doğum Günü';
    const current = document.getElementById('lookInput').value;
    grid.innerHTML = this.forType(type, current).map(look => `<button type="button" class="look-option${look.id === current ? ' selected' : ''}" data-look="${look.id}" role="listitem" aria-pressed="${look.id === current}">${this.swatch(look, type)}<span class="look-body">${look.fits ? '' : '<span class="look-badge">Şu anki görünümünüz</span>'}<strong>${look.name}</strong><small>${look.note}</small></span><span class="look-check" aria-hidden="true"></span></button>`).join('');
    const stickers = document.querySelector('.look-stickers-field');
    if (stickers) stickers.hidden = !window.LumaLookStickers?.has(current);
    grid.querySelectorAll('[data-look]').forEach(button => button.onclick = () => this.apply(button.dataset.look));
  },

  apply(id) {
    const look = this.find(id); if (!look) return;
    // Looks made for a scrolling theme bring their opening; the others leave such a theme for the envelope.
    const opening = document.getElementById('openingStyle');
    if (opening && look.opening) this.setOpening(look.opening);
    else if (opening && window.LumaScenes?.has(opening.value)) this.setOpening('envelope');
    LumaEnvelope.fillEditor({ ...LumaEnvelope.readEditor(), ...look.envelope });
    LumaPresentation.preview?.();
    const theme = document.getElementById('contentTheme')?.value || 'romantic';
    LumaInvitationColors.fillEditor(look.palette, theme);
    LumaInvitationColors.apply(document.getElementById('invitation'), look.palette, theme);
    document.getElementById('fontSelect').value = look.font;
    const setting = (key, value) => { const input = document.querySelector(`[data-presentation=${key}]`); if (input) input.value = value; };
    setting('opening_background_color', look.backdrop?.background || '');
    setting('opening_text_color', look.backdrop?.text || '');
    document.getElementById('lookInput').value = look.id;
    if (look.trip) setting('trip', look.trip);
    setting('stickers', window.LumaLookStickers?.has(look.id) ? 'look' : 'none');
    LumaPresentation.apply(LumaPresentation.readEditor());
    // Tell the progress steps and the preview that both stages changed.
    document.getElementById('envelope_color')?.dispatchEvent(new Event('input', { bubbles: true }));
    document.querySelector('.invitation-colors-panel [data-palette-color]')?.dispatchEvent(new Event('input', { bubbles: true }));
    window.LumaEditorPreview?.showSection?.(look.opening ? 'opening-scene' : opening?.value === 'envelope' ? 'opening-envelope' : 'inviteHero');
    window.LumaEditorPreview?.schedule();
    this.render();
    document.getElementById('lookStatus').textContent = `“${look.name}” uygulandı. Açılışı, renkleri ve yazı tipini ayrıca değiştirebilirsiniz; Kaydet ile etkinliğinize uygulanır.`;
  }
};
