# PRD-02 — Arquitetura do Front

## 1. Princípio: separar **core**, **features** e **shared**

A estrutura de pastas segue uma divisão por responsabilidade — não por tipo de
arquivo. Isso mantém cada parte coesa e fácil de localizar.

```
src/
├── environments/                 # Configuração por ambiente (dev x prod)
│   ├── environment.ts            #   produção (padrão)
│   └── environment.development.ts#   dev (usado no ng serve, via fileReplacements)
│
├── app/
│   ├── core/                     # "Motor" da aplicação — sem UI
│   │   ├── models/
│   │   │   └── api.models.ts     #   interfaces espelhando os DTOs Java
│   │   ├── services/
│   │   │   ├── auth.service.ts    #   login/registro + estado de sessão (Signals)
│   │   │   ├── ideia.service.ts   #   CRUD + voto de ideias
│   │   │   ├── ranking.service.ts #   rankings
│   │   │   └── notification.service.ts # toasts
│   │   ├── interceptors/
│   │   │   ├── auth.interceptor.ts  #   anexa "Authorization: Bearer <jwt>"
│   │   │   └── error.interceptor.ts #   captura erros HTTP → toast / logout
│   │   └── guards/
│   │       └── auth.guard.ts       #   bloqueia rotas que exigem login
│   │
│   ├── features/                 # Telas (uma pasta por área funcional)
│   │   ├── auth/{login,registro}/
│   │   ├── ideias/{ideia-list,ideia-detail,ideia-form}/
│   │   └── ranking/
│   │
│   ├── shared/                   # UI reutilizável entre features
│   │   ├── navbar/
│   │   └── toasts/
│   │
│   ├── app.ts                    # Componente raiz (shell: navbar+outlet+toasts)
│   ├── app.config.ts             # Providers globais (router, http, interceptors)
│   └── app.routes.ts             # Tabela de rotas (lazy loading)
```

**Regra de dependência:** `features` e `shared` dependem de `core`; `core` não
depende de ninguém. Isso evita ciclos e deixa claro onde mora a lógica de
negócio (services) versus a apresentação (components).

---

## 2. Componentes standalone (sem NgModule)

A partir do Angular 15+ (e padrão no 17+), componentes são **standalone**: cada
um declara suas próprias dependências no array `imports`. Não existe mais
`AppModule`. A configuração global vive em `app.config.ts`:

```ts
export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideHttpClient(withInterceptors([authInterceptor, errorInterceptor])),
  ],
};
```

---

## 3. Estado com Signals

Em vez de `BehaviorSubject`/RxJS para estado de UI, usamos **Signals** — a
primitiva reativa do Angular moderno.

- `signal(x)` — valor reativo mutável. Ex.: `carregando = signal(false)`.
- `computed(fn)` — valor derivado que recalcula sozinho. Ex.:
  `autenticado = computed(() => this._sessao() !== null)`.
- Ler um signal no template (`{{ minhaSignal() }}`) registra uma dependência:
  quando ela muda, só aquele trecho re-renderiza.

O `AuthService` é o melhor exemplo: ele guarda a sessão num signal **privado** e
expõe `usuario`/`autenticado` como `computed` **somente leitura**. A navbar
consome esses computeds e reage a login/logout sem nenhum `subscribe`.

> RxJS continua presente — o `HttpClient` devolve `Observable`. A regra prática:
> **RxJS para fluxo assíncrono (HTTP); Signals para estado de UI.**

---

## 4. Fluxo de dados (exemplo: votar em uma ideia)

```
Componente (IdeiaList)
   │  this.ideiaService.votar(id)
   ▼
IdeiaService  ──HTTP POST /api/v1/ideias/{id}/votar──►  (interceptors)
   │                                                      │ authInterceptor: + Bearer token
   │                                                      ▼
   │                                              API Java (Spring Boot)
   │                                                      │
   ◄──────────── VotoResponse { totalVotos } ─────────────┘
   │  (se erro: errorInterceptor mostra toast)
   ▼
Componente atualiza o signal da lista → template re-renderiza o contador
```

---

## 5. Roteamento e lazy loading

`app.routes.ts` usa `loadComponent` para carregar cada página sob demanda. O
resultado aparece no build como *lazy chunks* separados (um `.js` por tela), o
que reduz o bundle inicial. O `authGuard` protege `/ideias/nova`.

---

## 6. Estilo (Tailwind CSS v4)

- Configuração mínima: `@import "tailwindcss";` em `src/styles.css` e o plugin
  em `.postcssrc.json`. Não há `tailwind.config.js`.
- As classes utilitárias ficam direto no template de cada componente — quem lê o
  HTML vê o estilo ao lado da estrutura.
- Estilos verdadeiramente globais (cor de fundo do `body`) ficam em
  `styles.css`.
