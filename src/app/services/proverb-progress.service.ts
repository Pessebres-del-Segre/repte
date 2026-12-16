import { Injectable } from '@angular/core';

const SOLVED_KEY = 'repte.refranys.encerts';
const VOTES_KEY = 'repte.refranys.vots';

/**
 * Guarda al navegador (localStorage) el progrés de l'usuari. No cal registre.
 *  - encerts: ids dels refranys completats correctament
 *  - vots: per cada refrany completat, quin refrany ha votat l'usuari
 */
@Injectable({ providedIn: 'root' })
export class ProverbProgressService {
  getSolved(): string[] {
    return this.read<string[]>(SOLVED_KEY, []);
  }

  isSolved(id: string): boolean {
    return this.getSolved().includes(id);
  }

  markSolved(id: string): void {
    const solved = this.getSolved();
    if (!solved.includes(id)) {
      this.write(SOLVED_KEY, [...solved, id]);
    }
  }

  getVotes(): Record<string, string> {
    return this.read<Record<string, string>>(VOTES_KEY, {});
  }

  /** Refrany votat en la votació associada al QR `qrId`, si n'hi ha. */
  getVote(qrId: string): string | undefined {
    return this.getVotes()[qrId];
  }

  saveVote(qrId: string, votedProverbId: string): void {
    this.write(VOTES_KEY, { ...this.getVotes(), [qrId]: votedProverbId });
  }

  private read<T>(key: string, fallback: T): T {
    try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : fallback;
    } catch {
      return fallback;
    }
  }

  private write(key: string, value: unknown): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Navegador amb l'emmagatzematge bloquejat (mode privat): el progrés no es desa.
    }
  }
}
