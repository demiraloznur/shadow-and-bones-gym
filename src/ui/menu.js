/** Mobil menüyü açar, kapatır ve durumu aria-expanded ile bildirir. */
export function initMenu() {
  const header = document.querySelector('.site-header');
  const button = header.querySelector('.menu-button');
  const nav = header.querySelector('.site-nav');

  const isOpen = () => button.getAttribute('aria-expanded') === 'true';
  const setOpen = (open) => button.setAttribute('aria-expanded', String(open));

  button.addEventListener('click', () => setOpen(!isOpen()));

  nav.addEventListener('click', (event) => {
    if (event.target.closest('a')) setOpen(false);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !isOpen()) return;
    setOpen(false);
    button.focus();
  });

  // Klavyeyle menüden çıkılınca kapanır; açık menü odaktaki öğeyi örtmez.
  header.addEventListener('focusout', (event) => {
    if (event.relatedTarget && !header.contains(event.relatedTarget)) setOpen(false);
  });
}
