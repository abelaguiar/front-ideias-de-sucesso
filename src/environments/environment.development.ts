/*
 * Configuração de DESENVOLVIMENTO.
 *
 * `apiBaseUrl` é um caminho RELATIVO ('/api/v1') de propósito. Em dev usamos o
 * proxy do Angular (veja `proxy.conf.json`): toda requisição que começa com
 * `/api` é encaminhada para `http://localhost:8080`, onde roda a API Java.
 *
 * Por que proxy em vez de chamar `http://localhost:8080` direto?
 *   - Evita problemas de CORS: para o navegador, a chamada sai e volta da
 *     mesma origem (localhost:4200), então não há requisição cross-origin.
 *   - Mantém o código do front agnóstico de host/porta do backend.
 */
export const environment = {
  production: false,
  apiBaseUrl: '/api/v1',
};
