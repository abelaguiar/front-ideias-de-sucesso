# Front Ideias de Sucesso — Documentação

Front-end Angular que consome a API REST **[Ideias de Sucesso](../../api-ideias-de-sucesso)** (Java + Spring Boot).

Esta pasta reúne os PRDs (Product Requirement Documents) que descrevem **como o
front foi pensado**, **como ele se conecta à API Java** e **como o código está
organizado para servir de material de estudo**.

## Documentos

| # | Documento | Conteúdo |
|---|-----------|----------|
| 01 | [Visão Geral](PRD-01-visao-geral-front.md) | Objetivo, escopo, stack, telas e critérios de aceite |
| 02 | [Arquitetura do Front](PRD-02-arquitetura-front.md) | Estrutura de pastas, camadas, Signals, roteamento, fluxo de dados |
| 03 | [Integração com a API Java](PRD-03-integracao-api.md) | Mapa endpoint→serviço, DTOs, paginação, CORS/proxy, tratamento de erros |
| 04 | [Autenticação JWT](PRD-04-autenticacao-jwt.md) | Fluxo de login, interceptor, guard, persistência de sessão |
| 05 | [Guia de Aprendizado](PRD-05-guia-aprendizado.md) | Roteiro de leitura do código, conceitos Angular e exercícios |

## Relação com o back-end

```
api-ideias-de-sucesso/        # API Java (Spring Boot) — a fonte da verdade
front-ideias-de-sucesso/  # Este projeto Angular — consome a API
```

Os contratos do front (`src/app/core/models/api.models.ts`) espelham 1‑para‑1 os
`record`s de DTO do back-end. Sempre que a API mudar, comece atualizando esse
arquivo.
