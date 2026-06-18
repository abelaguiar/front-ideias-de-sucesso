import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { RankingService } from '../../core/services/ranking.service';
import { RankingIdeiaResponse, RankingUsuarioResponse } from '../../core/models/api.models';

/** Abas disponíveis na tela de ranking. */
type Aba = 'ideias' | 'usuarios';

/**
 * Página de rankings (`/ranking`, pública).
 *
 * Carrega os dois rankings de uma vez no `ngOnInit` e alterna a exibição entre
 * eles com uma aba controlada por signal — sem nova chamada à API ao trocar de
 * aba.
 */
@Component({
  selector: 'app-ranking',
  imports: [RouterLink],
  template: `
    <h1 class="text-2xl font-bold mb-1">Rankings</h1>
    <p class="text-slate-500 text-sm mb-6">As ideias mais votadas e os maiores contribuidores.</p>

    <!-- Abas -->
    <div class="inline-flex rounded-lg border border-slate-200 bg-white p-1 mb-6">
      <button
        type="button"
        (click)="aba.set('ideias')"
        class="px-4 py-1.5 rounded-md text-sm font-medium"
        [class.bg-indigo-600]="aba() === 'ideias'"
        [class.text-white]="aba() === 'ideias'"
      >
        Ideias
      </button>
      <button
        type="button"
        (click)="aba.set('usuarios')"
        class="px-4 py-1.5 rounded-md text-sm font-medium"
        [class.bg-indigo-600]="aba() === 'usuarios'"
        [class.text-white]="aba() === 'usuarios'"
      >
        Usuários
      </button>
    </div>

    @if (aba() === 'ideias') {
      <ol class="space-y-2">
        @for (item of ideias(); track item.id) {
          <li class="flex items-center gap-4 bg-white rounded-lg border border-slate-200 px-4 py-3">
            <span class="text-lg font-bold text-slate-300 w-8">{{ item.posicao }}º</span>
            <a [routerLink]="['/ideias', item.id]" class="flex-1 font-medium hover:text-indigo-600">
              {{ item.titulo }}
              <span class="block text-xs text-slate-400 font-normal">por {{ item.autor.nome }}</span>
            </a>
            <span class="text-indigo-700 font-semibold">▲ {{ item.totalVotos }}</span>
          </li>
        } @empty {
          <p class="text-slate-400">Ainda não há ideias votadas.</p>
        }
      </ol>
    } @else {
      <ol class="space-y-2">
        @for (item of usuarios(); track item.id) {
          <li class="flex items-center gap-4 bg-white rounded-lg border border-slate-200 px-4 py-3">
            <span class="text-lg font-bold text-slate-300 w-8">{{ item.posicao }}º</span>
            <span class="flex-1 font-medium">
              {{ item.nome }}
              <span class="block text-xs text-slate-400 font-normal"
                >{{ item.totalIdeias }} ideia(s)</span
              >
            </span>
            <span class="text-indigo-700 font-semibold">{{ item.totalVotosRecebidos }} votos</span>
          </li>
        } @empty {
          <p class="text-slate-400">Ainda não há contribuidores.</p>
        }
      </ol>
    }
  `,
})
export class Ranking implements OnInit {
  private readonly rankingService = inject(RankingService);

  protected readonly aba = signal<Aba>('ideias');
  protected readonly ideias = signal<RankingIdeiaResponse[]>([]);
  protected readonly usuarios = signal<RankingUsuarioResponse[]>([]);

  ngOnInit(): void {
    this.rankingService.ideias().subscribe((lista) => this.ideias.set(lista));
    this.rankingService.usuarios().subscribe((lista) => this.usuarios.set(lista));
  }
}
