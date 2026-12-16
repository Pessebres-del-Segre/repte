import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

interface Phrase { id: number; text: string; votes: number; origin: 'user' | 'admin' | 'seed' }

export interface Shop { id: string; nom: string; adreca: string }
export interface Directory { year: number; shops: Shop[] }

@Component({
  selector: 'app-admin',
  imports: [FormsModule],
  styleUrl: './nadal.component.css',
  template: `
    <main>
      <a href="#/">← Torna al joc</a>
      <h1>Administració</h1>
      @if (list) {
        <nav aria-label="Seccions">
          <button [class.on]="!showPhrases" [disabled]="pending" (click)="showPhrases=false; error=''">Botigues</button>
          <button [class.on]="showPhrases" [disabled]="pending" (click)="managePhrases('GET')">Refranys</button>
          <button (click)="logout()" [disabled]="pending">Surt</button>
        </nav>
      }
      <section>
        @if (!list) {
          <form (ngSubmit)="request('GET')">
            <label>Any de la campanya<input name="year" type="number" min="2000" max="2100" required [(ngModel)]="year"></label>
            <label>Clau d’administració<input name="key" type="password" required [(ngModel)]="token"></label>
            <button class="primary" [disabled]="pending || !token || !year">Entra</button>
          </form>
        } @else if (showPhrases) {
          <small>Rànquing global · Tots els anys</small>
          <h2>Refranys</h2>
          <form (ngSubmit)="managePhrases('POST')">
            <label>Refrany nou
              <textarea name="phrase" rows="3" maxlength="160" required [disabled]="pending" [(ngModel)]="draft"></textarea>
            </label>
            <p>De 10 a 160 caràcters. Es publicarà directament a les votacions.</p>
            <button class="primary" [disabled]="pending || draft.trim().length < 10">Publica el refrany</button>
          </form>
          <p role="status">{{error || notice}}</p>
          @for (phrase of phrases; track phrase.id) {
            <article>
              <small>{{origins[phrase.origin]}} · {{phrase.votes}} {{phrase.votes === 1 ? 'vot' : 'vots'}}</small>
              <p>{{phrase.text}}</p>
              @if (phrase.origin !== 'seed') {
                <button [disabled]="pending" (click)="managePhrases('DELETE', phrase)">Elimina</button>
              }
            </article>
          }
        } @else {
          <h2>{{year}} · {{editing ? 'Edita la botiga' : 'Afegeix una botiga'}}</h2>
          <form (ngSubmit)="request(editing ? 'PUT' : 'POST', editing)">
            <label>Nom<input name="name" maxlength="90" required [(ngModel)]="nom"></label>
            <label>Adreça (opcional)<input name="address" maxlength="150" [(ngModel)]="adreca"></label>
            <button class="primary" [disabled]="pending || !nom.trim()">Desa</button>
            @if (editing) { <button type="button" (click)="reset()">Cancel·la</button> }
          </form>
          @for (shop of list.shops; track shop.id) {
            <article>
              <strong>{{shop.nom}}</strong> {{shop.adreca}}
              <label>Enllaç per al QR<input readonly [value]="base + shop.id" (click)="$any($event.target).select()"></label>
              <button [disabled]="pending" (click)="edit(shop)">Edita</button>
              <button [disabled]="pending" (click)="remove(shop)">Elimina</button>
            </article>
          }
        }
        @if (!showPhrases) { <p role="status">{{error}}</p> }
      </section>
    </main>`
})
export class AdminComponent {
  base = location.href.split('#')[0] + '#/juga/';
  year = new Date().getFullYear();
  token = '';
  list?: Directory;
  editing = '';
  nom = '';
  adreca = '';
  error = '';
  pending = false;

  reset() { this.editing = this.nom = this.adreca = ''; }
  showPhrases = false;
  phrases: Phrase[] = [];
  draft = '';
  notice = '';
  origins = { user: 'Comunitat', admin: 'Administració', seed: 'Inicial' };

  logout() {
    this.list = undefined;
    this.showPhrases = false;
    this.phrases = [];
    this.token = this.draft = this.notice = this.error = '';
    this.reset();
  }

  async managePhrases(method: 'GET' | 'POST' | 'DELETE', phrase?: Phrase) {
    if (this.pending) return;
    if (method === 'DELETE' && (!phrase || !confirm(
      'Vols eliminar «' + phrase.text + '» i tots els seus vots? Aquesta acció és irreversible.'
    ))) return;
    this.showPhrases = true;
    this.pending = true;
    this.error = this.notice = '';
    try {
      const response = await fetch('/api/nadal/admin/phrases' + (phrase ? '/' + phrase.id : ''), {
        method, credentials: 'omit', cache: 'no-store',
        headers: { Authorization: 'Bearer ' + this.token, 'Content-Type': 'application/json' },
        body: method === 'POST' ? JSON.stringify({ text: this.draft.trim() }) : undefined
      });
      if (!response.ok) throw response.status;
      if (method === 'GET') {
        this.phrases = await response.json();
      } else if (method === 'POST') {
        this.phrases.unshift(await response.json());
        this.draft = '';
        this.notice = 'Refrany publicat. Ja pot rebre vots.';
      } else {
        this.phrases = this.phrases.filter(row => row.id !== phrase?.id);
        this.notice = 'S’han eliminat el refrany i els seus vots.';
      }
    } catch (status) {
      this.error = status === 409 ? 'Aquest refrany ja participa en el rànquing.'
        : status === 422 ? 'Revisa el text del refrany.'
        : 'No s’ha pogut completar l’operació. Torna a obrir Refranys per actualitzar la llista.';
    } finally { this.pending = false; }
  }
  edit(shop: Shop) {
    this.editing = shop.id;
    this.nom = shop.nom;
    this.adreca = shop.adreca;
    window.scrollTo(0, 0);
  }
  remove(shop: Shop) {
    if (confirm('Vols eliminar ' + shop.nom + '?')) this.request('DELETE', shop.id);
  }

  async request(method: string, id = '') {
    if (this.pending) return;
    this.pending = true;
    this.error = '';
    try {
      const response = await fetch('/api/nadal/admin/' + this.year + (id ? '/' + id : ''), {
        method, credentials: 'omit', cache: 'no-store',
        headers: { Authorization: 'Bearer ' + this.token, 'Content-Type': 'application/json' },
        body: ['POST','PUT'].includes(method) ? JSON.stringify({ nom: this.nom, adreca: this.adreca }) : undefined
      });
      if (!response.ok) throw response.status;
      this.list = await response.json();
      this.reset();
    } catch (status) {
      this.error = status === 401 ? 'Clau incorrecta.' : status === 409 ? 'Aquesta botiga ja existeix.'
        : status === 503 ? 'Cal configurar la clau al servidor.' : 'No s’ha pogut completar l’operació.';
    } finally { this.pending = false; }
  }
}
