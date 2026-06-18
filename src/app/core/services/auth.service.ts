import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

import { environment } from '../../../environments/environment';
import {
  AutorResponse,
  CadastroUsuarioRequest,
  LoginRequest,
  TokenResponse,
  UsuarioResponse,
} from '../models/api.models';

/** Chave usada no localStorage para persistir a sessão entre reloads. */
const STORAGE_KEY = 'ideias.sessao';

/** Forma do que guardamos no localStorage. */
interface SessaoPersistida {
  token: string;
  expiracao: string;
  usuario: AutorResponse;
}

/**
 * Serviço central de autenticação.
 *
 * Responsabilidades:
 *   1. Falar com /auth/register e /auth/login.
 *   2. Guardar o JWT (e os dados do usuário) de forma persistente.
 *   3. Expor o estado de autenticação de forma reativa via Signals, para que
 *      qualquer componente (ex.: navbar) reaja a login/logout sem subscriptions
 *      manuais.
 *
 * `providedIn: 'root'` cria um único singleton para toda a aplicação.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/auth`;

  /**
   * Estado interno e privado. Só o serviço pode escrever; o resto da aplicação
   * lê pelos signals públicos derivados abaixo. Esse é o padrão recomendado:
   * estado privado mutável + leitura pública somente-leitura.
   */
  private readonly _sessao = signal<SessaoPersistida | null>(this.lerSessao());

  /** Usuário logado (ou null). Read-only para os componentes. */
  readonly usuario = computed(() => this._sessao()?.usuario ?? null);

  /** `true` quando há um token válido em memória. */
  readonly autenticado = computed(() => this._sessao() !== null);

  /**
   * Cadastra um novo usuário. Não autentica automaticamente — a API de register
   * devolve apenas os dados do usuário (UsuarioResponse), não um token. O fluxo
   * de UI redireciona para o login após o cadastro.
   */
  registrar(dados: CadastroUsuarioRequest): Observable<UsuarioResponse> {
    return this.http.post<UsuarioResponse>(`${this.baseUrl}/register`, dados);
  }

  /**
   * Autentica e, em caso de sucesso, persiste a sessão. O `tap` é um efeito
   * colateral no meio do fluxo do Observable: salvamos a sessão assim que a
   * resposta chega, sem alterar o que é emitido para quem assinou.
   */
  login(dados: LoginRequest): Observable<TokenResponse> {
    return this.http
      .post<TokenResponse>(`${this.baseUrl}/login`, dados)
      .pipe(tap((resposta) => this.salvarSessao(resposta)));
  }

  /** Encerra a sessão local. Não há endpoint de logout: o JWT é stateless. */
  logout(): void {
    localStorage.removeItem(STORAGE_KEY);
    this._sessao.set(null);
  }

  /**
   * Retorna o token atual para o interceptor anexar no header Authorization.
   * Devolve null se não houver sessão.
   */
  obterToken(): string | null {
    return this._sessao()?.token ?? null;
  }

  // --------------------------------------------------------------------------
  // Persistência
  // --------------------------------------------------------------------------

  private salvarSessao(resposta: TokenResponse): void {
    const sessao: SessaoPersistida = {
      token: resposta.token,
      expiracao: resposta.expiracao,
      usuario: resposta.usuario,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sessao));
    this._sessao.set(sessao);
  }

  /**
   * Lê a sessão do localStorage na inicialização. Descarta tokens já expirados
   * para não deixar o usuário "logado" com um JWT que a API vai rejeitar.
   */
  private lerSessao(): SessaoPersistida | null {
    const bruto = localStorage.getItem(STORAGE_KEY);
    if (!bruto) {
      return null;
    }
    try {
      const sessao = JSON.parse(bruto) as SessaoPersistida;
      const expirado = new Date(sessao.expiracao).getTime() <= Date.now();
      if (expirado) {
        localStorage.removeItem(STORAGE_KEY);
        return null;
      }
      return sessao;
    } catch {
      // JSON corrompido — limpa e segue sem sessão.
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }
  }
}
