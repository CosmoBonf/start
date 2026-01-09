# API Backend - Documentação Única

Backend em Node.js + Express + PostgreSQL (pg). Este README consolida arquitetura, funções e endpoints.

## 🚀 Início Rápido
**Pré-requisitos:** Node 18+, PostgreSQL 12+, npm/yarn.

```bash
npm install
cp .env.example .env   # ajuste variáveis
npm run migrate        # migrações
npm run seed           # (opcional) seeders
npm run dev            # desenvolvimento (watch)
# npm start            # produção
```

Scripts úteis: `npm run migrate:undo`, `npm run migrate:undo:all`, `npm run create-admin`, `npm run generate-recurring`.

## 🏗️ Arquitetura e Funções
- **src/server.js**: cria HTTP server e lê `PORT_SRV`/`HOST`.
- **src/app.js**: Express + middlewares (CORS, morgan, cookies, bodyParser 50mb, estáticos de `public/`), carrega rotas e registra `errorHandler` (via middlewares).
- **src/load-routes.js**: autoload de todos os `.js` em `src/routes/` (cada arquivo exporta `default (app) => { ... }`).
- **src/routes/**: define endpoints. Ex.: `auth.js` cria `/auth/login`, `/auth/me`, `/auth/logout` com validação/auth.
- **src/controllers/**: recebem `req/res`, chamam services e devolvem resposta. Ex.: `AuthController` (esqueleto) usa `AuthService`.
- **src/services/**: lógica de negócio (pendente implementar).
- **src/models/**: acesso a dados com `pg` (queries diretas). Cada model deve expor CRUD (`findAll`, `findById`, `create`, `update`, `remove`, `count`).
- **src/middlewares/**: autenticação (`authenticate`), validação (`validate`), tratador de erros (`errorHandler`) — implementar conforme uso.
- **src/utils/validators.js**: validadores para express-validator (ex.: `validateLogin`).
- **src/db.js**: Pool PostgreSQL, `testConnection()`, helper `query(text, params)` com logs em DEV.
- **database/**: config Sequelize CLI, migrações, seeders.
- **scripts/**: utilidades CLI (ex.: `create-admin.js`, `runRecurringServices.js`).
- **jobs/**: tarefas agendadas (a adicionar).

### Fluxo de requisição (resumo)
Cliente → Express (`app.js`) → CORS/body/cookies/log → `load-routes` → rota específica → middlewares (validação/autenticação) → controller → service → model → PostgreSQL → resposta.

### Tecnologias
Node.js, Express, PostgreSQL (`pg`), Sequelize (migrações), JWT, bcryptjs, express-validator.

## 🔌 Endpoints (atuais)
Base URL: `http://localhost:3000`

### Autenticação
- **POST /auth/login** — body `{ "email": "...", "password": "..." }` → efetua login.
- **GET /auth/me** — rota protegida; retorna usuário autenticado.
- **POST /auth/logout** — limpa cookie/token.

> Autenticação via JWT em cookie HTTP-only; enviar `credentials: true` no cliente para cookies irem junto.

## 📝 Estrutura de pastas (visão rápida)
```
api/
├── database/             # Migrações/seeders (Sequelize CLI)
├── src/
│   ├── controllers/      # Controladores HTTP (AuthController, etc.)
│   ├── models/           # Acesso a dados via pg (CRUD)
│   ├── routes/           # Endpoints; autoload por load-routes.js
│   ├── services/         # Regras de negócio
│   ├── middlewares/      # Auth, validação, erros
│   ├── utils/            # Validadores e helpers
│   ├── scripts/          # Scripts CLI (create-admin, recorrentes)
│   ├── jobs/             # Tarefas agendadas
│   ├── app.js            # Configuração do Express
│   └── server.js         # Bootstrap HTTP
├── .sequelizerc          # Config do Sequelize CLI
├── package.json          # Dependências e scripts
└── .env.example          # Exemplo de variáveis
```

## 🔐 Variáveis de Ambiente (principais)
- `PORT_SRV`, `HOST`
- `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_DATABASE`/`DB_NAME`, `DB_PORT`, `DB_POOL_MAX`
- `JWT_SECRET`, `JWT_EXPIRES_IN`
- `FRONTEND_URL` (CORS)
- Outras conforme migrações/serviços específicos.

## ⚠️ Pontos de atenção
- Middlewares (`authenticate`, `validate`, `errorHandler`) e `AuthService`/models reais precisam ser implementados.
- Uso híbrido: Sequelize só para migrações; runtime usa `pg`. Avaliar padronizar.
- Adicionar logging estruturado, rate limiting e testes automatizados.

## 📜 Licença
ISC
