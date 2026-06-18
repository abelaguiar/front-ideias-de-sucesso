# PRD-05 — Guia de Aprendizado

Este projeto foi escrito para ser **lido**. Use este roteiro para estudar
Angular moderno a partir do código real.

## 1. Ordem de leitura sugerida

Siga o caminho que um dado percorre, de fora para dentro:

1. **`src/main.ts` → `app/app.config.ts`** — como a aplicação sobe e quais
   providers globais existem (router, HttpClient, interceptors).
2. **`app/app.ts`** — o "shell": navbar + `<router-outlet>` + toasts.
3. **`app/app.routes.ts`** — o mapa de telas e o *lazy loading*.
4. **`core/models/api.models.ts`** — os contratos (DTOs) que tipam tudo.
5. **`core/services/*.ts`** — onde as chamadas HTTP realmente acontecem.
6. **`core/interceptors/*` e `core/guards/*`** — as preocupações transversais
   (token, erros, proteção de rota).
7. **`features/**`** — finalmente, as telas, agora que você entende o que elas
   consomem.

## 2. Conceitos Angular cobertos (e onde vê-los)

| Conceito                       | Onde estudar                                  |
|--------------------------------|-----------------------------------------------|
| Standalone components          | qualquer componente em `features/`            |
| Signals (`signal`/`computed`)  | `auth.service.ts`, `ideia-list.ts`            |
| Injeção de dependência (`inject`) | todos os serviços e componentes            |
| HttpClient + tipos genéricos   | `ideia.service.ts` (`PageResponse<T>`)        |
| Interceptors funcionais        | `core/interceptors/`                          |
| Guards funcionais              | `core/guards/auth.guard.ts`                   |
| Reactive Forms + validação     | `login.ts`, `registro.ts`, `ideia-form.ts`    |
| Controle de fluxo no template  | `@if`, `@for`, `@empty` em vários componentes  |
| Lazy loading de rotas          | `app.routes.ts` (`loadComponent`)             |
| Pipes (formatação)             | `DatePipe` em `ideia-list.ts`/`ideia-detail.ts` |

## 3. Padrões adotados (e por quê)

- **Estado privado + leitura pública.** Serviços guardam estado em signals
  privados (`_sessao`) e expõem apenas `computed` somente leitura. Componentes
  não conseguem corromper o estado do serviço.
- **Serviços "burros" de HTTP.** Cada método mapeia um endpoint e nada mais
  (sem token, sem toast). Isso os torna triviais de ler e testar.
- **Preocupações transversais centralizadas.** Token e erros vivem em
  interceptors — não se repetem em cada chamada.
- **Componentes tratam só o fluxo feliz.** O erro já vira toast no interceptor;
  o componente só libera estados locais no callback de `error`.

## 4. Exercícios para fixar

Tente implementar (do mais simples ao mais completo):

1. **Ordenação na lista.** Adicione um seletor que troque o `sort` em
   `IdeiaService.listar()` (ex.: por mais votados — `totalVotos,desc`).
2. **Estado de "carregando" global.** Crie um signal de loading incrementado por
   um interceptor a cada request e zerado ao terminar; mostre uma barra no topo.
3. **Página "Minhas ideias".** Filtre, no front, as ideias cujo `autor.id` é o
   do usuário logado (a API não tem esse filtro — bom exercício de limites).
4. **Confirmar voto otimista com rollback.** Incremente o contador antes da
   resposta e reverta se a API falhar.
5. **Testes.** Escreva um teste de `AuthService` mockando o `HttpClient` e
   verifique que `autenticado()` vira `true` após `login()`.

## 5. Comandos úteis

```bash
npm start        # ng serve com proxy → http://localhost:4200
npm run build    # build de produção em dist/
npm test         # testes unitários (Karma/Jasmine)
```

> Para o app funcionar de verdade, suba a API antes:
> na pasta `../api-ideias-de-sucesso`, rode `docker compose up -d --build`.
