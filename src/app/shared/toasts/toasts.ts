import { Component, inject } from '@angular/core';

import { NotificationService } from '../../core/services/notification.service';

/**
 * Container de toasts. Renderiza a lista reativa do NotificationService no canto
 * inferior direito. Verde = sucesso, vermelho = erro.
 *
 * O `@for` precisa de `track` para o Angular identificar cada item de forma
 * estável entre renders — usamos o `id` único do toast.
 */
@Component({
  selector: 'app-toasts',
  template: `
    <div class="fixed bottom-4 right-4 z-50 flex flex-col gap-2 w-80 max-w-[calc(100vw-2rem)]">
      @for (n of notifications.notificacoes(); track n.id) {
        <div
          class="flex items-start gap-3 rounded-lg px-4 py-3 shadow-lg text-sm text-white"
          [class.bg-emerald-600]="n.tipo === 'sucesso'"
          [class.bg-red-600]="n.tipo === 'erro'"
        >
          <span class="flex-1">{{ n.mensagem }}</span>
          <button type="button" class="opacity-80 hover:opacity-100" (click)="notifications.remover(n.id)">
            ✕
          </button>
        </div>
      }
    </div>
  `,
})
export class Toasts {
  protected readonly notifications = inject(NotificationService);
}
