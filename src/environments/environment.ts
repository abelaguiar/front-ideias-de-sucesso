/*
 * Configuração de PRODUÇÃO.
 *
 * Este é o arquivo padrão importado pela aplicação. Durante o build de produção
 * ele é usado como está; durante `ng serve` (desenvolvimento) o Angular o
 * substitui por `environment.development.ts` via "fileReplacements" no
 * angular.json.
 *
 * Em produção o front e a API normalmente ficam em domínios/origens diferentes,
 * então aqui apontamos para a URL pública completa da API. Ajuste conforme o
 * seu deploy.
 */
export const environment = {
  production: true,
  // Ex.: 'https://api.ideiasdesucesso.com/api/v1'
  apiBaseUrl: '/api/v1',
};
