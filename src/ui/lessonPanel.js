import { describeClass } from '../data/schedule.js';
import { emit } from './events.js';

/**
 * Ders paneli. Tarayıcının kendi <dialog>'unu kullanır: en üst katmanda açılır (3D'nin de üstünde),
 * Tab içinde kalır, Escape kapatır ve kapanınca odak tıklanan derse döner.
 * @returns {(item: import('../data/schedule.js').Class, isSelected: boolean) => void} Paneli açan fonksiyon
 */
export function initLessonPanel() {
  const panel = document.querySelector('.lesson-panel');
  const find = (name) => panel.querySelector(`[data-panel="${name}"]`);
  const select = find('select');
  const unselect = find('unselect');
  let shownClass = null;

  panel.addEventListener('click', (event) => {
    if (event.target === unselect) emit('class:selected', null);
    if (event.target === select) emit('class:selected', shownClass);
    // Panelin içi tek kutudur; tıklanan <dialog>'un kendisiyse dışarıya tıklanmıştır.
    if (event.target === panel || event.target.closest('[data-closes]')) panel.close();
  });

  // Program sayfasından geri dönen kişi paneli değil, kaldığı yeri görür.
  window.addEventListener('pagehide', () => panel.close());

  return (item, isSelected) => {
    const { when, program } = describeClass(item);
    shownClass = item;
    find('when').textContent = when;
    find('program').textContent = program.name;
    find('minutes').textContent = `${program.minutes} dakika`;
    find('summary').textContent = program.summary;
    const link = find('link');
    link.href = `${import.meta.env.BASE_URL}programlar/${program.id}/`;
    link.firstElementChild.textContent = `${program.name} programına bak`;
    select.hidden = isSelected;
    unselect.hidden = !isSelected;
    const { style, clientWidth } = document.documentElement;
    style.setProperty('--scrollbar-width', `${window.innerWidth - clientWidth}px`);
    panel.showModal();
  };
}
