# SHADOW AND BONES GYM

Kurgusal bir spor salonu için hazırlanmış, Türkçe bir portfolyo projesi. Ziyaretçi programları inceler, ders saatlerinden birini seçip ücretsiz deneme formunu doldurur ya da bir üyelik planının adımlarını tamamlar. Ana sayfada 3D dumbbell ona eşlik eder.

**Canlı site:** https://demiraloznur.github.io/shadow-and-bones-gym/

![Sayfa kaydırıldıkça dumbbell'ın parçalarına ayrılması ve formun yanında yere inmesi](docs/gorseller/animasyon.gif)

| Açılış | Parçalı görünüm |
|---|---|
| ![Açılış: başlığın yanında duran dumbbell](docs/gorseller/hero.jpg) | ![Parçalı görünüm: kilitler, plakalar ve sap, etiketleriyle](docs/gorseller/parcali.jpg) |

| Program sayfası | Üyelik adımları |
|---|---|
| ![Kuvvet programı: üç plaka, örnek antrenman ve deneme düğmesi](docs/gorseller/program.jpg) | ![Üyelik: yıllık plan seçili, aylık karşılığı ve kazancı görünüyor](docs/gorseller/uyelik.jpg) |

| Hakkımızda: başlangıç | Hakkımızda: hikâyenin sonu |
|---|---|
| ![Hakkımızda: SHADOW AND BONES başlığı ve neredeyse karanlıkta duran plaka](docs/gorseller/hakkimizda.jpg) | ![Hakkımızda: son adımda yarısı ışıkta, yarısı gölgede duran plaka](docs/gorseller/hakkimizda-son.jpg) |

Telefon boyunda:

| Ana sayfa | Program | Üyelik | Hakkımızda |
|---|---|---|---|
| ![Telefon boyunda ana sayfa](docs/gorseller/telefon-ana.jpg) | ![Telefon boyunda Kuvvet programı](docs/gorseller/telefon-program.jpg) | ![Telefon boyunda üyelik planı seçimi](docs/gorseller/telefon-uyelik.jpg) | ![Telefon boyunda Hakkımızda: aydınlanmış plaka ve ikinci adım](docs/gorseller/telefon-hakkimizda.jpg) |

## Özellikler

- **Canlı 3D dumbbell:** Kaydırdıkça düzleşir, parçalarına ayrılır, formun yanında yeniden iner. Sayfa kendi hızında kayar, geri kaydırınca aynı yoldan döner.
- **Program sayfaları:** Açılışta üç basamak plaka ve örnek antrenman birlikte durur, plakaya tıklayınca o programa geçilir. Düğme, deneme formunu o program seçili açar.
- **Üyelik adımları:** Plan, bilgiler ve onay. Fiyat karşılığı, kazanç ve bitiş günü hesaplanır. Başlangıç için Bugün, Yarın ve Pazartesi hazırdır, başka gün takvimden seçilir. Tarayıcının geri düğmesi adımlar arasında çalışır.
- **Hakkımızda:** İsmin hikâyesi üç adımda anlatılır. Kaydırdıkça plaka döner, karanlıktan ışığa çıkar ve sonunda yarısı gölgede kalır. Altında siteyi yapan kişi ve bağlantıları vardır.
- **Bilgi toplamaz:** Formlar Türkçe hata mesajlarıyla doğrulanır, ama hiçbir şey gönderilmez ve saklanmaz. Ad ve telefon adrese yazılmaz.
- **3D olmadan da eksiksiz:** WebGL yoksa, model yüklenemezse ya da hareket azaltma açıksa aynı modelden çizilmiş hazır görseller kalır.
- **Klavyeyle kullanım:** Menü, ders paneli, üyelik adımları ve form klavyeyle tamamlanabilir.

<details>
<summary>Diğer ayrıntılar</summary>

- **Her ekrana göre yerleşim:** Modelin yeri HTML'deki kutulardan hesaplanır. Dar ekranda parçalı görünüm dikey durur.
- **Yuvarlanan plakalar:** Plakalar aldıkları yol kadar döner, kayıyormuş gibi görünmez.
- **Ders paneli:** Ana sayfada derse tıklayınca tarayıcının kendi `<dialog>` penceresi açılır. Escape ya da dışarı tıklamak kapatır, odak derse döner.
- **Kaldığın yere dönüş:** Başka sayfadan geri gelince ana sayfa aynı yerde, dumbbell aynı pozda açılır.
- **Sayfa geçişleri:** Destekleyen tarayıcılarda yeni sayfa hazır olana kadar eskisi ekranda kalır, yazılar yerinden oynamaz.

</details>

## Öne çıkan kararlar

- **Hazır kareler yerine canlı 3D:** Parçalar ayrı ayrı hareket edebiliyor ve fareye tepki veriyor. Açıyı değiştirmek için her şeyi yeniden çizmek gerekmiyor.
- **Her yerde aynı dumbbell:** Sabit görseller de aynı Blender modelinden çizildi. İlk tasarımda her bölümde farklı bir dumbbell vardı.
- **Framework yok:** Altı sayfalık, sunucusuz bir site için React fazladan karmaşıklık olurdu.
- **Ortak parçalar derlemede yazılıyor:** Üst menü, footer ve içerikler tek yerde duruyor. Küçük bir Vite eklentisi bunları sayfalara ekliyor, böylece programlar ve fiyatlar JavaScript olmadan da görünüyor.

Diğer kararlar ve elenen seçenekler [uygulama planında](docs/plan.md).

## Teknolojiler

- [Vite](https://vite.dev), sade JavaScript (ES modülleri) ve CSS
- [Three.js](https://threejs.org) ve [GSAP ScrollTrigger](https://gsap.com/scrolltrigger/)
- [Vitest](https://vitest.dev)
- [Blender](https://www.blender.org) ve Python (model, dokular, sabit görseller)
- GitHub Actions ve GitHub Pages

## Kurulum

Node.js 22.12 ya da üstü gerekir.

```bash
git clone https://github.com/demiraloznur/shadow-and-bones-gym.git
cd shadow-and-bones-gym
npm install
npm run dev
```

Terminalde yazan adresi aç (genelde http://localhost:5173/shadow-and-bones-gym/).

Yayın sürümünü denemek için:

```bash
npm run build
npm run preview
```

## Testler

```bash
npm test
```

Testler sayfayı bilmeyen hesap ve veri fonksiyonlarını dener: 3D yerleşim, parçalanma, kaydırma zamanlaması, yuvarlanma ve düşüş, ders programı, fiyat ve kazanç, üyelik günleri, adresteki seçimler, menüde bulunulan bölüm, form doğrulama ve derlemede yazılan sayfa parçaları. `main` dalına her push'ta [GitHub Actions](.github/workflows/deploy.yml) testleri çalıştırır; testler geçerse siteyi yayınlar.

## Klasör yapısı

```text
├─ index.html            ana sayfa
├─ programlar/           üç program sayfası
├─ uyelik/               üyelik sayfası
├─ hakkimizda/           Hakkımızda sayfası
├─ templates/            sayfalara derlemede yazılan parçalar: üst menü, footer, program, plan ve Hakkımızda içerikleri
├─ src/
│  ├─ main.js            ana sayfanın modüllerini başlatır
│  ├─ page.js            program sayfalarınınkini
│  ├─ about.js           Hakkımızda sayfasınınkini
│  ├─ membership.js      üyelik sayfasınınkini
│  ├─ data/              programlar, ders programı ve planlar
│  ├─ ui/                menü, ders programı ve paneli, üyelik adımları, form
│  ├─ three/             canlı 3D sahne, ışık, pozlar, kaydırma
│  ├─ motion/            plaka ve dumbbell görsellerinin kaydırma hareketleri
│  └─ styles/
├─ public/               3D model, hazır görseller, favicon
├─ blender/              modeli ve görselleri üreten Python dosyaları
├─ tests/
├─ design/               Stitch tasarımı ve referanslar (siteye dahil değil)
└─ docs/                 uygulama planı ve README görselleri
```

## Blender dosyalarını çalıştırma

Siteyi çalıştırmak için Blender gerekmez; üretilen dosyalar `public/` içinde hazırdır. Modeli değiştirmek istersen Blender 5.3 ile, proje klasöründe sırayla:

```bash
# 1. Modeli kurar, blender/dumbbell.blend olarak kaydeder
blender --background --factory-startup --python blender/build_dumbbell.py

# 2. Ölçüleri denetler
blender --background blender/dumbbell.blend --python-exit-code 1 --python blender/check_model.py

# 3. Site için public/models/dumbbell.glb dosyasını üretir ve denetler
blender --background --factory-startup --python blender/export_glb.py
blender --background --factory-startup --python-exit-code 1 --python blender/check_glb.py

# 4. public/renders/ içindeki hazır görselleri çizer (yavaştır)
blender --background --factory-startup --python blender/render_stills.py -- --engine cycles --samples 128 --scale 100
```

`blender` komutu bulunamazsa yerine Blender programının tam yolunu yaz.

## Nasıl yapıldı

- İlk tasarım Google Stitch'te yapıldı. Ekranlar `design/` klasöründe duruyor.
- Kod ve Blender script'leri Claude Code ile yazıldı.
- Yönlendirme, kararlar ve onaylar bana ait. İş, [uygulama planındaki](docs/plan.md) görevlere bölündü. Ara kontrollerde ve düzeltme önerilerinde de yapay zekâdan yararlandım.

## Bilinen sınırlar

- Deneme formu ve üyelik örnektir: yazılanlar hiçbir yere gönderilmez ve kaydedilmez, ödeme alınmaz. Üyelik sayfası yenilenince ilk adıma dönülür.
- Spor salonu, fiyatlar, ders programı ve adres kurgusaldır.
- Bilgisayarda yalnızca Windows'ta, Chrome ile denendi; Edge'de sadece parçalı görünüme bakıldı. Telefon boyutları tarayıcıda taklit edildi, canlı sitenin önceki bir sürümü gerçek bir telefonda da denendi, son sürüm denenmedi. Safari, Firefox ve ekran okuyucu ayrıca denenmedi.
- JavaScript kapalıysa ana sayfadaki ders programı görünmez, üyelik adımları ve form çalışmaz, 1024 pikselden dar ekranda menü açılmaz. Program sayfaları, Hakkımızda ve fiyatlar görünür.

## In English

A website for a fictional gym, built around a 3D adjustable dumbbell that comes apart as you scroll. Program pages, a lesson panel and a three-step membership flow run entirely in the browser: nothing is sent or stored. It uses plain JavaScript, Three.js and GSAP ScrollTrigger, and the dumbbell is modelled with Blender Python scripts. The site is in Turkish and stays complete without WebGL, and with reduced motion turned on.
