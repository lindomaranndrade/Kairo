# Kairo — Tela de Login

Interface de autenticação da **Kairo**, uma plataforma (fictícia) de inteligência operacional.
É a primeira etapa de um produto SaaS feito em **React + TypeScript + Vite**, com design system
próprio e pronta para se conectar a uma API REST em **Java / Spring Boot**.

## Como rodar localmente

Pré-requisito: **Node.js 20.19+** (testado com o Node 26 LTS).

```powershell
npm install
```

```powershell
npm run dev
```

Acesse <http://localhost:5173>.

| Script               | O que faz                                    |
| -------------------- | -------------------------------------------- |
| `npm run dev`        | Servidor de desenvolvimento com HMR          |
| `npm run build`      | Checagem de tipos + build de produção        |
| `npm run preview`    | Serve o build de produção localmente         |
| `npm run typecheck`  | Só a checagem de tipos do TypeScript         |
| `npm run lint`       | ESLint (TypeScript, React Hooks, jsx-a11y)   |
| `npm test`           | Testes automatizados (Vitest + Testing Library) |
| `npm run test:watch` | Testes em modo observação                    |

## Ambientes

O Vite fixa as variáveis `VITE_*` **no momento do build**. Elas ficam públicas no bundle, então
nunca devem conter segredos. Mudar de ambiente exige um novo build.

| Variável                   | Escopo              | Exemplo                 | Descrição                                       |
| -------------------------- | ------------------- | ----------------------- | ----------------------------------------------- |
| `VITE_API_BASE_URL`        | bundle (público)    | `/api`                  | URL base da API                                 |
| `VITE_API_TIMEOUT_MS`      | bundle (público)    | `15000`                 | Tempo limite das requisições                    |
| `VITE_POST_LOGIN_REDIRECT` | bundle (público)    | `/app`                  | Para onde ir depois do login (opcional; sem ela, a confirmação de sucesso fica na tela) |
| `API_PROXY_TARGET`         | só `npm run dev`    | `http://localhost:8080` | Destino do proxy `/api` do Vite (evita CORS)    |

Arquivos (os `*.local` não são versionados):

| Arquivo                         | Quando é lido                    | Modelo                     |
| ------------------------------- | -------------------------------- | -------------------------- |
| `.env.local`                    | `npm run dev` e `npm run build`  | `.env.example`             |
| `.env.production.local`         | `npm run build` (modo produção)  | `.env.production.example`  |

### Desenvolvimento

```powershell
Copy-Item .env.example .env.local
```

O proxy do Vite encaminha `/api/*` para `API_PROXY_TARGET`, então o navegador fala com o mesmo
domínio e não há CORS. Sem `VITE_API_BASE_URL`, o formulário avisa que a integração está pendente.
Esse aviso técnico só aparece em desenvolvimento.

### Produção

```powershell
Copy-Item .env.production.example .env.production.local
```

```powershell
npm run build
```

O conteúdo de `dist/` é estático e pode ser servido por qualquer servidor web ou CDN. O
`server.proxy` do Vite **não existe em produção**. Por isso:

- **Mesmo domínio (recomendado):** o servidor web serve `dist/` e encaminha `/api` ao Spring Boot.
  Use `VITE_API_BASE_URL=/api`.
- **Domínio separado:** use a URL absoluta da API. Nesse caso, configure CORS com credenciais no
  Spring e cookies `SameSite=None; Secure`.
- Configure a hospedagem para devolver `index.html` em rotas da SPA **somente para GET**, sem
  interceptar `/api`.

## Cabeçalhos de segurança em produção

Esses cabeçalhos precisam ser enviados pelo servidor web ou pela hospedagem. `frame-ancestors` e
`X-Frame-Options` **não funcionam via `<meta>`**.

| Cabeçalho                   | Valor recomendado                                                     | Protege contra                       |
| --------------------------- | --------------------------------------------------------------------- | ------------------------------------ |
| `Content-Security-Policy`   | ver abaixo                                                            | XSS e injeção de recursos            |
| `X-Frame-Options`           | `DENY`                                                                | Clickjacking (navegadores antigos)   |
| `Strict-Transport-Security` | `max-age=63072000; includeSubDomains; preload`                        | Rebaixamento para HTTP               |
| `X-Content-Type-Options`    | `nosniff`                                                             | MIME sniffing                        |
| `Referrer-Policy`           | `strict-origin-when-cross-origin`                                     | Vazamento de URLs                    |
| `Permissions-Policy`        | `camera=(), microphone=(), geolocation=(), payment=()`                | Uso indevido de APIs do navegador    |
| `Cross-Origin-Opener-Policy`| `same-origin`                                                         | Ataques entre janelas                |

CSP sugerida para o bundle atual. Fontes e scripts são locais, sem CDN:

```
default-src 'self';
script-src 'self';
style-src 'self';
img-src 'self' data:;
font-src 'self';
connect-src 'self';
frame-ancestors 'none';
base-uri 'self';
form-action 'self';
object-src 'none';
upgrade-insecure-requests
```

Se a API estiver em outro domínio, acrescente-o em `connect-src` (ex.: `connect-src 'self' https://api.exemplo.com`).
Valide com `Content-Security-Policy-Report-Only` antes de aplicar.

Exemplo para nginx:

```nginx
location / {
  try_files $uri /index.html;
  add_header Content-Security-Policy "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'; upgrade-insecure-requests" always;
  add_header X-Frame-Options "DENY" always;
  add_header Strict-Transport-Security "max-age=63072000; includeSubDomains; preload" always;
  add_header X-Content-Type-Options "nosniff" always;
  add_header Referrer-Policy "strict-origin-when-cross-origin" always;
  add_header Permissions-Policy "camera=(), microphone=(), geolocation=(), payment=()" always;
}

location /api/ {
  proxy_pass http://backend:8080/api/;
}
```

O cookie de sessão emitido pelo Spring deve ter `HttpOnly; Secure; SameSite=Lax` (ou `Strict` no mesmo domínio).

## Contrato esperado da API

`POST {VITE_API_BASE_URL}/v1/auth/login`

```json
{ "username": "ana@empresa.com", "password": "••••••", "rememberMe": true }
```

**200 OK** em JSON, com a sessão num **cookie HttpOnly** (`Set-Cookie`) definido pelo servidor:

```json
{ "user": { "id": "…", "name": "Ana", "email": "ana@empresa.com", "roles": ["ADMIN"] }, "expiresAt": "2026-12-31T23:59:59Z" }
```

**A resposta de sucesso é validada** (`features/auth/validation/loginResponse.ts`). Se o corpo não for
JSON ou não seguir o contrato, por exemplo um `index.html` devolvido por engano, o login falha com
"Resposta inesperada do servidor" e ninguém é redirecionado. Outros endpoints podem usar o mesmo
mecanismo passando `parse` para `request()`.

### Erros

Os erros seguem **Problem Details (RFC 9457)**, o `ProblemDetail` do Spring 6. O front-end usa um
**catálogo fechado de mensagens** (`features/auth/utils/authErrorMessages.ts`) e **nunca exibe
`detail` ou `title` vindos do servidor**, que poderiam expor detalhes internos ou revelar se uma conta existe.

| Origem                                   | Mensagem exibida                        |
| ---------------------------------------- | --------------------------------------- |
| `400` / `422`                            | Confira os dados informados             |
| `401` ou `code: AUTH_INVALID_CREDENTIALS` | E-mail, usuário ou senha incorretos (limpa a senha) |
| `403` ou `code: AUTH_ACCOUNT_DISABLED`   | Acesso não permitido                    |
| `423` ou `code: AUTH_ACCOUNT_LOCKED`     | Conta temporariamente bloqueada         |
| `429` ou `code: AUTH_RATE_LIMITED`       | Muitas tentativas (usa `Retry-After`)   |
| `404`, `405`, `5xx`                      | Instabilidade no serviço                |
| Rede, tempo limite, resposta inválida    | Mensagens específicas                   |

O campo opcional `code` do `ProblemDetail` tem prioridade sobre o status. Códigos desconhecidos são ignorados.

### Segurança no front-end

- A senha só existe em memória durante o envio e nunca é salva (nem em `localStorage`, nem em cookies).
- Nenhum token fica acessível ao JavaScript: a sessão é responsabilidade do servidor (cookie HttpOnly).
- "Lembrar de mim" só envia `rememberMe` ao backend (ex.: remember-me do Spring Security).
- Envios duplicados são bloqueados enquanto uma requisição está em andamento.
- O campo de senha é limpo quando as credenciais são recusadas.

### Pendente: CSRF com Spring Security

O cliente já repassa o cookie `XSRF-TOKEN` no cabeçalho `X-XSRF-TOKEN`, mas **a integração real
ainda não foi feita**. Com a configuração padrão do Spring Security 6, o primeiro `POST` de login
falharia com 403, porque o cookie só existe depois de uma requisição anterior e o handler padrão
espera o token mascarado. Para resolver será preciso:

- expor um endpoint de inicialização (ex.: `GET /v1/auth/csrf`) chamado antes do login;
- configurar o Spring para SPAs (`CookieCsrfTokenRepository.withHttpOnlyFalse()` com
  `CsrfTokenRequestAttributeHandler`).

## Arquitetura

Organização **por funcionalidade** (feature-based), com as responsabilidades do **MVC** adaptadas às
convenções do React. Não há classes de controller: em React, o papel de controller é feito por hooks.

| Papel          | Onde fica                                                        | O que faz                                                    |
| -------------- | ---------------------------------------------------------------- | ------------------------------------------------------------ |
| **View**       | `pages/`, `components/`, `features/*/components/`                | Renderiza a interface e repassa eventos. Sem chamadas à API. |
| **Controller** | `features/*/hooks/`                                              | Estado da tela, validação, envio e tratamento de erros.      |
| **Model**      | `features/*/{services,types,validation}/`, `services/`, `types/` | Contratos (DTOs), validação de dados e comunicação HTTP.     |

**Sentido das dependências:** `pages → features → services/http → config`. Componentes
compartilhados (`components/`) e utilitários (`lib/`) não conhecem nenhuma feature, e as views
nunca chamam `fetch` diretamente.

## Estrutura

```
src/
├── main.tsx                     # Ponto de entrada: fontes, estilos globais e <App />
├── App.tsx                      # Raiz da aplicação → <AppRoutes />
├── routes/                      # Rotas nomeadas (paths.ts) e escolha da página pela URL
├── pages/LoginPage/             # [View] Tela: compõe layout + feature
├── components/                  # [View] Componentes reutilizáveis, sem regra de negócio
│   ├── ui/                      #   Design system: Button, TextField, PasswordField, Checkbox, Alert, Spinner
│   ├── layout/AuthLayout/       #   Cabeçalho, rodapé e grade das telas de autenticação
│   ├── brand/Logo/              #   Logotipo (símbolo + nome)
│   └── icons/                   #   Ícones SVG próprios
├── features/auth/               # Tudo da autenticação; a API pública da feature é o index.ts
│   ├── components/              #   [View] LoginForm, LoginSuccess, BrandPanel
│   ├── hooks/useLoginForm.ts    #   [Controller] Estado, validação e envio
│   ├── services/authService.ts  #   [Model] Endpoints e chamada à API (única porta para o backend)
│   ├── types/auth.types.ts      #   [Model] DTOs espelhando os records Java + tipos do formulário
│   ├── validation/              #   [Model] Validação do formulário e da resposta da API
│   └── utils/authErrorMessages  #   Erro da API → catálogo fechado de mensagens
├── services/http/               # [Model] Cliente fetch (timeout, cookies, CSRF) + ApiError
├── types/api.ts                 # [Model] Contratos compartilhados com o Spring (ProblemDetail)
├── config/                      # env.ts (variáveis tipadas) e brand.ts (identidade e links)
├── lib/                         # Utilitários puros, sem I/O: cx.ts, motion.ts
├── styles/                      # tokens.css (design tokens), global.css, motion.module.css
└── test/setup.ts                # Configuração do Vitest
```

### Responsabilidades e convenções

- **`routes/`**: há uma única tela, então o roteamento não usa biblioteca. Caminhos não mapeados
  mostram o login. Quando surgir uma área autenticada, troque `AppRoutes` por React Router e
  mantenha as constantes de `ROUTES`.
- **`pages/`**: só compõe; a lógica fica nas features. Uma pasta por tela.
- **`components/`**: só o que é reutilizado por mais de uma feature. O que é de uma feature fica em
  `features/<nome>/components`.
- **`features/<nome>/`**: cada funcionalidade é autocontida. Outras partes importam apenas do
  `index.ts` dela (ex.: `@/features/auth`).
- **`services/`**: infraestrutura de comunicação, genérica e sem regra de negócio. Os serviços de
  domínio (ex.: `authService`) ficam na própria feature e usam `services/http`.
- **`types/`**: contratos usados por mais de uma camada ou feature. Tipos de uma feature ficam nela.
- **`hooks/`** (raiz): reservado para hooks reutilizáveis entre features. Hoje não existe nenhum
  (`useLoginForm` é da feature de autenticação), por isso a pasta ainda não foi criada.
- **`lib/`**: funções puras, sem estado nem chamadas de rede.
- **Estilos:** cada componente tem seu CSS Module ao lado. O visual usa apenas **tokens
  semânticos** de `src/styles/tokens.css`.
- **Testes:** ficam ao lado do código (`*.test.ts[x]`).

### Preparado para monorepo

Esta pasta é autocontida: `package.json`, `vite.config.ts`, `tsconfig.json`, `eslint.config.js`
e os `.env*.example` ficam na raiz. Ela pode ser movida inteira para `Kairo/frontend/` sem ajustes,
porque todos os caminhos são relativos ao próprio projeto. Depois de mover, rode `npm install`
novamente.

## Design

- **Paleta:** verde evergreen (marca) com acento lima e neutros levemente quentes.
- **Tipografia:** Manrope (títulos) e Inter (interface), com fontes hospedadas no próprio projeto via Fontsource.
- **Microinterações:** entrada escalonada, brilho no hover do botão, troca animada do ícone de senha,
  check desenhado no checkbox, aviso de Caps Lock, gráfico que se desenha sozinho e elementos flutuantes.
  Tudo respeita `prefers-reduced-motion`.
- **Botão:** estados hover, active, focus, loading (spinner com `aria-busy`) e disabled.
- **Responsivo:**
  - Desktop: formulário e painel da marca lado a lado. O painel se adapta à altura disponível.
  - Tablet (≤ 1080px): formulário em cartão centralizado.
  - Celular (≤ 600px): layout de uma coluna, com campos de 16px para evitar o zoom do iOS.
- **Acessibilidade:** rótulos reais, `aria-invalid`/`aria-describedby`, foco visível, foco automático
  no primeiro campo com erro, alertas com `role="alert"` e `autocomplete` correto para gerenciadores de senha.
