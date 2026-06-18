import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';

/**
 * Barra de navegação fixa no topo.
 *
 * Lê o estado de autenticação diretamente dos signals do AuthService. Como são
 * signals, qualquer mudança (login/logout) re-renderiza a navbar
 * automaticamente — sem subscribe manual.
 */
@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive],
  template: `
    <header class="bg-white border-b border-slate-200 sticky top-0 z-10">
      <nav class="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
        <a routerLink="/" class="font-bold text-lg text-indigo-600">💡 Ideias de Sucesso</a>

        <div class="flex items-center gap-1 sm:gap-3 text-sm">
          <a
            routerLink="/ideias"
            routerLinkActive="text-indigo-600 font-semibold"
            class="px-2 py-1 rounded hover:text-indigo-600"
            >Ideias</a
          >
          <a
            routerLink="/ranking"
            routerLinkActive="text-indigo-600 font-semibold"
            class="px-2 py-1 rounded hover:text-indigo-600"
            >Ranking</a
          >

          @if (auth.autenticado()) {
            <a
              routerLink="/ideias/nova"
              class="px-3 py-1.5 rounded-md bg-indigo-600 text-white hover:bg-indigo-700"
              >Nova ideia</a
            >
            <span class="hidden sm:inline text-slate-500">Olá, {{ auth.usuario()?.nome }}</span>
            <button
              type="button"
              (click)="sair()"
              class="px-2 py-1 rounded hover:text-red-600"
            >
              Sair
            </button>
          } @else {
            <a routerLink="/login" class="px-2 py-1 rounded hover:text-indigo-600">Entrar</a>
            <a
              routerLink="/registro"
              class="px-3 py-1.5 rounded-md bg-indigo-600 text-white hover:bg-indigo-700"
              >Cadastrar</a
            >
          }
        </div>
      </nav>
    </header>
  `,
})
export class Navbar {
  protected readonly auth = inject(AuthService);
  private readonly notifications = inject(NotificationService);

  sair(): void {
    this.auth.logout();
    this.notifications.sucesso('Sessão encerrada.');
  }
}
