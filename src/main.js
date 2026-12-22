import { initMenu } from './ui/menu.js';
import { initPlans } from './ui/plans.js';
import { initSchedule } from './ui/schedule.js';

initMenu();
initSchedule();
initPlans();

// Doğrulama ve başarı mesajı Görev 3'te gelecek. O zamana kadar form yalnızca durur.
document.querySelector('.trial__form').addEventListener('submit', (event) => {
  event.preventDefault();
});
