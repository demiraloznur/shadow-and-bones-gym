// Başlatma: stiller, fontlar, görsel kontrolü, Lenis ve bölüm animasyonları.
// gsap.matchMedia() üç durumu ayırır: masaüstü, mobil, reduced-motion.
// Bir koşul değişince (pencere daraltma, sistem ayarı) o bağlamdaki her şey
// otomatik geri alınır ve uygun bağlam yeniden kurulur.
import '@fontsource-variable/instrument-sans';
import './styles/tokens.css';
import './styles/base.css';
import './styles/sections.css';

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

import { MEDIA } from './config.js';
import { initMediaPlaceholders, resolveOptionalImages } from './lib/media.js';
import { initContactForm } from './lib/contact-form.js';
import { initBackToTop } from './lib/back-to-top.js';
import { initSmoothScroll } from './lib/smooth-scroll.js';
import { initHero } from './animations/hero.js';
import { initPhilosophy } from './animations/philosophy.js';
import { initPrograms } from './animations/programs.js';
import { initSteps } from './animations/steps.js';
import { initCoaches } from './animations/coaches.js';
import { initMembership } from './animations/membership.js';

gsap.registerPlugin(ScrollTrigger, SplitText);

async function start() {
  initMediaPlaceholders();
  // Form animasyondan bağımsız: reduced-motion'da da çalışmalı
  initContactForm();
  initBackToTop();

  // Harf bölme font yüklenmeden yapılırsa ölçüler kayar; sporcu görselinin
  // var olup olmadığı da parallax kurulmadan önce bilinmeli.
  await Promise.all([document.fonts.ready, resolveOptionalImages()]);

  const mm = gsap.matchMedia();

  mm.add(MEDIA, (context) => {
    const { desktop, mobile } = context.conditions;

    // Reduced-motion: Lenis yok, animasyon yok, içerik CSS'teki statik haliyle kalır
    if (!desktop && !mobile) return;

    const destroyScroll = initSmoothScroll();
    const flags = { isDesktop: desktop };

    const cleanups = [
      initHero(flags),
      initPhilosophy(flags),
      initPrograms(flags),
      initSteps(flags),
      initCoaches(flags),
      initMembership(flags),
    ];

    return () => {
      cleanups.forEach((fn) => fn && fn());
      destroyScroll();
    };
  });
}

start();
