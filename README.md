# Shadow and Bones Gym

Hayali bir spor salonu için tek sayfalık, kaydırmayla anlatılan (scroll storytelling) bir tanıtım sitesi.

**Canlı demo:** [demiraloznur.github.io/shadow-and-bones-gym](https://demiraloznur.github.io/shadow-and-bones-gym/)

![Shadow and Bones Gym ana ekranı](docs/screenshot.jpg)

> **Not:** Shadow and Bones Gym hayali bir markadır; bu site bir portfolyo projesidir. Adres, fiyatlar ve antrenör isimleri örnektir. İletişim formu hiçbir veri göndermez.

## Teknolojiler

- **Vanilla HTML / CSS / JavaScript**, framework yok
- **[Vite](https://vite.dev/)**: geliştirme sunucusu ve derleme
- **[GSAP](https://gsap.com/) + ScrollTrigger + SplitText**: kaydırmaya bağlı animasyonlar
- **[Lenis](https://lenis.darkroom.engineering/)**: yumuşak kaydırma (GSAP ticker'ı ile senkron)
- **Instrument Sans**: `@fontsource` ile yerelden sunulan font

## Kurulum

```bash
npm install
npm run dev       # geliştirme sunucusu
npm run build     # dist/ klasörüne üretim derlemesi
npm run preview   # derlenmiş sürümü yerelde önizleme
```

`main` dalına yapılan her push, GitHub Actions ile derlenip GitHub Pages'e otomatik yayınlanır (`.github/workflows/deploy.yml`). Site alt yolda sunulduğu için `vite.config.js` derlemede `base: '/shadow-and-bones-gym/'` kullanır.

## Bölümler ve teknikler

| Bölüm | Efekt | Kullanılan teknik |
|---|---|---|
| Hero | İki katmanlı parallax, harf harf kaybolan başlık | `ScrollTrigger` + `scrub`, farklı `yPercent` değerleri, `SplitText` + `stagger` |
| Felsefe | Sabitlenen bölüm, büyüyen arka plan, sırayla aydınlanan satırlar | `pin`, `timeline` + `scrub`, opaklık crossfade'i |
| Programlar | Dikey kaydırmayla yatay akan kartlar, kart içi parallax | `pin` + `x` tween'i, `containerAnimation` |
| Nasıl başlarsın | Üst üste binen kartlar | CSS `position: sticky` + `scrub` ile ölçek ve karartma katmanı |
| Antrenörler | Sırayla yükselen kartlar, alttan açılan fotoğraflar | `ScrollTrigger.batch` + `once`, transform tabanlı maske |
| Üyelik | Sırayla yükselen fiyat kartları | `ScrollTrigger.batch` + `once` |
| İletişim | Demo form, sabit "Başa dön" butonu | Tarayıcı doğrulaması, `aria-live` mesajı |

Her animasyon dosyasının başında ne yaptığını ve hangi GSAP özelliğini kullandığını anlatan kısa bir Türkçe açıklama var.

## Dosya yapısı

```
index.html              Tüm sayfa işaretlemesi (semantik HTML)
public/images/          Fotoğraflar
src/
  main.js               Başlatma: fontlar, Lenis, gsap.matchMedia bağlamları
  config.js             Sabitler: kırılım noktası, süreler, animasyon değerleri
  animations/           Her bölüm için ayrı animasyon dosyası
  lib/                  Yumuşak kaydırma, görsel kontrolü, form, başa dön butonu
  styles/
    tokens.css          Renk, font ve ölçü değişkenleri (tek kaynak)
    base.css            Sıfırlama, tipografi, buton, odak stilleri
    sections.css        Bölüm düzenleri
```

## Responsive ve erişilebilirlik

- **`gsap.matchMedia()` ile üç durum:** masaüstü, mobil (768px altı) ve `prefers-reduced-motion`.
  - Mobilde sabitleme ve yatay kaydırma kapalı; programlar dikey liste, adımlar normal kartlar olarak görünür.
  - Hareket azaltma açıksa hiçbir animasyon kurulmaz, Lenis başlamaz, içerik statik ve tam görünür kalır.
- **Performans:** Animasyonlar yalnızca `transform` ve `opacity` ile yapılır.
- **Semantik:** `header`, `main`, `section` ve `footer` kullanılır; başlıklar tek `h1` → `h2` → `h3` sırasında ilerler.
- **Klavye:** Sayfa klavyeyle gezilebilir, her öğede görünür odak halkası var ve "İçeriğe geç" linki bulunur.
- **Kontrast:** Görsel üstündeki metinler dahil kontrast en az 4.5:1.
- **Görseller:** Her görselde anlamlı alt metin ve `width`/`height` var; hero dışındakiler `loading="lazy"` ile yüklenir.

## Neler öğrendim

- **Lenis ile ScrollTrigger'ı senkronlamak:** Lenis'i kendi döngüsü yerine `gsap.ticker`'a bağlamak, yumuşak kaydırma ile scrub animasyonlarının aynı karede hesaplanmasını sağladı.
- **`gsap.matchMedia()` ile responsive animasyon:** Masaüstü, mobil ve reduced-motion için ayrı bağlamlar kurmak; pencere daralınca ya da sistem ayarı değişince her şeyin kendiliğinden geri alınması.
- **Yatay kaydırma içinde parallax:** `containerAnimation` ile kart içindeki görseli dikey kaydırmaya değil, yatay şeridin hareketine bağlamak.
- **Pin yerine sticky:** Üst üste binen kartlarda CSS `position: sticky` daha sade ve sağlam çıktı. Kartı yarı saydam yapmak alttaki kartın yazısını gösterdiği için soldurmayı ayrı bir karartma katmanıyla yaptım.
- **clip-path yerine transform maske:** Dış katmanı yukarı, görseli ters yönde kaydırarak aynı "alttan açılma" etkisini yalnızca transform ile elde etmek.
- **Türkçe tipografi:** Büyük harfte Ç/Ş çengelleri ve İ noktaları satırlar arasına girdiği için font seçimini, satır aralığını ve optik boşlukları buna göre ayarlamak.
- **Fotoğraf üstünde kontrast:** Metnin arkasındaki pikselleri ölçüp en kötü noktada 4.5:1'i sağlayacak kadar karartma katmanı eklemek.
- **GitHub Pages'e yayın:** Alt yolda çalışan bir site için Vite `base` ayarı ve GitHub Actions ile otomatik yayın.

## Görseller

Fotoğraflar Unsplash ve Pexels'ten alınmıştır. Eksik bir görsel dosyası, aynı oranda koyu gri bir placeholder olarak görünür ve dosya `public/images/` içine aynı adla konunca kendiliğinden yerine geçer.

Hero'da isteğe bağlı bir ön katman desteği var: arka planı kaldırılmış bir sporcu görseli `public/images/hero-athlete.png` olarak eklenirse arka plandan daha hızlı kayan ikinci bir parallax katmanı olur. Dosya yokken hiç gösterilmez.
