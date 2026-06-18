import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';

import { AuthService } from '../services/auth.service';

/**
 * Interceptor funcional (padrão moderno do Angular) que anexa o JWT em toda
 * requisição saída, quando há sessão.
 *
 * Como funciona o pipeline de interceptors:
 *   - `req` é a requisição que está saindo (imutável).
 *   - `next(req)` a repassa adiante e devolve o Observable da resposta.
 *   - Para "modificar" a requisição, criamos uma cópia com `req.clone(...)`.
 *
 * Resultado: nenhum serviço precisa lembrar de mandar o header Authorization —
 * isso fica centralizado aqui.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = inject(AuthService).obterToken();

  // Sem token? Segue a requisição original sem alterar.
  if (!token) {
    return next(req);
  }

  const autenticada = req.clone({
    setHeaders: { Authorization: `Bearer ${token}` },
  });
  return next(autenticada);
};
