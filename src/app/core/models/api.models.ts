/*
 * =============================================================================
 *  Contratos (DTOs) da API "Ideias de Sucesso"
 * =============================================================================
 *
 * Cada interface aqui espelha um `record` Java do backend Spring Boot. Manter o
 * front fortemente tipado contra os contratos da API é o que dá segurança: se a
 * forma de uma resposta mudar, o TypeScript acusa o erro em tempo de compilação.
 *
 * Observações de mapeamento Java -> TypeScript:
 *   - `UUID`    -> `string`  (o JSON sempre serializa UUID como texto)
 *   - `Instant` -> `string`  (vem como ISO-8601, ex.: "2026-06-17T12:00:00Z").
 *                            Convertemos para `Date` na hora de exibir.
 *   - `int`/`long` -> `number`
 *
 * Convenção: tipos que o front ENVIA terminam em `Request`; tipos que o front
 * RECEBE terminam em `Response` — exatamente como no backend.
 */

// ----------------------------------------------------------------------------
// Requests (corpo enviado pelo front)
// ----------------------------------------------------------------------------

/** POST /api/v1/auth/register */
export interface CadastroUsuarioRequest {
  nome: string;
  email: string;
  senha: string;
}

/** POST /api/v1/auth/login */
export interface LoginRequest {
  email: string;
  senha: string;
}

/** POST /api/v1/ideias */
export interface CriarIdeiaRequest {
  titulo: string;
  descricao: string;
}

// ----------------------------------------------------------------------------
// Responses (corpo recebido da API)
// ----------------------------------------------------------------------------

/** Autor resumido embutido em ideias, rankings e no token. */
export interface AutorResponse {
  id: string;
  nome: string;
}

/** Retorno de POST /api/v1/auth/register. */
export interface UsuarioResponse {
  id: string;
  nome: string;
  email: string;
  criadoEm: string;
}

/** Retorno de POST /api/v1/auth/login — o JWT e os dados do usuário logado. */
export interface TokenResponse {
  token: string;
  tipo: string; // sempre "Bearer"
  expiracao: string; // Instant ISO
  usuario: AutorResponse;
}

/** Uma ideia completa (lista, detalhe e criação). */
export interface IdeiaResponse {
  id: string;
  titulo: string;
  descricao: string;
  autor: AutorResponse;
  totalVotos: number;
  criadoEm: string;
}

/**
 * Envelope de paginação devolvido por GET /api/v1/ideias.
 * Genérico em `T` porque o backend usa o mesmo PageResponse<T> para qualquer
 * coleção paginada.
 */
export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

/** Item do ranking de ideias mais votadas. */
export interface RankingIdeiaResponse {
  posicao: number;
  id: string;
  titulo: string;
  autor: AutorResponse;
  totalVotos: number;
}

/** Item do ranking de usuários que mais receberam votos. */
export interface RankingUsuarioResponse {
  posicao: number;
  id: string;
  nome: string;
  totalIdeias: number;
  totalVotosRecebidos: number;
}

/** Retorno de POST /api/v1/ideias/{id}/votar. */
export interface VotoResponse {
  ideiaId: string;
  totalVotos: number;
  mensagem: string;
}

/**
 * Envelope de erro padrão da API. Todo erro tratado pelo
 * GlobalExceptionHandler do backend chega neste formato — o interceptor de erro
 * do front usa o campo `message` para exibir feedback ao usuário.
 */
export interface ApiErrorResponse {
  timestamp: string;
  status: number;
  error: string;
  message: string;
  path: string;
}
