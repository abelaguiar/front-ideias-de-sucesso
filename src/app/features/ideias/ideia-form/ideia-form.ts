import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';

import { IdeiaService } from '../../../core/services/ideia.service';
import { NotificationService } from '../../../core/services/notification.service';

/**
 * Formulário de criação de ideia (`/ideias/nova`, protegida pelo authGuard).
 *
 * Validações espelham CriarIdeiaRequest do backend:
 *   - titulo:    5 a 150 caracteres
 *   - descricao: 20 a 2000 caracteres
 *
 * Mostramos um contador de caracteres da descrição para guiar o usuário a
 * cumprir o mínimo exigido pela API.
 */
@Component({
  selector: 'app-ideia-form',
  imports: [ReactiveFormsModule],
  template: `
    <div class="max-w-2xl mx-auto">
      <h1 class="text-2xl font-bold mb-1">Nova ideia</h1>
      <p class="text-slate-500 text-sm mb-6">Descreva sua ideia de forma clara para receber votos.</p>

      <form
        [formGroup]="form"
        (ngSubmit)="enviar()"
        class="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-5"
      >
        <div>
          <label class="block text-sm font-medium mb-1" for="titulo">Título</label>
          <input
            id="titulo"
            type="text"
            formControlName="titulo"
            class="w-full rounded-md border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="Um título curto e chamativo"
          />
          @if (invalido('titulo')) {
            <p class="text-red-600 text-xs mt-1">O título deve ter entre 5 e 150 caracteres.</p>
          }
        </div>

        <div>
          <label class="block text-sm font-medium mb-1" for="descricao">Descrição</label>
          <textarea
            id="descricao"
            formControlName="descricao"
            rows="6"
            class="w-full rounded-md border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="Explique o problema que resolve e como funciona (mínimo 20 caracteres)"
          ></textarea>
          <div class="flex justify-between mt-1">
            @if (invalido('descricao')) {
              <p class="text-red-600 text-xs">A descrição deve ter entre 20 e 2000 caracteres.</p>
            } @else {
              <span></span>
            }
            <span class="text-xs text-slate-400">{{ form.value.descricao?.length ?? 0 }}/2000</span>
          </div>
        </div>

        <div class="flex gap-3">
          <button
            type="submit"
            [disabled]="enviando()"
            class="rounded-md bg-indigo-600 text-white px-5 py-2.5 font-medium hover:bg-indigo-700 disabled:opacity-50"
          >
            {{ enviando() ? 'Publicando...' : 'Publicar ideia' }}
          </button>
          <button
            type="button"
            (click)="cancelar()"
            class="rounded-md border border-slate-300 px-5 py-2.5 font-medium hover:bg-slate-50"
          >
            Cancelar
          </button>
        </div>
      </form>
    </div>
  `,
})
export class IdeiaForm {
  private readonly fb = inject(FormBuilder);
  private readonly ideiaService = inject(IdeiaService);
  private readonly router = inject(Router);
  private readonly notifications = inject(NotificationService);

  protected readonly enviando = signal(false);

  protected readonly form = this.fb.nonNullable.group({
    titulo: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(150)]],
    descricao: ['', [Validators.required, Validators.minLength(20), Validators.maxLength(2000)]],
  });

  protected invalido(campo: string): boolean {
    const c = this.form.get(campo);
    return !!c && c.invalid && c.touched;
  }

  enviar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.enviando.set(true);
    this.ideiaService.criar(this.form.getRawValue()).subscribe({
      next: (ideia) => {
        this.notifications.sucesso('Ideia publicada!');
        this.router.navigate(['/ideias', ideia.id]);
      },
      error: () => this.enviando.set(false),
    });
  }

  cancelar(): void {
    this.router.navigate(['/ideias']);
  }
}
