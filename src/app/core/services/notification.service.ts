import { Injectable, signal } from '@angular/core';

export type TipoNotificacao = 'sucesso' | 'erro';

export interface Notificacao {
  id: number;
  tipo: TipoNotificacao;
  mensagem: string;
}

/**
 * Serviço de notificações (toasts) simples e sem dependências externas.
 *
 * Mantém uma lista reativa de notificações em um Signal. O componente
 * `ToastsComponent` lê esse signal e renderiza os toasts; qualquer parte da
 * aplicação dispara um toast chamando `sucesso()` / `erro()`.
 *
 * Cada toast some sozinho após alguns segundos.
 */
@Injectable({ providedIn: 'root' })
export class NotificationService {
  private proximoId = 0;

  /** Lista reativa lida pelo componente de toasts. */
  readonly notificacoes = signal<Notificacao[]>([]);

  sucesso(mensagem: string): void {
    this.adicionar('sucesso', mensagem);
  }

  erro(mensagem: string): void {
    this.adicionar('erro', mensagem);
  }

  /** Remove um toast manualmente (botão de fechar). */
  remover(id: number): void {
    this.notificacoes.update((lista) => lista.filter((n) => n.id !== id));
  }

  private adicionar(tipo: TipoNotificacao, mensagem: string): void {
    const id = this.proximoId++;
    this.notificacoes.update((lista) => [...lista, { id, tipo, mensagem }]);
    // Auto-dismiss após 4s.
    setTimeout(() => this.remover(id), 4000);
  }
}
