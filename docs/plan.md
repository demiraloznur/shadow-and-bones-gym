# SHADOW AND BONES GYM: Uygulama Planı

> Bu dosya, projenin yapılırken izlenen planıdır. İlk sürüm tek sayfaydı ve Görev 1-7 onu anlatır. Site sonradan çok sayfalı oldu; güncel kararlar sondaki [Yayından sonra](#yayından-sonra-kullanıcı-geri-bildirimi) ve [Gezilebilir site](#gezilebilir-site) bölümlerindedir.

**Hedef:** Gerçekçi bir dumbbell'ın scroll ile parçalanıp birleştiği, Türkçe, kurgusal spor salonu sitesi.

**Kime, ne için:** Ziyaretçi salonu tanır ve ücretsiz deneme ister. Asıl amaç portfolyo: işe alımcı ilk 10 saniyede 3D ve front-end becerisini görmeli.

**Mimari:** Sayfa normal HTML/CSS'tir ve 3D olmadan da eksiksiz çalışır. Üstünde tek, sabit, saydam bir Three.js tuvali durur. Dumbbell'ın yeri HTML'deki `data-stage` kutularından hesaplanır, böylece her ekran boyutunda tasarımla hizalı kalır.

**Teknolojiler:** Vite, sade JavaScript (ES modülleri), CSS, Three.js, GSAP ScrollTrigger, Vitest, Blender. Framework ve Tailwind yok.

**Tasarım kaynağı:** `design/DESIGN.md` ve `design/ekranlar/`. Bu planla çelişirlerse **plan geçerlidir**.

## 1. Alınan kararlar

| Karar | Seçim | Neden | Elenen seçenek |
|---|---|---|---|
| Hareketli sahneler | Tarayıcıda canlı 3D (GLB) | Parçalar ayrı hareket eder, fareye tepki verir, açıyı değiştirmek yeniden render istemez | Kare dizisi: daha gerçekçi, ama ağır ve her değişiklikte yeniden render ister |
| Sabit görseller | Aynı modelden Blender render'ı | Sayfanın her yerinde aynı dumbbell görünür | Stitch görselleri: her bölümde farklı bir dumbbell var |
| Framework | Yok | Sayfa tek; önce temel JavaScript öğrenilecek | React: burada karmaşıklık ekler |
| Yayın | GitHub Pages | Kod ile canlı site aynı yerde, ücretsiz | Vercel, Netlify |

## 2. Genel kurallar

- Renkler: `#000000`, `#C9F23A`, `#F4F6EE`, `#A3A89B`, `#11120F`, `#2A2C26` (yalnızca ayırıcı çizgi), `#74796C` (form alanı kenarlığı).
- `#C9F23A` üstünde yazı ve odak çerçevesi her zaman `#000000`.
- Başlık fontu Barlow Condensed 800, metin fontu Instrument Sans 400/500/600. İkisi de `@fontsource` paketleriyle projeden sunulur.
- Çok satırlı başlıklarda `line-height: 1.12`. Fontta Ç ile alttaki İ'nin noktası 1.105'in altında çarpışıyor.
- Mobil hero başlığı 76px, bölüm başlığı 48px. 320px genişlikte taşarsa `clamp()` ile küçült.
- Marka adı İngilizce, diğer tüm metin Türkçe. `<html lang="tr">`.
- WCAG 2.2 AA: görünür odak, en az 44px dokunma alanı, klavyeyle tam kullanım.
- `prefers-reduced-motion: reduce` açıksa ya da WebGL yoksa canlı 3D yüklenmez, hazır render gösterilir.
- Sayfa 320px genişlikte yatay kaymaz.
- `design/stitch-html/` yalnızca ölçü referansıdır, oradan kod kopyalanmaz.
- Uydurma yorum, istatistik, ödül yok. Kurgusal olduğu KVKK metninde ve README'de yazar.
- Bütçe: GLB en fazla 1,5 MB, hero görseli en fazla 150 KB, Three.js hariç ilk JavaScript en fazla 60 KB (gzip).

## 3. Stitch tasarımında düzeltilecekler

1. **Hero:** Dumbbell başlığa değmiyor ve küçük. Görünen genişliği ekranın yaklaşık %55'i olacak, sol plaka "AĞIRLIĞI" kelimesinin sonuna binecek; kelime okunur kalacak.
2. **Parçalı görünüm:** Stitch'te vidalar kilide yapışık, bu fiziksel olarak yanlış. Vida, sapın parçasıdır. Etiket çizgileri de ilgili parçaya bağlanacak.
3. **Programlar:** Başlık yok. "PROGRAMLAR" `h2` olarak eklenecek. "Kuvvet" satırı sürekli neon kalmayacak, yalnızca hover ve focus'ta neon olacak.
4. **Ders durumları:** Müsait ve Dolu neredeyse aynı siyah. Yeni hâli: Müsait = dolu siyah blok; Seçili = `#F4F6EE` zemin, siyah yazı, onay işareti; Dolu = zeminsiz, kesik siyah kenarlık, "Dolu" yazısı, tıklanamaz.
5. **Mobil program:** Bazı dersler eksik ve plaka "SAL" başlığına çok yakın. Gün seçicili tek gün görünümü olacak, aynı veriyi kullanacak, plaka mobilde gizlenecek.
6. **Form:** "Emre Kaya" değeri silinecek. Hata; ikon, metin ve `#F4F6EE` kenarlıkla gösterilecek, odak renginden ayrılacak.
7. **Birim:** Plakalarda LB yazısı olmayacak.

## 4. Klasör yapısı

```text
shadow-and-bones-gym/
├─ README.md
├─ docs/                     bu plan ve README görselleri
├─ index.html
├─ vite.config.js            base: '/shadow-and-bones-gym/'
├─ design/                   Stitch referansları (siteye dahil değil)
├─ blender/
│  ├─ build_dumbbell.py      modeli ve malzemeleri kurar, .blend kaydeder
│  ├─ export_glb.py          GLB üretir
│  └─ render_stills.py       sabit görselleri üretir
├─ public/
│  ├─ models/dumbbell.glb
│  └─ renders/*.webp
├─ src/
│  ├─ main.js                yalnızca modülleri başlatır
│  ├─ styles/                tokens.css, base.css, sections.css
│  ├─ data/                  schedule.js, plans.js
│  ├─ ui/                    schedule.js, trialForm.js, validateTrialForm.js, menu.js
│  └─ three/                 stage.js, layout.js, states.js, explode.js, scroll.js
├─ tests/                    *.test.js
└─ .github/workflows/deploy.yml
```

## 5. Gözden kaçabilecek durumlar

Bunların kontrolü ilgili görevin içinde yer alır.

1. GLB yüklenemez ya da yavaş gelir: hero görseli yerinde kalır, sayfa boş görünmez (Görev 5).
2. Ekran döndürülür ya da pencere boyutu değişir: dumbbell doğru yerde kalır (Görev 5).
3. Sayfa ortasında yenileme veya menüden atlama: dumbbell o bölümün pozunda açılır (Görev 6).
4. Telefon `+90` ile ya da boşluklu yazılır: kabul edilir (Görev 3).
5. GitHub Pages alt klasöründe dosya yolu kırılır: tüm yollar `import.meta.env.BASE_URL` ile kurulur (Görev 5, 7).

---

## Görev 1: Proje iskeleti ve statik sayfa

**Dosyalar:** `package.json`, `vite.config.js`, `.gitignore`, `index.html`, `src/main.js`, `src/styles/*`
**Sonraki görevlere verdiği:** Bölüm kimlikleri `hero`, `yaklasim`, `programlar`, `ders-saatleri`, `uyelik`, `ucretsiz-dene`, `iletisim`. 3D yer tutucuları `data-stage="hero"`, `"exploded"`, `"rest"`.

- [x] `node --version` ve `git --version` çalıştır. Node, kurulan Vite sürümünün istediği sürümden eskiyse dur ve kullanıcıya söyle.
- [x] Bu klasörde `git init`. Vite (sade JavaScript), `three`, `gsap`, `@fontsource/barlow-condensed`, `@fontsource/instrument-sans`, geliştirme bağımlılığı olarak `vitest` kur. Klasördeki `plan.md` ve `design/` silinmeyecek.
- [x] `npm run dev`, `build`, `preview`, `test` komutlarını tanımla. `.gitignore`: `node_modules`, `dist`, `.env*`, `*.blend1`.
- [x] `tokens.css` içine DESIGN.md'deki renk, yazı ve boşluk değerlerini CSS değişkeni olarak yaz.
- [x] Sekiz bölümü semantik HTML ile kur. Metinleri `design/stitch-html/masaustu.html` dosyasından al, Bölüm 3'teki düzeltmeleri uygula. Dumbbell alanlarına geçici olarak `design/dumbbell-referans/` görsellerini koy.
- [x] Mobil menü: `aria-expanded` güncellenir, Escape kapatır, odak menü düğmesine döner.
- [x] Katman sırası: bölüm zeminleri altta, büyük başlıklar `z-index: 1`, 3D tuval `z-index: 2`, metin/düğme/kart `z-index: 3`. Bölümlere `z-index`, `transform` ya da `opacity` verme; yeni katman bağlamı oluşur ve sıra bozulur.
- [x] Kontrol: 320, 390, 768, 1440px genişliklerde ekran görüntüsü al. Yatay kayma yok, Ç/İ çarpışması yok, tüm bağlantılara Tab ile ulaşılıyor.
- [x] Commit: `feat: statik sayfa yapısı`

## Görev 2: Ders programı ve üyelik

**Dosyalar:** `src/data/schedule.js`, `src/data/plans.js`, `src/ui/schedule.js`, `tests/schedule.test.js`
**Sonraki görevlere verdiği:** `getClassesByDay(day) -> Class[]`; `Class = { id, day, time, program, isFull }`. Seçimde `document` üzerinde `class:selected` olayı, `detail` içinde `Class`.

Ders verisi (tek kaynak, masaüstü ve mobil aynısını kullanır):

| Gün | 1. ders | 2. ders | 3. ders |
|---|---|---|---|
| Pzt | 08:00 Temel | 18:30 Kuvvet | 20:00 Performans (dolu) |
| Sal | 09:00 Kuvvet | 18:30 Temel (dolu) | 20:00 Performans |
| Çar | 08:00 Temel | 18:30 Kuvvet | 20:00 Performans |
| Per | 09:00 Kuvvet (dolu) | 18:30 Temel | 20:00 Performans |
| Cum | 08:00 Temel | 18:30 Kuvvet | 19:30 Performans (dolu) |
| Cmt | 10:00 Temel | 12:00 Kuvvet | 14:00 Performans |

- [x] Önce testleri yaz, kırmızı olduklarını gör:

```js
expect(getClassesByDay('Pzt').map(c => c.time)).toEqual(['08:00', '18:30', '20:00']);
expect(getClassesByDay('Sal')[1].isFull).toBe(true);
expect(getClassesByDay('Paz')).toEqual([]);
```

- [x] Fonksiyonu yaz, `npm test` yeşil olsun.
- [x] Arayüz: müsait dersler `<button aria-pressed>`, dolu dersler düğme değil. Aynı anda tek ders seçilir. Mobilde gün seçici, ilk açılışta Pzt.
- [x] Üyelik fiyatları `plans.js` içinde. Örnek: Aylık ₺1.900, 6 Aylık ₺9.900, Yıllık ₺16.900. Bölümün altına "Fiyatlar örnektir." yaz.
- [x] Commit: `feat: ders programı ve üyelik planları`

## Görev 3: Deneme formu

**Dosyalar:** `src/ui/validateTrialForm.js`, `src/ui/trialSelection.js`, `src/ui/trialForm.js`, `tests/validateTrialForm.test.js`, `tests/trialSelection.test.js`
**Kullandığı:** `class:selected` olayı.
**İmza:** `validateTrialForm({ name, phone, program, consent }) -> { [alan]: mesaj }`. Hata yoksa `{}`.

- [x] Önce testleri yaz (`valid`: `name: 'Ayşe Yılmaz'`, `phone: '0532 123 45 67'`, `program: 'temel'`, `consent: true`):

```js
expect(validateTrialForm(valid)).toEqual({});
expect(validateTrialForm({ ...valid, phone: '+90 532 123 45 67' })).toEqual({});
expect(validateTrialForm({ ...valid, phone: '5321234567' })).toEqual({});
expect(validateTrialForm({ ...valid, phone: '' }).phone).toBe('Telefon numarası eksik');
expect(validateTrialForm({ ...valid, phone: '0212 123 45 67' }).phone)
  .toBe('Telefon numarası 05XX XXX XX XX biçiminde olmalı');
expect(validateTrialForm({ ...valid, name: '   ' }).name).toBe('Ad soyad eksik');
expect(validateTrialForm({ ...valid, consent: false }).consent)
  .toBe('Aydınlatma metnini okuduğunu işaretlemelisin');
```

- [x] Telefon kuralı: yalnızca rakam, boşluk, `+`, `-`, nokta ve parantez kabul edilir. Rakam dışını sil, sonra `/^(90|0)?5\d{9}$/`.
- [x] Gönderince hatalar ilgili alanın altında çıkar (`aria-invalid`, `aria-describedby`), odak ilk hatalı alana gider.
- [x] Ders seçilince form "Seçilen ders: Pzt 18:30, Kuvvet" satırını gösterir ve Program alanını doldurur. Program satırına tıklamak da Program alanını doldurur.
- [x] Seçili derse tekrar tıklanınca seçim kalkar (`class:selected`, `detail: null`), formdaki "Seçilen ders" satırı silinir.
- [x] Program alanı seçili dersten farklı bir programa çevrilirse ders seçimi kalkar. Formda ders ve program hiçbir zaman çelişmez.
- [x] "Planı seç" formda "Seçilen plan: 6 Aylık" satırını gösterir (`plan:selected` olayı). Başka plan seçilince satır güncellenir.
- [x] Başarı mesajı ekran okuyucuya da duyurulur (`role="status"`). Mesajdan sonra form temizlenir, ders ve plan seçimleri sıfırlanır.
- [x] Başarı mesajı: "Bu bir demo. Bilgilerin gönderilmedi ve kaydedilmedi." Form hiçbir yere istek atmaz, `localStorage` kullanmaz.
- [x] Aydınlatma metni `<details>` içinde, sitenin demo olduğunu ve veri toplamadığını söyler.
- [x] Commit: `feat: deneme formu ve doğrulama`

## Görev 4: Blender modeli

**Dosyalar:** `blender/*.py`, `public/models/dumbbell.glb`, `public/renders/*.webp`
**Sonraki görevlere verdiği:** GLB düğüm adları: `handle`, `plate_5_L`, `plate_5_R`, `plate_2_5_L`, `plate_2_5_R`, `plate_1_25_L`, `plate_1_25_R`, `collar_L`, `collar_R`.

Ölçüler (Blender'da 1 birim = 1 metre, sap X ekseninde, merkez 0,0,0, `L` = eksi X):

| Parça | Çap | Kalınlık / boy | Merkezin X uzaklığı |
|---|---|---|---|
| Tutma yeri (tırtıklı) | 30 mm | 130 mm | 0 |
| İç durdurucu (sapa dahil) | 45 mm | 10 mm | 70 mm |
| Vidalı uç (sapa dahil) | 25 mm | uçtan uca 360 mm | |
| `plate_5` | 210 mm | 30 mm | 90 mm |
| `plate_2_5` | 175 mm | 25 mm | 117,5 mm |
| `plate_1_25` | 140 mm | 20 mm | 140 mm |
| `collar` (yıldız kilit) | 55 mm | 20 mm | 160 mm |

Neon halka: yalnızca `plate_5`'in dış yüzünde, yarıçapı 96 mm, genişliği 3 mm. Küçük plakalar takılıyken de görünür, bu yüzden bir, iki ve üç plakalı hâllerin hepsinde vardır.

- [x] `blender --version` çalıştır. Komut yoksa kurulu Blender'ın tam yolunu bul ya da kullanıcıya sor. Blender bağlantısı (MCP) varsa ara kontroller için kullanılabilir, ama kaynak her zaman bu Python dosyalarıdır.
- [x] `build_dumbbell.py`: parçaları tabloya göre kur. Tüm dış kenarlara 1,5-3 mm pah (bevel) ver, çünkü siyah kenarlar ışığı bununla yakalar. Plakalarda dış dudak, içe göçük yüz ve çelik göbek olsun. Vida dişi geometri, tutma yerinin tırtığı normal map olsun.
- [x] Malzemeler: kauçuk (`#080808` civarı, metallic 0, roughness 0.50-0.56, lekesiz), çelik (metallic 1, roughness 0.25-0.35), neon (`#C9F23A`, ışıma yok).
- [x] **Texture bake:** Blender'ın prosedürel malzemeleri GLB'ye aktarılmaz. Roughness ve normal haritalarını 1024px olarak bake et, malzemeye görsel olarak bağla.
- [x] Deneme render'ı al ve `design/dumbbell-referans/parcali.jpg` ile yan yana göster. **Kullanıcı onaylamadan devam etme.** Oyuncak ya da plastik görünüyorsa sırayla pah, roughness ve ışığı düzelt.
- [x] `export_glb.py`: transform'ları uygula, GLB üret. Dosya 1,5 MB'ı aşarsa `gltf-transform` ile sıkıştır; seçilen sıkıştırmanın yükleyicisini Görev 5'te ekle.
- [x] `render_stills.py` (Cycles, saydam zemin): `hero`, `exploded`, `rest` (kauçuk zeminli), `plate-front` (simetrik ışık, çünkü sayfada dönecek), `load-1`, `load-2`, `load-3`. WebP'ye çevir.
- [x] Üç yük görselinde kamera, ışık ve ölçek birebir aynı olsun. `load-1` yalnızca `plate_5`; `load-2` ona `plate_2_5`; `load-3` ona `plate_1_25` ekler. Kilitler son plakaya dayanır.
- [x] Sayfadaki tüm geçici Stitch görsellerini bu render'larla değiştir.
- [x] Commit: `feat: dumbbell modeli ve render'lar`

## Görev 5: Canlı 3D sahne

**Dosyalar:** `src/three/layout.js`, `states.js`, `explode.js`, `stage.js`, `tests/three.test.js`
**İmzalar:**
- `rectToWorld(rect, viewport, { fovDeg, distance }) -> { x, y, width }`
- `interpolateState(from, to, t) -> State`; `State = { x, y, scale, rotX, rotY, rotZ, explode, opacity }`, açılar derece
- `partOffsetX(partName, explode) -> number` (metre)
- `partFanDeg(partName, explode) -> number` (parçanın kendi merkezinde, dikey eksendeki dönüşü)
- `createStage(canvas) -> Promise<{ setState(state), resize(), dispose() }>`

- [x] Önce testleri yaz:

```js
expect(rectToWorld({ left: 0, top: 0, width: 500, height: 500 },
  { width: 1000, height: 500 }, { fovDeg: 90, distance: 1 }))
  .toEqual({ x: expect.closeTo(-1), y: expect.closeTo(0), width: expect.closeTo(2) });
expect(interpolateState(a, b, 0)).toEqual(a);
expect(interpolateState(a, b, 1)).toEqual(b);
expect(interpolateState(a, b, 1.5)).toEqual(b);          // t, 0-1 arasına sıkıştırılır
expect(partOffsetX('handle', 1)).toBe(0);
expect(partOffsetX('plate_5_R', 1)).toBeCloseTo(0.154);
expect(partOffsetX('plate_5_L', 1)).toBeCloseTo(-0.154);
expect(partOffsetX('collar_R', 0)).toBe(0);
expect(partFanDeg('handle', 1)).toBe(0);
expect(partFanDeg('plate_5_R', 1)).toBe(-partFanDeg('plate_5_L', 1));
```

- [x] Tam açılmış hâlde kayma (metre): `plate_5` 0.154, `plate_2_5` 0.2185, `plate_1_25` 0.274, `collar` 0.313. Toplam genişlik kapalıyken 0.36, açıkken yaklaşık 0.98. Tam açıkken plaka ve kilitler 24 derece döner; iki yanın neon dış yüzü kameraya bakar (yönler `blender/render_previews.py` ile aynı).
- [x] `stage.js`: saydam zemin, `NeutralToneMapping` (render'larla aynı; ACES neon rengi soldurur), sRGB. Işık, tek bir ortam haritasından gelir: panel yerleri ve parlaklıkları `design/3d-referans/isik-denemesi.html` içinde, beklenen görünüm aynı klasördeki `canli-3d-denemesi.png`. Modelin dönüş sırası `ZXY` (varsayılan sıra yanlış poz verir).
- [x] Bu görevde yalnızca hero canlıdır; parçalı ve form bölümlerinde render'lar kalır, geçişler Görev 6'dadır. Tuval, `data-stage="hero"` kutusunu sayfa kayarken de izler.
- [x] Three.js'i dinamik `import()` ile, ilk görüntü çizildikten sonra yükle. Hazır olunca hero görselini 200 ms'de gizle, tuvali göster.
- [x] Piksel oranı üst sınırı masaüstünde 2, mobilde 1.5. Sürekli çizim yok: yalnızca durum değişince çiz.
- [x] Hareket azaltma açıksa ya da WebGL yoksa `stage.js` hiç yüklenmez. Yükleme hata verirse render'lar yerinde kalır ve konsola anlamlı bir uyarı yazılır.
- [x] Kontrol: GLB adını geçici olarak boz, sayfa hâlâ eksiksiz görünmeli. Pencereyi 1440'tan 390'a daralt, dumbbell yerinde kalmalı.
- [x] Commit: `feat: canlı 3D dumbbell sahnesi`

## Görev 5b: Canlı modelde gölge

Canlı modelde parçalar birbirini karartmadığı için plakalar düz görünüyor. Beklenen sonuç: `design/3d-referans/golge-denemesi.png` (sol: render, orta: önce, sağ: sonra). Yöntem referansı: `design/3d-referans/golge_hesabi.py`.

- [x] `export_glb.py`: her köşe için açıklık değerini (0 kapalı, 1 açık) iki kez hesapla, ikinci UV kanalına yaz: `u` = birleşik dumbbell içinde, `v` = parça tek başınayken. 48 ışın, en fazla 0,35 m.
- [x] `stage.js`: `aoMap` olarak soldan sağa 0-1 giden küçük bir geçiş dokusu kullan (`channel = 1`). Dokunun matrisi parçalanmaya göre iki değer arasında geçer: `u' = (1 - explode) * u + explode * v`. Böylece parçalar ayrılınca aradaki gölge de kalkar.
- [x] `environmentIntensity` 0.7 yerine 1.0.
- [x] GLB yine en fazla 1,5 MB. Aşarsa yalnızca normal ve UV verisini küçült, konum verisine dokunma; parça merkezleri kaymasın.
- [x] Commit: `feat: canlı modelde gölge`

## Görev 6: Scroll animasyonu

**Dosyalar:** `src/three/scroll.js`, `src/styles/sections.css`
**Kullandığı:** `createStage`, `interpolateState`, `rectToWorld`.

| Bölüm | Ne olur | Nasıl |
|---|---|---|
| Hero | Dumbbell çapraz durur (rotZ -25, rotY 20), fareyle en fazla 4 derece eğilir | Canlı 3D |
| Yaklaşım | 250vh yükseklik, içi `sticky`. İlk %60'ta düzleşip parçalanır, sonra etiketler gelir, son %20'de sabit kalır | Canlı 3D |
| Programlar | Canlı dumbbell söner. Plakalar sıraya sağdan yuvarlanarak girer | Render + CSS |
| Ders saatleri | Plaka sağ kenardan scroll ile yuvarlanır, tabloya değmez | Render + CSS |
| Üyelik | Üç dumbbell, soldan sağa kısa aralıkla yerine oturur | Render + CSS |
| Deneme formu | Dumbbell birleşik iner, zemine oturur ve durur. Sekme yok, ağır hissettirir | Canlı 3D |

- [x] Işık, parçalanma boyunca yumuşak geçsin. `stage.js` şu an `explode` 0.5 olunca ortam haritasını bir anda değiştiriyor; bu ekranda ani parlama yapar.
- [x] Durumları GSAP ScrollTrigger ile `scrub: 0.5` kullanarak bağla. Scroll'u ele geçirme; hız her zaman kullanıcıda kalır.
- [x] Etiket çizgilerinin ucunu parçanın ekrandaki konumundan hesapla: "Teknik" `handle`, "Yük" `plate_5_L`, "Güvenlik" `collar_R`.
- [x] Mobilde parçalı görünüm dikeydir (rotZ -90: hero'nun eğimiyle aynı yöne döner, etiketler HTML sırasıyla okunur), etiketler sırayla sağa ve sola dizilir.
- [x] Parçalı bölüm bitmeden metin gizli kalıyorsa klavye ve ekran okuyucu yine de okuyabilmeli: `visibility: hidden` ya da `display: none` kullanma.
- [x] Kontrol: sayfanın ortasında yenile, menüden "Üyelik"e atla, hızlıca başa dön. Dumbbell her seferinde doğru pozda olmalı.
- [x] Kontrol: hareket azaltma açıkken aynı içerik animasyonsuz okunmalı.
- [x] Kullanıcıya ekran kaydı ya da kare kare görüntü göster, zamanlama için onay al.
- [x] Commit: `feat: scroll animasyonları`

## Görev 7: Son kontrol ve yayın

**Dosyalar:** `README.md`, `.github/workflows/deploy.yml`

- [x] `npm test` ve `npm run build` hatasız. Bölüm 2'deki dosya bütçesini ölç ve raporla.
- [x] `npm run preview` üzerinde Lighthouse mobil: dört puan da en az 90. Değilse nedenini yaz ve düzelt.
- [x] Yalnızca klavyeyle: menü, ders seçimi, plan seçimi, form gönderimi.
- [x] README: ne olduğu, ekran görüntüsü ya da GIF, canlı adres, kurulum, testler, teknolojiler, Blender dosyalarının nasıl çalıştırıldığı, tasarımın Stitch'te başladığı ve kodun Claude Code ile yazıldığı.
- [x] Kullanıcıdan onay al, GitHub reposunu aç. `main`'e push'ta test, build ve Pages yayını yapan workflow'u ekle.
- [x] Canlı adreste kontrol: model ve görseller 404 vermiyor, gerçek bir telefonda animasyon takılmıyor. Telefonu kullanıcı dener.
- [x] Commit: `chore: README ve yayın ayarları`

## Yayından sonra: kullanıcı geri bildirimi

Önceki kararlarla çelişirse bu bölüm geçerlidir.

- Geniş ama basık ekranda hero'nun dumbbell'ı, sağda kalan boşluğun yarısı kadar sağa kayar.
- Üst menü yazıları lime. Üst menüdeki "Ücretsiz dene" yalnızca lime çerçeveli; sayfadaki ana düğmeler dolu lime kalır.
- Programlar'daki üç plaka tek harekete bağlıdır, birlikte gelir.
- Ders saatlerinin zemini daha sakin bir lime: `#B2D633`. Durum etiketleri büyüdü.
- Üyelik dumbbell'ları sayfa kaydıkça yatar, üstüne gelince kalkar.
- Form alanlarının kenarlığı lime. Odakta ayrıca dış çerçeve, hatada açık renk kenarlık ve ikon vardır.
- Footer: lime başlıklar, sağ kenarda kaynak kodu düğmesi, yukarıdan aşağıya beyazdan lime'a geçen marka yazısı, sağ altta "Yukarı çık" bağlantısı: ağırlık plakası biçiminde düğme, göbeğinde lime daire ve ok; üstüne gelince plaka döner. Kurgusal proje notu kaldırıldı.
- Hero'da tek düğme vardır: dolu lime "Programları gör". "Ücretsiz dene" üst menüdedir ve sayfa boyunca görünür.
- Siyah kauçukta pütür ve hafif toz, metalde fırça izi ve aşınma dokusu vardır. Önden görünen plakalarda (Programlar, Ders Saatleri) doku daha sakindir.
- Programlar'daki plakalar daha uzun kaydırmada yuvarlanır (0,8 ekran boyu).
- Ücretsiz dene'de dumbbell ince, süngerimsi, lime benekli bir mata iner. Zemin matın önünde de aydınlıktır, mat havada durur gibi görünmemelidir.

## Gezilebilir site

Önceki kararlarla çelişirse bu bölüm geçerlidir.

- Site altı sayfadır: ana sayfa, `programlar/temel/`, `programlar/kuvvet/`, `programlar/performans/`, `uyelik/` ve `hakkimizda/`. Canlı 3D yalnızca ana sayfadadır.
- Üst menü, footer ve sayfa içerikleri `templates/` klasöründedir. Küçük bir Vite eklentisi bunları derlemede HTML'e yazar: ortak parçalar tek yerde durur, sayfalar JavaScript olmadan da okunur.
- Program sayfaları masaüstünde tek ekrana sığar, footer'ları yoktur.
- Üst menüde beş bağlantı vardır. 1024 pikselden dar ekranda yan yana sığmadıkları için menü düğmesi kullanılır.
- Hakkımızda'nın başlığı sitenin adıdır: SHADOW AND BONES. İsmin hikâyesi üç adımdır; plaka ekranda kalır, dönüşü ve gölgesi kaydırmaya bağlıdır. Hareket azaltma açıksa yarısı gölgede, sabit durur.
- Hakkımızda'da ekip ya da antrenör bölümü yoktur, uydurma bilgi yazılmaz.
- Menüden gidilen bölümler masaüstünde ekrana tam oturur.
- Program satırları kendi sayfasına gider. Program sayfalarında üç program aynı sırada durur, bulunulan program bağlantı değildir.
- Ana sayfada derse tıklamak dersi hemen seçmez, ders panelini açar. "Bu dersi dene" seçer ve forma götürür; seçili derste onun yerine "Seçimi kaldır" vardır.
- Adreste yalnızca kimlik taşınır: `?program=` ve `?plan=`. İlki okununca silinir. Ad ve telefon hiçbir zaman adrese yazılmaz.
- "Planı seç" forma değil üyelik sayfasına gider. Deneme formu yalnızca deneme dersi içindir.
- Üyelik başlangıcı bugünle birlikte 30 gün içinden seçilir, pazarlar hariç. Bitiş, son ayın aynı günüdür; o gün yoksa ayın son günüdür. Hesaplar yerel güne göredir, `toISOString` kullanılmaz.
- Kart ya da ödeme alanı ve kayıt numarası yoktur.
