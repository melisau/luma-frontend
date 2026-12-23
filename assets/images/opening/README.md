# İki aşamalı davetiye açılışı — görsel katmanlar

Yerleşik imagegen aracıyla, kullanıcının zarf ve gatefold referansları temel alınarak üretildi. Dosyalar uygulama içinde kullanılır; referans görsellerin tarih ve isimleri içeriğe gömülmedi.

- `gloved-hands.png`: şeffaf zeminde iki ayrı beyaz pamuk eldivenli el, siyah takım elbise ve beyaz manşet. Ortası boş. CSS sol/sağ yarıları ayrı katmanlarda gösterir.
- `forest-envelope.png`: önden bakışlı, dikdörtgeni dolduran mat orman yeşili zarf. İnce kâğıt dokusu, katlanmış üçgen kapak ve doğal gölgeler; mühür, metin ve eller yok.
- `embossed-paper.png`: dikdörtgeni dolduran fildişi el yapımı kâğıt; iki yanda ince kabartmalı çiçek ve yapraklar, ortada sakin doku. Metin, kurdele, mühür ve arka plan yok. CSS bu dokuyu iki ayrı 3B kapağa uygular.
- `satin-bow.png`: şeffaf zeminde mavi saten fiyonk, yatay bant, iki ilmek ve aşağı sarkan iki uç; mühür ve kart yok.

Yukarıdaki tarifler görsel istemlerinin özetidir. İsim, tarih ve mühür motifi DOM üzerinden etkinliğe göre değişir. Zarf ve kâğıt dokuları kullanıcının renkleriyle birleştirilir.

İkinci aşamada kurdele, aynı koordinat sisteminde kesintisiz SVG yüzeyleri olarak çizilir. `satin-texture.png` gerçek kumaş dokusu taşıyan, imagegen ile oluşturulmuş bir malzeme görselidir. SVG pattern ve luminosity karışımı dokuyu kullanıcı rengini koruyarak yüzeylere uygular. Uçlar tek parça kavisler olarak hareket eder; raster görseller uzatılmaz veya maskeyle parçalara bölünmez. Eller serbest uçların hareketini takip eder. Çözülmüş uçlar aynı konumda ilgili 3B kapağa aktarılır. İkinci aşamada mühür veya kırılma efekti yoktur. Bu kontrollü görsel animasyon, fiziksel kumaş simülasyonu değildir.

witch-hands.png: Kullanıcının sağladığı witch_hand.png şeffaf PNG görseli, değiştirilmeden kopyalanmıştır. İkinci açılış aşamasında isteğe bağlı Halloween elleri olarak kullanılır.

stamp.png: Kullanıcının sağladığı şeffaf PNG mühür fotoğrafı, değiştirilmeden kopyalanmıştır. Üzerindeki baş harfler ayrı HTML katmanında gösterilir.

curtain/00.webp … 29.webp, rope.webp ve rope-tile.webp (ipin tekrar eden parçası): Saten Perde teması için Blender (Cycles) ile bu proje için modellenip işlendi. 30 kare, aynı kumaşın kapalı (00) hâlinden açık (29) hâline geçişidir ve gridir; seçilen perde rengi tarayıcıda üzerine uygulanır (`js/scenes.js`, `cloth`).

letter/: Mühürlü Zarf açılışı için Blender (Cycles) ile bu proje için modellenip işlendi. `flap-00…21` zarfın kapağının açılışı, `lining-02…21` aynı karelerdeki astar, `front` kartın önünde kalan cep, `bow-00…25` fiyongun çözülüşü, `band` kapıların üzerindeki kurdele. Hepsi gridir; zarf, mühür yazısı (astar) ve kurdele renkleri tarayıcıda üzerine uygulanır (`js/ceremony-opening.js`, `art`). `forest-envelope` artık bu açılışta kullanılmıyor.

badge/: Yaka Kartı (kurumsal) teması için Blender (Cycles) ile bu proje için modellenip işlendi. `strap` askı ipidir ve gridir, seçilen renk tarayıcıda üzerine uygulanır; `hook` metal kancadır. Karttaki desen görsel değildir: etkinliğin adından tarayıcıda oluşur (`js/scenes.js`, `tiles`).

party/trip/: Yolculuk açılışının gerçek çekimleri, Adobe Stock'un ücretsiz koleksiyonundan lisanslandı. Her çekimin dik ve geniş (`-genis`) kesimi ve ilk karesi (`.webp`) vardır. `gemi` 666909355, `otobus` 240018431, `yol` (otobüs fotoğrafı, `covers/travel.webp` de ondan) 1192810606, `sahil` 834069960, `tarih` 774179500, `kis` 515686179. Gemi, otobüs ve sahil sonu başına eriyerek, tarih ve kış ileri geri döner.
