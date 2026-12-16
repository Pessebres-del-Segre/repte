import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Proverb } from '../models/proverb.model';
import { PROVERBS, fullProverb } from '../data/proverbs';
import { ProverbProgressService } from '../services/proverb-progress.service';
import { RankingService } from '../services/ranking.service';

type Step = 'quiz' | 'vote' | 'done' | 'notfound';

@Component({
  selector: 'app-refrany',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './refrany.component.html',
  styleUrl: './refrany.component.css',
})
export class RefranyComponent implements OnInit {
  proverb?: Proverb;
  step: Step = 'notfound';
  options: string[] = [];
  wrongTry: string | null = null;
  ballot: Proverb[] = [];
  votedId?: string;
  readonly fullProverb = fullProverb;

  constructor(
    private route: ActivatedRoute,
    private progress: ProverbProgressService,
    private ranking: RankingService
  ) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => this.load(params.get('id')));
  }

  private load(id: string | null): void {
    this.proverb = PROVERBS.find(p => p.id === id);
    this.wrongTry = null;
    if (!this.proverb) {
      this.step = 'notfound';
      return;
    }
    this.ballot = this.buildBallot(this.proverb);
    this.options = this.shuffle([this.proverb.answer, ...this.proverb.wrongAnswers]);
    this.votedId = this.progress.getVote(this.proverb.id);
    if (this.votedId) {
      this.step = 'done';
    } else {
      this.step = this.progress.isSolved(this.proverb.id) ? 'vote' : 'quiz';
    }
  }

  choose(option: string): void {
    if (!this.proverb) return;
    if (option === this.proverb.answer) {
      this.progress.markSolved(this.proverb.id);
      this.step = 'vote';
    } else {
      this.wrongTry = option;
    }
  }

  vote(candidate: Proverb): void {
    if (!this.proverb) return;
    this.progress.saveVote(this.proverb.id, candidate.id);
    this.votedId = candidate.id;
    this.step = 'done';
    this.ranking.submitVote(candidate.id).subscribe();
  }

  get solvedCount(): number {
    return this.progress.getSolved().length;
  }

  get total(): number {
    return PROVERBS.length;
  }

  /** 4 refranys a votar: el que s'acaba de completar i els següents de la llista. */
  private buildBallot(current: Proverb): Proverb[] {
    const i = PROVERBS.indexOf(current);
    const n = Math.min(4, PROVERBS.length);
    return Array.from({ length: n }, (_, k) => PROVERBS[(i + k) % PROVERBS.length]);
  }

  private shuffle<T>(items: T[]): T[] {
    const a = [...items];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
}
