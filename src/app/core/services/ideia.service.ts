import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import {
  CriarIdeiaRequest,
  IdeiaResponse,
  PageResponse,
  VotoResponse,
} from '../models/api.models';

/**
 * Serviço de acesso ao recurso /ideias.
 *
 * Cada método mapeia 1-para-1 um endpoint da API. Note que NENHUM método aqui
 * lida com o token JWT: isso é responsabilidade do `authInterceptor`, que anexa
 * o header Authorization automaticamente. Manter o serviço focado só no contrato
 * HTTP deixa o código mais simples e testável.
 */
@Injectable({ providedIn: 'root' })
export class IdeiaService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/ideias`;

  /**
   * Lista ideias paginadas. A API usa o padrão de paginação do Spring:
   * `?page=0&size=10&sort=criadoEm,desc`. Por isso construímos os HttpParams.
   */
  listar(page = 0, size = 10, sort = 'criadoEm,desc'): Observable<PageResponse<IdeiaResponse>> {
    const params = new HttpParams()
      .set('page', page)
      .set('size', size)
      .set('sort', sort);
    return this.http.get<PageResponse<IdeiaResponse>>(this.baseUrl, { params });
  }

  /** Detalhe de uma ideia. Endpoint público. */
  buscarPorId(id: string): Observable<IdeiaResponse> {
    return this.http.get<IdeiaResponse>(`${this.baseUrl}/${id}`);
  }

  /** Cria uma ideia. Requer autenticação (token anexado pelo interceptor). */
  criar(dados: CriarIdeiaRequest): Observable<IdeiaResponse> {
    return this.http.post<IdeiaResponse>(this.baseUrl, dados);
  }

  /** Remove uma ideia. A API só permite ao dono; devolve 204 No Content. */
  remover(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  /** Registra o voto do usuário autenticado na ideia. */
  votar(id: string): Observable<VotoResponse> {
    return this.http.post<VotoResponse>(`${this.baseUrl}/${id}/votar`, {});
  }
}
