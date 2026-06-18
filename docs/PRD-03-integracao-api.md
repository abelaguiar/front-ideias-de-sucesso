# PRD-03 — Integração com a API Java

Este documento descreve **como o front conversa com o back-end** Spring Boot.

## 1. Endereço base da API

A URL base vive nos arquivos de ambiente, nunca espalhada pelo código:

| Ambiente | `apiBaseUrl`         | Como a chamada chega na API                    |
|----------|----------------------|------------------------------------------------|
| Dev      | `/api/v1` (relativo) | Proxy do Angular encaminha para `localhost:8080` |
| Prod     | URL pública completa | Chamada direta ao host da API                  |

Todos os serviços montam suas rotas a partir de `environment.apiBaseUrl`, ex.:
`${environment.apiBaseUrl}/ideias`.

---

## 2. Mapa endpoint → serviço

Cada método de serviço corresponde a exatamente um endpoint da API.

| Método HTTP | Endpoint                       | Serviço / método             | Auth |
|-------------|--------------------------------|------------------------------|------|
| POST        | `/auth/register`               | `AuthService.registrar()`    | ❌   |
| POST        | `/auth/login`                  | `AuthService.login()`        | ❌   |
| GET         | `/ideias`                      | `IdeiaService.listar()`      | ❌   |
| GET         | `/ideias/{id}`                 | `IdeiaService.buscarPorId()` | ❌   |
| POST        | `/ideias`                      | `IdeiaService.criar()`       | ✅   |
| DELETE      | `/ideias/{id}`                 | `IdeiaService.remover()`     | ✅   |
| POST        | `/ideias/{id}/votar`           | `IdeiaService.votar()`       | ✅   |
| GET         | `/ranking/ideias?limit=`       | `RankingService.ideias()`    | ❌   |
| GET         | `/ranking/usuarios?limit=`     | `RankingService.usuarios()`  | ❌   |

> O JWT das rotas `✅` é anexado automaticamente pelo `authInterceptor` — os
> serviços **não** lidam com o header `Authorization`.

---

## 3. Contratos (DTOs)

`core/models/api.models.ts` espelha os `record`s do back-end. Mapeamento de tipos:

| Java         | TypeScript | Observação                                   |
|--------------|------------|----------------------------------------------|
| `UUID`       | `string`   | JSON serializa como texto                    |
| `Instant`    | `string`   | ISO-8601; convertido com `DatePipe`/`Date`   |
| `int`/`long` | `number`   | —                                            |
| `record`     | `interface`| Tipos `*Request` (envio) e `*Response` (recebimento) |

### Paginação (Spring `Pageable`)

`GET /ideias` aceita `?page=&size=&sort=` e devolve um envelope:

```jsonc
{
  "content": [ /* IdeiaResponse[] */ ],
  "page": 0, "size": 10,
  "totalElements": 42, "totalPages": 5
}
```

No front isso é `PageResponse<IdeiaResponse>`, e `IdeiaService.listar()` monta os
`HttpParams` (`page`, `size`, `sort=criadoEm,desc`).

---

## 4. CORS e o proxy de desenvolvimento

O back-end **não** habilita CORS. Se o front (em `localhost:4200`) chamasse
`localhost:8080` diretamente, o navegador bloquearia por política de mesma
origem.

**Solução em dev:** o proxy do Angular (`proxy.conf.json`, ligado no
`angular.json`). Toda requisição para `/api/...` sai de `localhost:4200`, e o
dev-server a repassa para `localhost:8080`. Para o navegador, é tudo a mesma
origem — sem CORS.

```
Navegador ──/api/v1/ideias──► dev-server (4200) ──proxy──► API (8080)
```

**Em produção** há duas opções:
1. Servir o front e a API atrás do mesmo domínio/reverse-proxy (Nginx) — mantém
   o caminho relativo `/api/v1` e dispensa CORS.
2. Hospedar em domínios diferentes e **habilitar CORS no Spring** para a origem
   do front (adicionar um `CorsConfigurationSource` no `SecurityConfig`).

---

## 5. Tratamento de erros

O back-end devolve um envelope padronizado (`ApiErrorResponse`) em toda falha:

```jsonc
{ "timestamp": "...", "status": 409, "error": "Conflict",
  "message": "Você já votou nesta ideia", "path": "/api/v1/ideias/.../votar" }
```

O `errorInterceptor` centraliza a reação:

| Status da API        | Significado típico              | Reação do front                          |
|----------------------|---------------------------------|------------------------------------------|
| `401 Unauthorized`   | token ausente/expirado          | `logout()` + redireciona para `/login`   |
| `403 Forbidden`      | sem permissão (ex.: não é dono) | toast com a mensagem                      |
| `409 Conflict`       | e-mail duplicado / voto repetido| toast com a mensagem                      |
| `400 Bad Request`    | regra de negócio (auto-voto)    | toast com a mensagem                      |
| `422 Unprocessable`  | validação de campos            | toast com a mensagem                      |
| `0` (sem resposta)   | API fora do ar                  | toast "não foi possível conectar à API"  |

O componente que disparou a chamada só precisa tratar o *fluxo feliz* e, no
`error`, liberar estados locais (ex.: `enviando.set(false)`).
