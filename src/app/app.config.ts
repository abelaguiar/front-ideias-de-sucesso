import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';

import { routes } from './app.routes';
import { authInterceptor } from './core/interceptors/auth.interceptor';
import { errorInterceptor } from './core/interceptors/error.interceptor';

/**
 * Configuração raiz da aplicação (substitui o antigo AppModule).
 *
 * - `provideRouter(routes)`  -> habilita o roteamento.
 * - `provideHttpClient(...)` -> habilita o HttpClient e registra os
 *   interceptors funcionais. A ORDEM importa: o `authInterceptor` roda primeiro
 *   (anexa o token na ida); o `errorInterceptor` envolve a resposta e captura
 *   falhas na volta.
 */
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(withInterceptors([authInterceptor, errorInterceptor])),
  ],
};
