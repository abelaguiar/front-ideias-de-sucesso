import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';

/**
 * Tela de cadastro.
 *
 * As validações espelham as do backend (CadastroUsuarioRequest):
 *   - nome:  2 a 100 caracteres
 *   - email: formato válido, até 150
 *   - senha: mínimo 8 caracteres
 *
 * Validar no front melhora a experiência (feedback imediato), mas o backend
 * continua sendo a fonte da verdade — ele revalida tudo.
 */
@Component({
  selector: 'app-registro',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="max-w-md mx-auto bg-white rounded-xl border border-slate-200 p-6 sm:p-8">
      <h1 class="text-2xl font-bold mb-1">Criar conta</h1>
      <p class="text-slate-500 text-sm mb-6">É rápido. Depois você já pode publicar ideias.</p>

      <form [formGroup]="form" (ngSubmit)="enviar()" class="space-y-4">
        <div>
          <label class="block text-sm font-medium mb-1" for="nome">Nome</label>
          <input
            id="nome"
            type="text"
            formControlName="nome"
            class="w-full rounded-md border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="Seu nome"
          />
          @if (invalido('nome')) {
            <p class="text-red-600 text-xs mt-1">O nome deve ter entre 2 e 100 caracteres.</p>
          }
        </div>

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
            placeholder="Mínimo 8 caracteres"
          />
          @if (invalido('senha')) {
            <p class="text-red-600 text-xs mt-1">A senha deve ter no mínimo 8 caracteres.</p>
          }
        </div>

        <button
          type="submit"
          [disabled]="enviando()"
          class="w-full rounded-md bg-indigo-600 text-white py-2.5 font-medium hover:bg-indigo-700 disabled:opacity-50"
        >
          {{ enviando() ? 'Criando...' : 'Criar conta' }}
        </button>
      </form>

      <p class="text-sm text-slate-500 mt-6 text-center">
        Já tem conta?
        <a routerLink="/login" class="text-indigo-600 hover:underline">Entrar</a>
      </p>
    </div>
  `,
})
export class Registro {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly notifications = inject(NotificationService);

  protected readonly enviando = signal(false);

  protected readonly form = this.fb.nonNullable.group({
    nome: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(150)]],
    senha: ['', [Validators.required, Validators.minLength(8)]],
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
    this.auth.registrar(this.form.getRawValue()).subscribe({
      next: () => {
        // O register NÃO autentica; mandamos o usuário para o login.
        this.notifications.sucesso('Conta criada! Faça login para continuar.');
        this.router.navigate(['/login']);
      },
      error: () => this.enviando.set(false),
    });
  }
}
