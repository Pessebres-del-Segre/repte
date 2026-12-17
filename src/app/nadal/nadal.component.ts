import type { Directory } from './admin.component';
import { Component, OnDestroy, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';

// The first ending is correct. Shuffle before showing the three buttons.
const riddles = [
  ['Per Nadal, cada ovella al seu', 'corral', 'festival', 'casal'],
  ['Per Nadal, un pas de', 'pardal', 'llebre', 'gegant'],
  ['Per Sant Esteve, un pas de', 'llebre', 'pardal', 'gat'],
  ['Per Santa Llúcia, un pas de', 'puça', 'llebre', 'cargol'],
  ['Per Nadal, qui res no estrena res no', 'val', 'sap', 'vol'],
  ['Nadal al sol, Pasqua al', 'foc', 'mar', 'bosc'],
  ['Per Nadal, el porc en', 'sal', 'oli', 'vi'],
  ['De Nadal a Sant Esteve, dura la festa ben', 'poc', 'prou', 'molt'],
  ['Per Nadal, capons, neules i', 'torrons', 'bombons', 'canelons'],
  ['Any de neu, any de', 'Déu', 'fred', 'gebre'],
  ['Any nou, vida', 'nova', 'llarga', 'dolça'],
  ['Per Reis, ase qui no ho', 'coneix', 'mereix', 'endevina'],
  ['Al gener, tanca la porta i encén el', 'braser', 'fanal', 'llum'],
  ['Per Sant Antoni, un pas de', 'dimoni', 'gegant', 'follet'],
  ['Si la Candelera plora, l’hivern és', 'fora', 'aquí', 'llarg'],
];

interface Ballot { token: string; choices: { id: number; text: string }[] }
type Ranking = { text: string; votes: number }[];

async function api<T>(path: string, data: object = {}): Promise<T> {
  const response = await fetch('/api/nadal/' + path, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    credentials: 'omit', referrerPolicy: 'no-referrer', body: JSON.stringify(data),
    signal: AbortSignal.timeout(20000)
  });
  if (!response.ok) throw response.status;
  return response.json();
}

@Component({
  selector: 'app-nadal',
  imports: [FormsModule],
  templateUrl: './nadal.component.html',
  styleUrl: './nadal.component.css'
})
export class NadalComponent implements OnDestroy {
  page: 'game' | 'top' | 'create' | 'shops' = 'game';
  entity = '';
  question = riddles[0];
  endings: string[] = [];
  answer = '';
  hits = 0;
  games = 0;
  localError = false;
  ballot?: Ballot;
  voted = '';
  skipped = false;

  get finished() {
    return !!this.answer && (!!this.voted || this.skipped);
  }

  skipVote() {
    if (!this.answer || this.busy || this.voted) return;
    this.skipped = true;
  }
  busy = false;
  error = '';
  ranking?: Ranking;
  topError = false;
  draft = '';
  sending = false;
  message = '';
  directory?: Directory;
  shopsError = false;
  expired = false;

  async loadShops() {
    this.shopsError = false;
    try {
      const response = await fetch('/api/nadal/botigues', { credentials: 'omit', cache: 'no-store' });
      if (!response.ok) throw response.status;
      this.directory = await response.json();
    } catch { this.shopsError = true; }
  }

  get shopName() { return this.directory?.shops.find(s => s.id === this.entity)?.nom; }

  private round = 0;
  private refresh = 0;

  private routeSub = inject(ActivatedRoute).paramMap.subscribe(params => {
    this.entity = params.get('entitat') || '';
    this.loadShops();
    this.start();
  });

  ngOnDestroy() { this.routeSub.unsubscribe(); }

  start() {
    this.round++;
    this.skipped = false;
    this.expired = false;
    this.page = 'game';
    this.answer = this.error = this.voted = '';
    this.ballot = undefined;
    this.busy = false;
    try {
      const stats = JSON.parse(localStorage.getItem('nadal.v1') || '{}');
      this.hits = Number(stats.hits) || 0;
      this.games = Number(stats.games) || 0;
    } catch { this.localError = true; }
    this.question = riddles[this.games % riddles.length];
    this.endings = this.question.slice(1);
    for (let i = 2; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.endings[i], this.endings[j]] = [this.endings[j], this.endings[i]];
    }
  }

  async play(ending: string) {
    if (this.answer || !this.endings.includes(ending)) return;
    this.answer = ending;
    this.games++;
    if (ending === this.question[1]) this.hits++;
    try {
      localStorage.setItem('nadal.v1', JSON.stringify({ hits: this.hits, games: this.games }));
    } catch { this.localError = true; }
    await this.vote();
  }

  async vote(id?: number) {
    if (!this.answer || this.busy || this.finished) return;
    const round = this.round;
    this.busy = true;
    this.error = '';
    try {
      if (id === undefined) {
        const ballot = await api<Ballot>('ballot');
        if (round === this.round) this.ballot = ballot;
      } else {
        const choice = this.ballot?.choices.find(c => c.id === id);
        if (!choice) return;
        await api('vote', { token: this.ballot?.token, id });
        if (round === this.round) this.voted = choice.text;
      }
    } catch (status) {
      if (round !== this.round) return;
      if (status === 410) {
        this.ballot = undefined;
        this.error = 'Aquest refrany s’ha retirat. Torna-ho a provar amb quatre frases noves.';
        return;
      }
      this.error = status === 409 ? 'La votació ha caducat o ja has votat. Escaneja un altre QR.'
        : 'No hem pogut connectar amb la votació. Torna-ho a provar.';
      if (status === 409) { this.expired = true; this.ballot = undefined; }
    } finally {
      if (round === this.round) this.busy = false;
    }
  }

  async top() {
    if (!this.finished) return;
    this.page = 'top';
    const current = ++this.refresh;
    this.topError = false;
    this.ranking = undefined;
    try {
      const list = await api<Ranking>('top');
      if (current === this.refresh) this.ranking = list;
    } catch { if (current === this.refresh) this.topError = true; }
  }

  async submit() {
    if (!this.finished || this.sending || this.draft.trim().length < 10) return;
    this.sending = true;
    this.message = '';
    try {
      await api('submit', { text: this.draft.trim() });
      this.message = 'Publicada! Ja pot sortir a les votacions.';
      this.draft = '';
    } catch (status) {
      this.message = status === 422 ? 'Revisa que tingui sentit, sigui nadalenca, en català i per a tots els públics.'
        : status === 409 ? 'Aquesta frase ja participa en el repte.'
        : status === 400 ? 'Escriu una frase de 10 a 160 caràcters.'
        : 'No hem pogut revisar la frase. Torna-ho a provar més tard.';
    } finally { this.sending = false; }
  }
}
