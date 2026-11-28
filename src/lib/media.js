// Görsel yükleme kontrolü.
// - .media içindeki görsel yüklenemezse kapsayıcıya .is-missing eklenir (placeholder CSS'te).
//   Dosya klasöre konunca hata olmaz, görsel kendiliğinden görünür.
// - data-optional işaretli görsel (hero sporcusu) yüklenemezse DOM'dan tamamen kaldırılır.

// Görselin yüklenip yüklenmediğini söyleyen Promise (true/false)
function imageLoaded(img) {
  if (img.complete) return Promise.resolve(img.naturalWidth > 0);
  return new Promise((resolve) => {
    img.addEventListener('load', () => resolve(true), { once: true });
    img.addEventListener('error', () => resolve(false), { once: true });
  });
}

export function initMediaPlaceholders() {
  document.querySelectorAll('.media img').forEach((img) => {
    // lazy görseller ekrana yaklaşınca yüklenir; hatayı o zaman yakala
    const markMissing = () => img.closest('.media').classList.add('is-missing');
    if (img.complete && img.naturalWidth === 0 && img.currentSrc) markMissing();
    img.addEventListener('error', markMissing, { once: true });
  });
}

// İsteğe bağlı görselleri bekler; yüklenemeyenleri kaldırır.
export async function resolveOptionalImages() {
  const imgs = [...document.querySelectorAll('img[data-optional]')];
  await Promise.all(
    imgs.map(async (img) => {
      if (!(await imageLoaded(img))) img.remove();
    }),
  );
}
