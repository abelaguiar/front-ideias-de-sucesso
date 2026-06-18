import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { Navbar } from './shared/navbar/navbar';
import { Toasts } from './shared/toasts/toasts';

/**
 * Componente raiz. É só o "esqueleto" da aplicação:
 *   - <app-navbar>   : navegação no topo (sempre visível)
 *   - <router-outlet>: onde o Angular injeta a página da rota atual
 *   - <app-toasts>   : camada de notificações sobreposta
 */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Navbar, Toasts],
  template: `
    <app-navbar />
    <main class="max-w-5xl mx-auto px-4 py-8">
      <router-outlet />
    </main>
    <app-toasts />
  `,
})
export class App {}
