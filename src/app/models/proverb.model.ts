export interface Proverb {
  /** Identificador que apareix a la URL del QR: /#/refrany/<id> */
  id: string;
  /** Part inicial del refrany, que es mostra a l'usuari. */
  start: string;
  /** Final correcte del refrany. */
  answer: string;
  /** Finals incorrectes (distractors). */
  wrongAnswers: string[];
}
