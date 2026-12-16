import { Routes } from '@angular/router';
import { HomeComponent } from './home/home.component';
import { RefranyComponent } from './refrany/refrany.component';
import { RankingComponent } from './ranking/ranking.component';

// Edició 2026: el repte és el de completar refranys (sense registre).
// Cada QR apunta a /#/refrany/<id>.
export const routes: Routes = [
  { path: '', pathMatch: 'full', component: HomeComponent },
  { path: 'refrany/:id', component: RefranyComponent },
  { path: 'ranking', component: RankingComponent },
  { path: '**', redirectTo: '' },
];
