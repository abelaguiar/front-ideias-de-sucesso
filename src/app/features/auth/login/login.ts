import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';

/**
 * Tela de login.
 *
 * Usa Reactive Forms: o formulário é descrito em TypeScript (`form`), com
 * validações declarativas. O template apenas liga os inputs aos controles e
 * mostra os erros. As mensagens de erro da API (ex.: 401) são exibidas pelo
 * errorInterceptor, então aqui só cuidamos do fluxo feliz e do estado de
 * carregamento.
 */
@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="max-w-md mx-auto bg-white rounded-xl border border-slate-200 p-6 sm:p-8">
      <h1 class="text-2xl font-bold mb-1">Entrar</h1>
      <p class="text-slate-500 text-sm mb-6">Acesse para criar ideias e votar.</p>

      <form [formGroup]="form" (ngSubmit)="enviar()" class="space-y-4">
        <div>
          <label class="block text-sm font-medium mb-1" for="email">E-mail</label>
          <input
            id="email"
            type="email"
            formControlName="email"
            class="w-full rounded-md border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="voce@email.com"
          />
          @if (invalido('email')) {
            <p class="text-red-600 text-xs mt-1">Informe um e-mail válido.</p>
          }
        </div>

        <div>
          <label class="block text-sm font-medium mb-1" for="senha">Senha</label>
          <input
            id="senha"
            type="password"
            formControlName="senha"
            class="w-full rounded-md border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="••••••••"
          />
          @if (invalido('senha')) {
            <p class="text-red-600 text-xs mt-1">Informe sua senha.</p>
          }
        </div>

        <button
          type="submit"
          [disabled]="enviando()"
          class="w-full rounded-md bg-indigo-600 text-white py-2.5 font-medium hover:bg-indigo-700 disabled:opacity-50"
        >
          {{ enviando() ? 'Entrando...' : 'Entrar' }}
        </button>
      </form>

      <p class="text-sm text-slate-500 mt-6 text-center">
        Não tem conta?
        <a routerLink="/registro" class="text-indigo-600 hover:underline">Cadastre-se</a>
      </p>
    </div>
  `,
})
export class Login {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly notifications = inject(NotificationService);

  /** Sinaliza requisição em andamento para desabilitar o botão. */
  protected readonly enviando = signal(false);

  protected readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    senha: ['', [Validators.required]],
  });

  /** Helper: o controle foi tocado e está inválido? Usado para mostrar erros. */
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
    this.auth.login(this.form.getRawValue()).subscribe({
      next: () => {
        this.notifications.sucesso('Bem-vindo de volta!');
        this.router.navigate(['/ideias']);
      },
      // O erro já é exibido pelo errorInterceptor; aqui só liberamos o botão.
      error: () => this.enviando.set(false),
    });
  }
}
