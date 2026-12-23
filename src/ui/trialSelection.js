import { findProgram } from '../data/programs.js';
import { describeClass } from '../data/schedule.js';

/**
 * Formdaki program ve ders seçiminin kuralları. Sayfayı bilmez, bu yüzden tek başına test edilir.
 * @typedef {import('../data/schedule.js').Class} Class
 * @typedef {{ program: string, selectedClass: Class | null }} Selection program: programın kimliği
 */

const programOf = (selectedClass) => describeClass(selectedClass).program.id;

/** Ders seçilince program derse uyar. Seçim kalkınca program olduğu gibi kalır. */
export function withClass(selection, selectedClass) {
  return { program: selectedClass ? programOf(selectedClass) : selection.program, selectedClass };
}

/** Program seçili dersle çelişirse ders seçimi kalkar. */
export function withProgram({ selectedClass }, program) {
  const matches = selectedClass && programOf(selectedClass) === program;
  return { program, selectedClass: matches ? selectedClass : null };
}

export function classLine(selectedClass) {
  if (!selectedClass) return '';
  const { day, time, program } = selectedClass;
  return `Seçilen ders: ${day} ${time}, ${program}`;
}

/** Sonuç ekranının satırları. */
export function trialResult({ program, selectedClass }) {
  return [
    ['Program', findProgram(program).name],
    ['Ders', selectedClass ? describeClass(selectedClass).when : 'Seçilmedi'],
  ];
}
