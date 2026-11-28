// Sabit değerler tek yerde: kırılım noktası, scrub yumuşaklığı ve animasyon ölçüleri.
// Renk ve fontlar burada değil, src/styles/tokens.css içinde.

// tokens.css içindeki "768px" notuyla aynı olmalı
export const BREAKPOINT_MD = 768;

// gsap.matchMedia() koşulları
export const MEDIA = {
  desktop: `(min-width: ${BREAKPOINT_MD}px) and (prefers-reduced-motion: no-preference)`,
  mobile: `(max-width: ${BREAKPOINT_MD - 1}px) and (prefers-reduced-motion: no-preference)`,
  reduce: '(prefers-reduced-motion: reduce)',
};

// scrub: true = kaydırmaya birebir bağlı; sayı = o kadar saniyede yetişir (yumuşak)
export const SCRUB = 0.6;

export const HERO = {
  bgShift: 18, // arka plan yPercent (aşağı kayar → daha yavaş görünür)
  athleteShift: -22, // sporcu yPercent (yukarı kayar → daha hızlı görünür)
  charStagger: 0.05, // harfler arası gecikme (timeline birimi)
  charDuration: 0.4, // tek harfin kayboluş süresi (timeline birimi)
};

export const PHILOSOPHY = {
  pinLength: '+=220%', // pin süresi: ekran yüksekliğinin %220'si kadar kaydırma
  bgScale: 1.15,
  dimOpacity: 0.15,
};

export const PROGRAMS = {
  // Kart içi görselin yatay kayması (xPercent, ±). Görsel kartın %120'si
  // genişliğinde olduğu için ±7 güvenli; daha büyüğü kenar boşluğu gösterir.
  innerShift: 7,
};

export const STEPS = {
  scaleTo: 0.9, // üstüne yeni kart binince alttakinin ölçeği
  fadeTo: 0.5, // ve görünür opaklığı (karartma katmanıyla, bkz. steps.js)
};

// Ekrana girince bir kez oynayan "reveal" efektlerinin ortak değerleri
export const REVEAL = {
  rise: 50, // kartın aşağıdan yükseldiği mesafe (px)
  duration: 0.9,
  stagger: 0.12, // kartlar arası gecikme (saniye)
  ease: 'power3.out',
  start: 'top 85%', // kart ekranın %85'ine geldiğinde başlar
};

// Antrenör kartları biraz daha uzun ve ağır yükselir (fotoğraf açılımıyla birlikte)
export const COACHES = { ...REVEAL, rise: 60, duration: 1.1, stagger: 0.15 };

export const MEMBERSHIP = { ...REVEAL };

export const LENIS = {
  lerp: 0.1, // 0-1: küçüldükçe daha yumuşak/yavaş
};
