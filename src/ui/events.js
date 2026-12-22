/** Bölümler birbirini tanımaz; seçimleri document üzerindeki olaylarla haber verir. */
export function emit(name, detail) {
  document.dispatchEvent(new CustomEvent(name, { detail }));
}
