const LINE = 0.4; // bölümün "bulunulan" sayıldığı çizgi: ekranın üstünden, boyuna oranla

/**
 * Üst kenarı çizgiyi geçmiş son bölüm. Sayfanın sonunda her zaman son bölümdür: footer kısa olduğu için çizgiye varamaz.
 * @param {{ id: string, top: number }[]} sections sayfadaki sırayla
 */
export function currentSection(sections, line, isAtEnd) {
  return isAtEnd ? sections.at(-1).id : sections.findLast(({ top }) => top <= line)?.id;
}

/** Ana sayfada, ekrandaki bölümün üst menüdeki bağlantısını işaretler; deneme formunda bu "Ücretsiz dene" düğmesidir. */
export function initCurrentSection() {
  const links = document.querySelectorAll('.site-nav a, .site-header .button');
  const sections = [...document.querySelectorAll('main > section[id], .site-footer')];

  const update = () => {
    const isAtEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    const tops = sections.map((section) => ({ id: section.id, top: section.getBoundingClientRect().top }));
    const current = currentSection(tops, window.innerHeight * LINE, isAtEnd);
    for (const link of links) {
      if (link.hash === `#${current}`) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  };

  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
}
