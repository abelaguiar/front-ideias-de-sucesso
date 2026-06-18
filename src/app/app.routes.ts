import { Routes } from '@angular/router';

import { authGuard } from './core/guards/auth.guard';

/**
 * Tabela de rotas da aplicação.
 *
 * Usamos `loadComponent` (lazy loading): cada componente de página só é baixado
 * pelo navegador quando o usuário visita a rota. Isso mantém o bundle inicial
 * pequeno — um bom hábito mesmo em apps pequenos.
 *
 * Rotas protegidas (criar ideia) usam `canActivate: [authGuard]`.
 * A ORDEM importa: rotas mais específicas (`/ideias/nova`) vêm antes das
 * paramétricas (`/ideias/:id`), senão "nova" seria interpretado como um id.
 */
export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'ideias',
  },
  {
    path: 'ideias',
    loadComponent: () => import('./features/ideias/ideia-list/ideia-list').then((m) => m.IdeiaList),
  },
  {
    path: 'ideias/nova',
    canActivate: [authGuard],
    loadComponent: () => import('./features/ideias/ideia-form/ideia-form').then((m) => m.IdeiaForm),
  },
  {
    path: 'ideias/:id',
    loadComponent: () =>
      import('./features/ideias/ideia-detail/ideia-detail').then((m) => m.IdeiaDetail),
  },
  {
    path: 'ranking',
    loadComponent: () => import('./features/ranking/ranking').then((m) => m.Ranking),
  },
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login').then((m) => m.Login),
  },
  {
    path: 'registro',
    loadComponent: () => import('./features/auth/registro/registro').then((m) => m.Registro),
  },
  // Qualquer rota desconhecida volta para a lista de ideias.
  {
    path: '**',
    redirectTo: 'ideias',
  },
];
