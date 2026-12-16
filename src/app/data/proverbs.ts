import { Proverb } from '../models/proverb.model';

/**
 * Refranys del repte. Cada refrany correspon a un QR: /#/refrany/<id>.
 * Per afegir-ne més, n'hi ha prou amb afegir un element a la llista.
 *
 * ⚠️ Pendent de revisió per l'Associació (redacció i variants dels refranys).
 */
export const PROVERBS: Proverb[] = [
  {
    id: '1',
    start: 'Per Nadal,',
    answer: 'cada casa al seu corral',
    wrongAnswers: ['cada gall al seu galliner', 'cada ovella al seu estable'],
  },
  {
    id: '2',
    start: 'Per Santa Llúcia,',
    answer: 'un pas de puça',
    wrongAnswers: ['un pas de gat', 'un pas de llebre'],
  },
  {
    id: '3',
    start: 'Per Nadal,',
    answer: 'un pas de pardal',
    wrongAnswers: ['un pas de formiga', 'un pas de bou'],
  },
  {
    id: '4',
    start: 'Per Nadal al balcó,',
    answer: 'per Pasqua al tió',
    wrongAnswers: ['per Reis al racó', 'per Pasqua al fogó'],
  },
];

export function fullProverb(p: Proverb): string {
  return `${p.start} ${p.answer}.`;
}
