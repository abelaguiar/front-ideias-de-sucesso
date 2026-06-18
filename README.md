# Front Ideias de Sucesso

Front-end **Angular 22 + Tailwind CSS** que consome a API REST
[**Ideias de Sucesso**](../api-ideias-de-sucesso) (Java 21 + Spring Boot 3): cadastro
e login com JWT, publicação e votação de ideias, e rankings.

O código é comentado e organizado em camadas para servir também de **material de
estudo de Angular moderno** (standalone components, Signals, interceptors,
guards, lazy loading). Veja os PRDs em [`docs/`](docs/README.md).

---

## Pré-requisitos

- Node.js 20+ e npm
- A **API rodando** em `http://localhost:8080` (o front usa um proxy de dev que
  encaminha `/api` para lá). Na pasta da API:

  ```bash
  cd ../api-ideias-de-sucesso
  docker compose up -d --build
  ```

## Rodando o front

```bash
npm install     # primeira vez (já instalado se o projeto veio pronto)
npm start       # ng serve com proxy → http://localhost:4200
```

Abra `http://localhost:4200`. O app recarrega sozinho ao editar os fontes.

## Build de produção

```bash
npm run build   # gera dist/front-ideias-de-sucesso
```

## Testes

```bash
npm test
```

---

## Como o front conversa com a API

```
Navegador (4200) ──/api/v1/...──► proxy do Angular ──► API Spring Boot (8080)
```

- **Base URL** vem de `src/environments/` (relativa em dev, completa em prod).
- O **JWT** é anexado automaticamente pelo `authInterceptor`.
- **Erros** da API viram toasts no `errorInterceptor`.
- O proxy de dev (`proxy.conf.json`) evita CORS — a API não o habilita.

Detalhes completos em [`docs/PRD-03-integracao-api.md`](docs/PRD-03-integracao-api.md).

## Estrutura

```
src/app/
├── core/        # models (DTOs), services, interceptors, guards  — sem UI
├── features/    # telas: auth, ideias, ranking
├── shared/      # navbar, toasts
├── app.config.ts / app.routes.ts / app.ts
```

A arquitetura completa está em [`docs/PRD-02-arquitetura-front.md`](docs/PRD-02-arquitetura-front.md).

## Documentação (PRDs)

| # | Documento |
|---|-----------|
| 01 | [Visão Geral](docs/PRD-01-visao-geral-front.md) |
| 02 | [Arquitetura do Front](docs/PRD-02-arquitetura-front.md) |
| 03 | [Integração com a API Java](docs/PRD-03-integracao-api.md) |
| 04 | [Autenticação JWT](docs/PRD-04-autenticacao-jwt.md) |
| 05 | [Guia de Aprendizado](docs/PRD-05-guia-aprendizado.md) |
