import { initMenu } from './ui/menu.js';

initMenu();

// Doğrulama ve başarı mesajı Görev 3'te gelecek. O zamana kadar form yalnızca durur.
document.querySelector('.trial__form').addEventListener('submit', (event) => {
  event.preventDefault();
});
