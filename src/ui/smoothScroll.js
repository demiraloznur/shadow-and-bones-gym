/**
 * Yumuşak kaydırmayı ilk sayfa içi bağlantıda açar (base.css, html.is-smooth).
 * Baştan açık olursa geri dönen kişi, sayfanın başından kaldığı yere kadar kaymayı izler.
 */
export function initSmoothScroll() {
  document.addEventListener('click', (event) => {
    if (event.target.closest('a[href^="#"]')) document.documentElement.classList.add('is-smooth');
  });
}
