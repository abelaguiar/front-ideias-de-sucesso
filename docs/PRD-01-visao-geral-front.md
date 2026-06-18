# PRD-01 — Visão Geral do Front

## Identificação

| Campo    | Valor                          |
|----------|--------------------------------|
| Projeto  | Front Ideias de Sucesso        |
| Versão   | 1.0.0                          |
| Autor    | Abel Aguiar                    |
| Data     | 2026-06-17                     |
| Stack    | Angular 22 + TypeScript + Tailwind CSS v4 |
| Back-end | [Ideias de Sucesso](../../api-ideias-de-sucesso) (Java 21 + Spring Boot 3) |

---

## 1. Objetivo

Construir uma interface web (SPA — *Single Page Application*) que consuma a API
REST "Ideias de Sucesso", permitindo ao usuário cadastrar-se, autenticar-se,
publicar ideias, votar e acompanhar rankings — tudo a partir do navegador.

Objetivo secundário e igualmente importante: **servir de material didático**. O
código é fortemente comentado e organizado em camadas claras para que se possa
aprender Angular moderno (standalone components, Signals, interceptors, guards,
lazy loading) lendo o projeto.

---

## 2. Escopo

### Inclui
- Cadastro e login de usuários (JWT armazenado no `localStorage`)
- Listagem paginada de ideias (rota pública)
- Detalhe de uma ideia (rota pública)
- Criação de ideia (rota protegida)
- Voto em ideias (requer login)
- Remoção de ideia pelo autor
- Rankings de ideias mais votadas e de usuários contribuintes
- Notificações (toasts) de sucesso/erro
- Tratamento centralizado de erros da API

### Não inclui (fora de escopo v1.0)
- Edição de ideia (a API v1 não expõe `PUT /ideias/{id}`)
- Perfil de usuário / página "minhas ideias"
- Renovação automática de token (*refresh token* — a API não fornece)
- SSR (renderização no servidor) — o app é 100% client-side
- Testes E2E

---

## 3. Telas e rotas

| Rota             | Tela              | Auth | Descrição                                |
|------------------|-------------------|------|------------------------------------------|
| `/` → `/ideias`  | —                 | ❌   | Redireciona para a lista                 |
| `/ideias`        | Lista de ideias   | ❌   | Cards paginados, com voto rápido         |
| `/ideias/nova`   | Formulário        | ✅   | Criar ideia (protegida por `authGuard`)  |
| `/ideias/:id`    | Detalhe           | ❌   | Descrição completa, votar, remover (dono)|
| `/ranking`       | Rankings          | ❌   | Abas: ideias mais votadas / usuários     |
| `/login`         | Login             | ❌   | Autenticação                             |
| `/registro`      | Cadastro          | ❌   | Criação de conta                         |

---

## 4. Stack tecnológica

| Camada         | Tecnologia                          | Por quê                                  |
|----------------|-------------------------------------|------------------------------------------|
| Framework      | Angular 22 (standalone + Signals)   | Moderno, tipado, sem NgModules           |
| Linguagem      | TypeScript                          | Tipos batem com os DTOs da API           |
| Estilo         | Tailwind CSS v4                     | Produtivo; estilos junto da marcação     |
| HTTP           | `@angular/common/http` + interceptors | Cliente HTTP com JWT e erros centralizados |
| Estado         | Signals (`signal`, `computed`)      | Reatividade simples, sem libs externas   |
| Formulários    | Reactive Forms                      | Validação declarativa espelhando a API   |
| Build/Dev      | Angular CLI (esbuild/Vite)          | Build rápido, proxy de dev integrado     |

---

## 5. Critérios de aceite

- [ ] `ng build` conclui sem erros.
- [ ] Com a API no ar (`localhost:8080`), é possível cadastrar, logar, criar
      ideia, votar e ver rankings pela interface.
- [ ] Rotas protegidas redirecionam visitantes anônimos para `/login`.
- [ ] Erros da API aparecem como toast com a mensagem vinda do back-end.
- [ ] A sessão persiste ao recarregar a página (até o token expirar).
