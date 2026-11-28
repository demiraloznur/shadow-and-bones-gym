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

- **Lenis ile ScrollTrigger'ı senkronlamak:** Lenis'i kendi döngüsünde bırakınca yumuşak kaydırma ile scrub animasyonları arasında küçük kaymalar oluyordu. Lenis'i `gsap.ticker`'a bağlayınca ikisi aynı karede hesaplanmaya başladı.
- **`gsap.matchMedia()` ile responsive animasyon:** Masaüstü, mobil ve reduced-motion için üç ayrı bağlam kurdum. Pencereyi daralttığımda ya da sistem ayarını değiştirdiğimde her şeyin kendiliğinden geri alınması, temizleme kodunu elle yazmaktan çok daha güvenli oldu.
- **Yatay kaydırma içinde parallax:** Kart içindeki görseli dikey kaydırmaya değil, yatay şeridin hareketine bağlamak için `containerAnimation` kullandım. Kaydırma mesafesini pencere genişliğiyle değil, kaydırma çubuğu hariç görünür alanla ölçmem gerektiğini de son kartın birkaç piksel taşmasından öğrendim.
- **Pin yerine sticky:** Üst üste binen kartlarda üç ayrı pin yerine CSS `position: sticky` kullandım; daha sade ve sağlam çıktı. Alttaki kartı yarı saydam yapınca yazısı üstteki kartın içinden görünüyordu. Bu yüzden kartın kendi opaklığını değil, üstündeki koyu bir katmanın opaklığını değiştirdim.
- **clip-path yerine transform maske:** Antrenör fotoğraflarının "alttan açılma" efektinde dış katmanı yukarı, görseli ters yönde kaydırdım. Görüntü aynı kaldı ama animasyon yalnızca transform ile yapıldı.
- **Fotoğraf üstünde kontrast:** Gözle "okunuyor" demek yetmedi. Başlığın arkasındaki pikselleri ölçtüm, en kötü noktanın 1.7:1'e düştüğünü gördüm ve 4.5:1'i sağlayacak kadar karartma katmanı ekledim.
- **GitHub Pages'e yayın:** Site alt yolda çalıştığı için Vite'ın `base` ayarını yalnızca derlemede kullandım. Yayını da GitHub Actions ile otomatik hale getirdim.

## En çok zorlandığım kısım: Türkçe büyük harf tipografisi

Beni en çok uğraştıran animasyonlar değil, büyük harfli Türkçe başlıklar oldu.

İlk tercihim dar ve iri bir başlık fontuydu (Anton). Ama "GÜÇ" kelimesindeki Ç'nin çengeli alt satırdaki "BURADA"nın içine giriyordu. Daha yumuşak bir fonta (Manrope) geçtim; bu kez çengel uzun ve kıvrık durdu, "DİSİPLİN"deki İ'nin noktasına değdi. Archivo'yu denedim, sonunda sitenin tamamında Instrument Sans'ta karar kıldım. Her seferinde fontları yan yana koyup sadece Ç, Ş ve İ harflerine bakarak karşılaştırdım.

Font değişince asıl sorun ortaya çıktı: "Güç. / Disiplin. / Topluluk." satırlarının arası eşit görünmüyordu. Satır kutularını ölçtüğümde üçü de tam olarak aynı yükseklikteydi (156px). Fark, Ç'nin çengeli ile İ'nin noktalarının yalnızca ilk iki satırın arasına girmesinden kaynaklanıyordu. Matematiksel olarak eşit olan boşluk, gözle eşit görünmüyordu.

Çözüm olarak satır aralığını daralttım ve sadece aksanlı satırın altına küçük bir optik boşluk ekledim (`philosophy__line--optical-gap`). Buradan çıkardığım ders: Türkçe metinle çalışırken font seçimini ve satır aralığını İngilizce örnek metinle değil, Ç, Ş, Ğ ve İ içeren gerçek başlıklarla test etmek gerekiyor.

## Görseller

Fotoğraflar Unsplash ve Pexels'ten alınmıştır. Eksik bir görsel dosyası, aynı oranda koyu gri bir placeholder olarak görünür ve dosya `public/images/` içine aynı adla konunca kendiliğinden yerine geçer.

Hero'da isteğe bağlı bir ön katman desteği var: arka planı kaldırılmış bir sporcu görseli `public/images/hero-athlete.png` olarak eklenirse arka plandan daha hızlı kayan ikinci bir parallax katmanı olur. Dosya yokken hiç gösterilmez.
