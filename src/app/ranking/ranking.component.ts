import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PROVERBS, fullProverb } from '../data/proverbs';
import { ProverbProgressService } from '../services/proverb-progress.service';
import { RankingService } from '../services/ranking.service';

interface Row { text: string; votes: number; }

@Component({
  selector: 'app-ranking',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './ranking.component.html',
  styleUrl: './ranking.component.css',
})
export class RankingComponent implements OnInit {
  global: Row[] | null = null;
  loading = true;
  myVotes: Row[] = [];

  constructor(private progress: ProverbProgressService, private ranking: RankingService) {}

  ngOnInit(): void {
    this.myVotes = this.tally(Object.values(this.progress.getVotes()).map(id => ({ proverb_id: id, votes: 1 })));
    this.ranking.getRanking().subscribe(entries => {
      this.global = entries ? this.tally(entries) : null;
      this.loading = false;
    });
  }

  private tally(entries: { proverb_id: string; votes: number }[]): Row[] {
    const totals = new Map<string, number>();
    entries.forEach(e => totals.set(e.proverb_id, (totals.get(e.proverb_id) ?? 0) + e.votes));
    return PROVERBS
      .filter(p => totals.has(p.id))
      .map(p => ({ text: fullProverb(p), votes: totals.get(p.id)! }))
      .sort((a, b) => b.votes - a.votes);
  }
}
