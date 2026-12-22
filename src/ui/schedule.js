import { DAYS, getClassesByDay } from '../data/schedule.js';

const CHECK_ICON =
  '<svg class="lesson__check" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12l6 6L20 6" /></svg>';

function lessonHtml({ id, time, program, isFull }) {
  const content = `
    <time>${time}</time>
    ${isFull ? '<span>Dolu</span>' : CHECK_ICON}
    <span class="lesson__program">${program}</span>`;

  // Dolu ders düğme değildir: tıklanamaz ve Tab ile durulmaz.
  return isFull
    ? `<li><div class="lesson lesson--full">${content}</div></li>`
    : `<li><button class="lesson" type="button" aria-pressed="false" data-class-id="${id}">${content}</button></li>`;
}

function dayHtml({ short, long }) {
  return `
    <li class="day" data-day="${short}">
      <h3><abbr title="${long}">${short}</abbr></h3>
      <ul>${getClassesByDay(short).map(lessonHtml).join('')}</ul>
    </li>`;
}

function dayButtonHtml({ short, long }) {
  return `<button type="button" aria-pressed="false" data-day="${short}"><abbr title="${long}">${short}</abbr></button>`;
}

/** Verilen düğmeyi basılı, gruptaki diğerlerini basılmamış yapar. */
function pressOnly(container, pressedButton) {
  for (const button of container.querySelectorAll('button')) {
    button.setAttribute('aria-pressed', String(button === pressedButton));
  }
}

/**
 * Ders programını çizer. Mobilde gün seçici yalnızca seçili günü gösterir.
 * Ders seçilince document üzerinde "class:selected" olayı yayınlar; detail, seçilen Class'tır.
 */
export function initSchedule() {
  const section = document.querySelector('.schedule');
  const picker = section.querySelector('.day-picker');
  const days = section.querySelector('.days');

  picker.innerHTML = DAYS.map(dayButtonHtml).join('');
  days.innerHTML = DAYS.map(dayHtml).join('');

  function showDay(dayButton) {
    pressOnly(picker, dayButton);
    for (const day of days.children) {
      day.classList.toggle('day--active', day.dataset.day === dayButton.dataset.day);
    }
  }

  showDay(picker.firstElementChild);

  picker.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (button) showDay(button);
  });

  days.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    pressOnly(days, button);

    const { day } = button.closest('.day').dataset;
    const selected = getClassesByDay(day).find((item) => item.id === button.dataset.classId);
    document.dispatchEvent(new CustomEvent('class:selected', { detail: selected }));
  });
}
