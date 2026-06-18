# PRD-04 — Autenticação JWT

## 1. Visão geral

A API usa autenticação **stateless** com JWT (JSON Web Token): não há sessão no
servidor. Quem prova identidade é o token, enviado a cada requisição protegida
no header `Authorization: Bearer <token>`.

No front, três peças cuidam disso:

| Peça               | Arquivo                        | Papel                                  |
|--------------------|--------------------------------|----------------------------------------|
| `AuthService`      | `core/services/auth.service.ts`| Login/registro + guarda a sessão       |
| `authInterceptor`  | `core/interceptors/auth.interceptor.ts` | Anexa o token em cada requisição |
| `authGuard`        | `core/guards/auth.guard.ts`    | Bloqueia rotas que exigem login        |

---

## 2. Fluxo de login (passo a passo)

```
1. Usuário envia e-mail/senha no formulário de Login.
2. AuthService.login() → POST /api/v1/auth/login.
3. API valida e responde TokenResponse { token, tipo, expiracao, usuario }.
4. AuthService salva { token, expiracao, usuario } no localStorage
   e atualiza o signal interno _sessao.
5. Os computeds `autenticado` e `usuario` mudam → navbar re-renderiza
   (mostra "Sair", esconde "Entrar").
6. O componente navega para /ideias.
```

A partir daí, qualquer chamada a rota protegida passa pelo `authInterceptor`,
que lê `AuthService.obterToken()` e adiciona o header `Authorization`.

> **Cadastro ≠ login.** `POST /auth/register` devolve apenas os dados do usuário
> (sem token). Por isso, após registrar, o front redireciona para `/login`.

---

## 3. Persistência da sessão

A sessão é gravada no `localStorage` sob a chave `ideias.sessao`. Vantagem:
sobrevive a *reloads* e ao fechar/abrir a aba. Na inicialização, o `AuthService`
lê esse valor e **descarta tokens já expirados** (compara `expiracao` com
`Date.now()`), evitando deixar o usuário "logado" com um token morto que a API
recusaria.

```ts
// pseudo-resumo de lerSessao()
const sessao = JSON.parse(localStorage.getItem('ideias.sessao'));
if (new Date(sessao.expiracao) <= now) { limpar(); return null; }
return sessao;
```

> **Nota de segurança (didática):** guardar JWT em `localStorage` é simples e
> comum em estudos, mas fica exposto a XSS. Em produção com requisitos altos,
> avalia-se *cookie* `HttpOnly` + CSRF token. Mantivemos `localStorage` por
> clareza e porque a API atual não emite cookies.

---

## 4. O interceptor de autenticação

Interceptors funcionais recebem a requisição (`req`) e a função `next`. Como
`req` é imutável, "adicionar" um header significa **clonar** a requisição:

```ts
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = inject(AuthService).obterToken();
  if (!token) return next(req);                 // anônimo: segue sem header
  return next(req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }));
};
```

Benefício: nenhum serviço precisa lembrar do token — a preocupação fica em um só
lugar.

---

## 5. O guard de rota

`authGuard` é uma `CanActivateFn`. Retorna `true` (libera) ou um `UrlTree`
(redireciona). Protege `/ideias/nova`:

```ts
export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  if (auth.autenticado()) return true;
  inject(NotificationService).erro('Você precisa estar logado...');
  return inject(Router).parseUrl('/login');
};
```

---

## 6. Expiração e logout

- **Logout explícito:** `AuthService.logout()` remove o `localStorage` e zera o
  signal — a UI volta ao estado anônimo na hora.
- **Expiração detectada pela API:** se o token vencer, a próxima chamada
  protegida recebe `401`. O `errorInterceptor` então força `logout()` e
  redireciona para `/login`. Não há *refresh token* nesta versão da API.

---

## 7. Diagrama resumido

```
            ┌─────────────┐  login()   ┌───────────────┐
  Login ───►│ AuthService │───────────►│  API /login   │
            └─────┬───────┘            └──────┬────────┘
                  │ salva sessão (signal +     │ TokenResponse
                  │ localStorage)              ▼
                  ▼                       Bearer token
        computed autenticado=true              │
                  │                            │
   navbar/guard reagem            toda request protegida:
                  │              authInterceptor anexa o header
                  ▼                            │
         rota protegida liberada ◄─────────────┘
```
