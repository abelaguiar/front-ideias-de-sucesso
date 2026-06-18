import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { RankingIdeiaResponse, RankingUsuarioResponse } from '../models/api.models';

/**
 * Serviço dos rankings. Ambos os endpoints são públicos e aceitam um parâmetro
 * `limit` (default 10 no backend) para limitar a quantidade de itens.
 */
@Injectable({ providedIn: 'root' })
export class RankingService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/ranking`;

  /** Ideias mais votadas. */
  ideias(limit = 10): Observable<RankingIdeiaResponse[]> {
    const params = new HttpParams().set('limit', limit);
    return this.http.get<RankingIdeiaResponse[]>(`${this.baseUrl}/ideias`, { params });
  }

  /** Usuários que mais receberam votos. */
  usuarios(limit = 10): Observable<RankingUsuarioResponse[]> {
    const params = new HttpParams().set('limit', limit);
    return this.http.get<RankingUsuarioResponse[]>(`${this.baseUrl}/usuarios`, { params });
  }
}
