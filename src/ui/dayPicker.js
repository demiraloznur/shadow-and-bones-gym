import { calendarOf, formatDay, quickDays, startDays } from './membershipDates.js';

/**
 * Başlangıç günü seçimi: hazır günler (Bugün, Yarın, Pazartesi) ve "Başka gün" ile açılan takvim.
 * Hazır günler ve takvim iki ayrı radyo grubudur; birinde seçim yapılınca öbürü boşalır.
 * @param {HTMLElement} picker
 * @param {() => void} onChange
 */
export function initDayPicker(picker, onChange) {
  const quick = picker.querySelector('[data-quick]');
  const more = picker.querySelector('.start-day--more');
  const moreNote = more.querySelector('small');
  const calendar = picker.querySelector('.calendar');
  const title = calendar.querySelector('p');
  const grid = calendar.querySelector('.calendar__days');
  let chosen = '';

  function openCalendar(isOpen) {
    calendar.hidden = !isOpen;
    more.setAttribute('aria-expanded', String(isOpen));
  }

  /** Seçilen günü iki grupta da gösterir. Hazır günlerden biriyse takvimde değil, orada işaretlidir. */
  function choose(day) {
    chosen = day;
    const inputs = [...picker.querySelectorAll('input')];
    const input = inputs.find(({ value }) => value === day);
    for (const other of inputs) other.checked = other === input;
    const isOther = Boolean(day) && !quick.contains(input);
    more.classList.toggle('is-chosen', isOther);
    moreNote.textContent = isOther ? dayAndMonth(day) : 'Takvimden seç';
    openCalendar(isOther);
  }

  more.addEventListener('click', () => openCalendar(calendar.hidden));

  picker.addEventListener('change', ({ target }) => {
    choose(target.value);
    onChange();
  });

  return {
    element: picker,
    get value() {
      return chosen;
    },
    /** Günleri bugüne göre yeniden yazar. Seçilen gün hâlâ uygunsa kalır. */
    update() {
      const now = new Date();
      const days = startDays(now);
      const quickList = quickDays(now);
      const { title: months, emptyDays, days: cells } = calendarOf(days);
      quick.replaceChildren(...quickList.map(({ name, day }) => dayOption('gun', day, name, dayAndMonth(day))));
      title.textContent = months;
      // Hazır günler takvimde de görünür ama oradan seçilmez: bir günün tek düğmesi olur.
      grid.replaceChildren(
        ...cells.map(({ day, date, note }) => dayOption('takvim', day, date, note, quickList.some((item) => item.day === day))),
      );
      grid.firstElementChild.style.gridColumnStart = emptyDays + 1;
      choose(days.includes(chosen) ? chosen : '');
    },
  };
}

const dayAndMonth = (day) => formatDay(day).split(' ').slice(0, 2).join(' ');

function dayOption(group, day, text, note, disabled = false) {
  const label = document.createElement('label');
  label.className = 'start-day';
  const input = document.createElement('input');
  Object.assign(input, { type: 'radio', name: group, value: day, disabled, autocomplete: 'off' });
  input.setAttribute('aria-label', group === 'gun' ? `${text}, ${formatDay(day)}` : formatDay(day));
  label.append(input, text);
  if (note) {
    const small = document.createElement('small');
    small.textContent = note;
    label.append(small);
  }
  return label;
}
