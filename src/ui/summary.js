/**
 * <dl class="summary"> içine etiket ve değer satırları yazar.
 * textContent kullanır: kişinin yazdığı ad HTML olarak çalışmaz.
 * @param {HTMLDListElement} list
 * @param {[string, string][]} rows
 */
export function writeRows(list, rows) {
  list.replaceChildren(...rows.map(([label, value]) => {
    const row = document.createElement('div');
    const term = document.createElement('dt');
    const description = document.createElement('dd');
    term.textContent = label;
    description.textContent = value;
    row.append(term, description);
    return row;
  }));
}
