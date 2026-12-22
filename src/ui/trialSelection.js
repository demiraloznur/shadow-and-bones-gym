/**
 * Formdaki program, ders ve plan seçiminin kuralları. Sayfayı bilmez, bu yüzden tek başına test edilir.
 * @typedef {import('../data/schedule.js').Class} Class
 * @typedef {{ program: string, selectedClass: Class | null, selectedPlan: { name: string } | null }} Selection
 */

/** "Kuvvet" -> "kuvvet": dersteki program adını formdaki seçenek değerine çevirir. */
const programValue = (selectedClass) => selectedClass.program.toLocaleLowerCase('tr');

/** Seçili derse tekrar tıklanırsa seçim kalkar. */
export function toggleClass(current, clicked) {
  return current?.id === clicked.id ? null : clicked;
}

/** Ders seçilince program derse uyar. Seçim kalkınca program olduğu gibi kalır. */
export function withClass(selection, selectedClass) {
  const program = selectedClass ? programValue(selectedClass) : selection.program;
  return { ...selection, program, selectedClass };
}

/** Program seçili dersle çelişirse ders seçimi kalkar. */
export function withProgram(selection, program) {
  const { selectedClass } = selection;
  const matches = selectedClass && programValue(selectedClass) === program;
  return { ...selection, program, selectedClass: matches ? selectedClass : null };
}

export function withPlan(selection, selectedPlan) {
  return { ...selection, selectedPlan };
}

export function classLine(selectedClass) {
  if (!selectedClass) return '';
  const { day, time, program } = selectedClass;
  return `Seçilen ders: ${day} ${time}, ${program}`;
}

export function planLine(selectedPlan) {
  return selectedPlan ? `Seçilen plan: ${selectedPlan.name}` : '';
}
