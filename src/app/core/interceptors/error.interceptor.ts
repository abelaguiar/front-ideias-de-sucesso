import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

import { ApiErrorResponse } from '../models/api.models';
import { AuthService } from '../services/auth.service';
import { NotificationService } from '../services/notification.service';

/**
 * Interceptor de tratamento de erros HTTP, centralizado.
 *
 * Objetivos:
 *   - Traduzir o envelope de erro do backend (ApiErrorResponse) em uma mensagem
 *     amigável e mostrá-la via NotificationService (toast).
 *   - Reagir a 401 (token inválido/expirado) deslogando e mandando para /login.
 *
 * No fim, re-lançamos o erro com `throwError` para que o componente que disparou
 * a chamada ainda possa reagir (ex.: parar um spinner) se quiser.
 */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const notifications = inject(NotificationService);
  const auth = inject(AuthService);
  const router = inject(Router);

  return next(req).pipe(
    catchError((erro: HttpErrorResponse) => {
      const mensagem = extrairMensagem(erro);

      if (erro.status === 401) {
        // Token expirado ou ausente em rota protegida: limpa a sessão e
        // redireciona. Evita o usuário "preso" com um token morto.
        auth.logout();
        router.navigate(['/login']);
      }

      notifications.erro(mensagem);
      return throwError(() => erro);
    }),
  );
};

/**
 * Extrai a melhor mensagem possível do erro. O backend devolve sempre um
 * ApiErrorResponse com `message`; mas tratamos também o caso de o servidor
 * estar fora do ar (status 0).
 */
function extrairMensagem(erro: HttpErrorResponse): string {
  if (erro.status === 0) {
    return 'Não foi possível conectar à API. Ela está rodando em localhost:8080?';
  }
  const corpo = erro.error as ApiErrorResponse | null;
  if (corpo?.message) {
    return corpo.message;
  }
  return 'Ocorreu um erro inesperado. Tente novamente.';
}
