// İki formun ortak alanları. Alanlarda bilerek name yok: JavaScript çalışmasa bile bilgiler adrese yazılmaz.

/** Alanın hata satırı. Mesajı src/ui/formErrors.js yazar. */
export const errorHtml = (id) => `
  <p class="field__error" id="${id}-hata" hidden>
    <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 7v6M12 16.5v.5" /></svg>
    <span></span>
  </p>`;

export const contactFields = () => `
  <div class="field">
    <label for="ad-soyad">Ad soyad</label>
    <input id="ad-soyad" type="text" autocomplete="name" placeholder="Adın ve soyadın" />
    ${errorHtml('ad-soyad')}
  </div>
  <div class="field">
    <label for="telefon">Telefon</label>
    <input id="telefon" type="tel" autocomplete="tel" placeholder="05XX XXX XX XX" />
    ${errorHtml('telefon')}
  </div>`;

export const consentField = () => `
  <div class="field">
    <details class="privacy">
      <summary>Aydınlatma metni</summary>
      <p>
        Bu site kurgusal bir portfolyo projesidir, gerçek bir spor salonuna ait değildir. Bu form veri
        toplamaz: yazdıkların hiçbir yere gönderilmez ve kaydedilmez.
      </p>
    </details>
    <label class="consent">
      <input id="aydinlatma" type="checkbox" />
      KVKK aydınlatma metnini okudum
    </label>
    ${errorHtml('aydinlatma')}
  </div>`;
