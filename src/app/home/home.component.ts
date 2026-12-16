import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TutorialComponent } from '../tutorial/tutorial.component';
import { PROVERBS } from '../data/proverbs';
import { ProverbProgressService } from '../services/proverb-progress.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, TutorialComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent {
  readonly total = PROVERBS.length;
  readonly solved: number;

  constructor(progress: ProverbProgressService) {
    this.solved = progress.getSolved().length;
  }
}
