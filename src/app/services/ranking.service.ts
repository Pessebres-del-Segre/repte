import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export interface RankingEntry {
  proverb_id: string;
  votes: number;
}

/**
 * Comunicació amb el backend per al rànquing global de refranys.
 * Contracte de l'API: vegeu docs/api-refranys.md.
 *
 * Mentre `environment.proverbsApiUrl` estigui buit no hi ha backend: els vots
 * només es guarden al navegador i el rànquing global no està disponible.
 */
@Injectable({ providedIn: 'root' })
export class RankingService {
  private readonly baseUrl = environment.proverbsApiUrl;

  constructor(private http: HttpClient) {}

  get available(): boolean {
    return !!this.baseUrl;
  }

  /** Envia el vot al servidor. Retorna `false` si no hi ha backend o falla. */
  submitVote(proverbId: string): Observable<boolean> {
    if (!this.available) {
      return of(false);
    }
    return this.http
      .post(`${this.baseUrl}/votes/`, { proverb_id: proverbId })
      .pipe(
        map(() => true),
        catchError(() => of(false))
      );
  }

  /** Rànquing global, o `null` si no està disponible. */
  getRanking(): Observable<RankingEntry[] | null> {
    if (!this.available) {
      return of(null);
    }
    return this.http
      .get<RankingEntry[]>(`${this.baseUrl}/ranking/`)
      .pipe(catchError(() => of(null)));
  }
}
