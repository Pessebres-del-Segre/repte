import { AdminComponent } from './nadal/admin.component';
import { Routes } from '@angular/router';
import { NadalComponent } from './nadal/nadal.component';

export const routes: Routes = [
  { path: '', component: NadalComponent },
  { path: 'juga/:entitat', component: NadalComponent },
  { path: 'admin', component: AdminComponent },
  { path: '**', redirectTo: '' }
];
