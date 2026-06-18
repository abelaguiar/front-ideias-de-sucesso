import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { IdeiaService } from '../../../core/services/ideia.service';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';
import { IdeiaResponse } from '../../../core/models/api.models';

/**
 * Detalhe de uma ideia (`/ideias/:id`).
 *
 * Lê o `id` da URL via ActivatedRoute, busca a ideia na API e permite votar e —
 * se o usuário logado for o autor — remover. A checagem de "sou o dono?" é só
 * para mostrar/esconder o botão; a segurança real é do backend, que devolve 403
 * se alguém tentar remover a ideia de outro.
 */
@Component({
  selector: 'app-ideia-detail',
  imports: [DatePipe, RouterLink],
  template: `
    @if (carregando()) {
      <p class="text-slate-400">Carregando...</p>
    } @else if (ideia(); as i) {
      <a routerLink="/ideias" class="text-sm text-indigo-600 hover:underline">← Voltar para a lista</a>

      <article class="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 mt-4">
        <h1 class="text-3xl font-bold">{{ i.titulo }}</h1>
        <p class="text-slate-400 text-sm mt-2">
          por {{ i.autor.nome }} · {{ i.criadoEm | date: 'dd/MM/yyyy HH:mm' }}
        </p>

        <p class="text-slate-700 mt-6 whitespace-pre-line leading-relaxed">{{ i.descricao }}</p>

        <div class="flex items-center gap-3 mt-8 pt-6 border-t border-slate-100">
          <button
            type="button"
            (click)="votar(i)"
            class="flex items-center gap-2 rounded-full bg-indigo-600 text-white px-5 py-2 font-medium hover:bg-indigo-700"
          >
            ▲ Votar · {{ i.totalVotos }}
          </button>

          @if (souDono(i)) {
            <button
              type="button"
              (click)="remover(i)"
              class="rounded-full border border-red-300 text-red-600 px-5 py-2 font-medium hover:bg-red-50"
            >
              Remover
            </button>
          }
        </div>
      </article>
    } @else {
      <p class="text-slate-400">Ideia não encontrada.</p>
    }
  `,
})
export class IdeiaDetail implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly ideiaService = inject(IdeiaService);
  private readonly auth = inject(AuthService);
  private readonly notifications = inject(NotificationService);

  protected readonly ideia = signal<IdeiaResponse | null>(null);
  protected readonly carregando = signal(true);

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.carregando.set(false);
      return;
    }
    this.ideiaService.buscarPorId(id).subscribe({
      next: (i) => {
        this.ideia.set(i);
        this.carregando.set(false);
      },
      error: () => this.carregando.set(false),
    });
  }

  /** Compara o autor da ideia com o usuário logado. */
  protected souDono(i: IdeiaResponse): boolean {
    return this.auth.usuario()?.id === i.autor.id;
  }

  votar(i: IdeiaResponse): void {
    if (!this.auth.autenticado()) {
      this.notifications.erro('Faça login para votar.');
      return;
    }
    this.ideiaService.votar(i.id).subscribe({
      next: (voto) => {
        this.notifications.sucesso(voto.mensagem);
        this.ideia.update((atual) => (atual ? { ...atual, totalVotos: voto.totalVotos } : atual));
      },
      error: () => {},
    });
  }

  remover(i: IdeiaResponse): void {
    if (!confirm('Tem certeza que deseja remover esta ideia?')) {
      return;
    }
    this.ideiaService.remover(i.id).subscribe({
      next: () => {
        this.notifications.sucesso('Ideia removida.');
        this.router.navigate(['/ideias']);
      },
      error: () => {},
    });
  }
}
