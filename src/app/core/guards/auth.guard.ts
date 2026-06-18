import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthService } from '../services/auth.service';
import { NotificationService } from '../services/notification.service';

/**
 * Guard funcional que protege rotas exigindo usuário autenticado.
 *
 * Retornar `true` libera a navegação; retornar um `UrlTree` (via
 * `router.parseUrl`) redireciona. Aqui, se não houver sessão, avisamos o
 * usuário e mandamos para o login.
 *
 * Uso na rota:
 *   { path: 'ideias/nova', component: ..., canActivate: [authGuard] }
 */
export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const notifications = inject(NotificationService);

  if (auth.autenticado()) {
    return true;
  }

  notifications.erro('Você precisa estar logado para acessar esta página.');
  return router.parseUrl('/login');
};
