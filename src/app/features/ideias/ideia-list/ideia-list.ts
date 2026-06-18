import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';

import { IdeiaService } from '../../../core/services/ideia.service';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';
import { IdeiaResponse, PageResponse } from '../../../core/models/api.models';

/**
 * Lista paginada de ideias (rota pública `/ideias`).
 *
 * Demonstra o ciclo típico de uma tela de listagem:
 *   - estado em signals (`pagina`, `carregando`);
 *   - carregamento no `ngOnInit`;
 *   - paginação chamando a API a cada troca de página;
 *   - ação de voto que exige login.
 */
@Component({
  selector: 'app-ideia-list',
  imports: [RouterLink, DatePipe],
  template: `
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="text-2xl font-bold">Ideias</h1>
        <p class="text-slate-500 text-sm">Explore e vote nas melhores ideias da comunidade.</p>
      </div>
      @if (auth.autenticado()) {
        <a
          routerLink="/ideias/nova"
          class="rounded-md bg-indigo-600 text-white px-4 py-2 text-sm font-medium hover:bg-indigo-700"
          >+ Nova ideia</a
        >
      }
    </div>

    @if (carregando()) {
      <p class="text-slate-400">Carregando ideias...</p>
    } @else if (pagina(); as p) {
      @if (p.content.length === 0) {
        <div class="text-center py-16 text-slate-400">
          Nenhuma ideia ainda. Que tal ser o primeiro a publicar?
        </div>
      } @else {
        <ul class="grid gap-4 sm:grid-cols-2">
          @for (ideia of p.content; track ideia.id) {
            <li class="bg-white rounded-xl border border-slate-200 p-5 flex flex-col">
              <a [routerLink]="['/ideias', ideia.id]" class="font-semibold text-lg hover:text-indigo-600">
                {{ ideia.titulo }}
              </a>
              <p class="text-slate-600 text-sm mt-2 line-clamp-3 flex-1">{{ ideia.descricao }}</p>
              <div class="flex items-center justify-between mt-4 text-sm">
                <span class="text-slate-400">
                  por {{ ideia.autor.nome }} · {{ ideia.criadoEm | date: 'dd/MM/yyyy' }}
                </span>
                <button
                  type="button"
                  (click)="votar(ideia)"
                  class="flex items-center gap-1 rounded-full bg-indigo-50 text-indigo-700 px-3 py-1 font-medium hover:bg-indigo-100"
                >
                  ▲ {{ ideia.totalVotos }}
                </button>
              </div>
            </li>
          }
        </ul>

        <!-- Paginação -->
        <div class="flex items-center justify-center gap-4 mt-8">
          <button
            type="button"
            [disabled]="p.page === 0"
            (click)="irPara(p.page - 1)"
            class="px-3 py-1.5 rounded-md border border-slate-300 text-sm disabled:opacity-40"
          >
            ← Anterior
          </button>
          <span class="text-sm text-slate-500">Página {{ p.page + 1 }} de {{ p.totalPages }}</span>
          <button
            type="button"
            [disabled]="p.page >= p.totalPages - 1"
            (click)="irPara(p.page + 1)"
            class="px-3 py-1.5 rounded-md border border-slate-300 text-sm disabled:opacity-40"
          >
            Próxima →
          </button>
        </div>
      }
    }
  `,
})
export class IdeiaList implements OnInit {
  private readonly ideiaService = inject(IdeiaService);
  protected readonly auth = inject(AuthService);
  private readonly notifications = inject(NotificationService);

  protected readonly pagina = signal<PageResponse<IdeiaResponse> | null>(null);
  protected readonly carregando = signal(false);

  ngOnInit(): void {
    this.irPara(0);
  }

  /** Carrega uma página específica da API. */
  irPara(page: number): void {
    this.carregando.set(true);
    this.ideiaService.listar(page).subscribe({
      next: (p) => {
        this.pagina.set(p);
        this.carregando.set(false);
      },
      error: () => this.carregando.set(false),
    });
  }

  /**
   * Vota numa ideia. Exige login. Em sucesso, atualizamos só o contador da
   * ideia votada na lista em memória — assim não precisamos recarregar a página
   * inteira (atualização "otimista" feita a partir da resposta da API).
   */
  votar(ideia: IdeiaResponse): void {
    if (!this.auth.autenticado()) {
      this.notifications.erro('Faça login para votar.');
      return;
    }

    this.ideiaService.votar(ideia.id).subscribe({
      next: (voto) => {
        this.notifications.sucesso(voto.mensagem);
        this.pagina.update((p) => {
          if (!p) return p;
          const content = p.content.map((i) =>
            i.id === ideia.id ? { ...i, totalVotos: voto.totalVotos } : i,
          );
          return { ...p, content };
        });
      },
      // 409 (já votou), 400 (auto-voto) etc. já viram toast no errorInterceptor.
      error: () => {},
    });
  }
}
