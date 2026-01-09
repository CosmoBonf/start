# Documentação da API - Arquitetura e Funções

Este documento resume a arquitetura e explica o papel de cada arquivo/pasta principal da API.

## Visão Geral
- Stack: Node.js + Express + PostgreSQL (`pg`), JWT, express-validator.
- Arquitetura em camadas: Rotas → Middlewares → Controllers → Services → Models → DB.
- Carregamento automático de rotas via `src/load-routes.js`.

## Estrutura (principais pastas/arquivos)
```
api/
├── database/            # Migrações e seeders (Sequelize CLI)
├── src/
│   ├── app.js           # Configuração do Express e middlewares
│   ├── server.js        # Ponto de entrada do servidor HTTP
│   ├── load-routes.js   # Autoload de rotas em src/routes
│   ├── db.js            # Pool PostgreSQL e helper de queries
│   ├── routes/          # Definições de endpoints
│   ├── controllers/     # Controllers (coordenação HTTP)
│   ├── services/        # Lógica de negócio
│   ├── models/          # Acesso a dados (queries)
│   ├── middlewares/     # Autenticação, validação, erros
│   ├── utils/           # Validadores e utilitários
│   ├── scripts/         # Scripts auxiliares (CLI)
│   └── jobs/            # Tarefas agendadas
└── package.json
```

## Detalhamento por arquivo-chave
### `src/server.js`
- Cria o servidor HTTP com `http.createServer(app)`.
- Lê `PORT_SRV` e `HOST` e inicia o listener.
- Logs de inicialização.

### `src/app.js`
- Carrega env (`dotenv/config`).
- Configura Express e middlewares globais:
  - CORS com lista de origens (`FRONTEND_URL`) e fallback localhost.
  - `morgan` (log), `cookie-parser`, `body-parser` (JSON/urlencoded, limites 50mb).
  - `express.static(process.cwd()/public)` para servir estáticos.
- Usa `load-routes` para registrar rotas dinamicamente.
- Importa `errorHandler` (global) de `middlewares/index.js` (a ser implementado).

### `src/load-routes.js`
- Lê todos os arquivos `.js` em `src/routes/` e importa cada um.
- Cada arquivo deve exportar `default (app) => { ... }` registrando endpoints.
- Mostra nome do arquivo em DEV (`process.env.DEVELOP === 'dev'`).

### `src/routes/`
- Onde ficam as rotas HTTP.
- Exemplo: `auth.js` define:
  - `POST /auth/login` → `validate(validateLogin)`, `AuthController.login`
  - `GET /auth/me` → `authenticate`, `AuthController.me`
  - `POST /auth/logout` → `AuthController.logout`

### `src/controllers/`
- Recebem `req/res`, chamam services, retornam resposta HTTP.
- Exemplo: `AuthController.js` (esqueleto) injeta `AuthService` e define métodos como `login`, `me`, `logout`.
- `controllers/index.js` centraliza exportações.

### `src/services/`
- Lógica de negócio desacoplada de HTTP e DB.
- Ideal para orquestrar models, aplicar regras, validações avançadas.
- `services/index.js` centraliza exportações (implementações pendentes).

### `src/models/`
- Acesso a dados com `pg` (queries diretas). Cada model deve expor funções como `findAll`, `findById`, `create`, `update`, `remove`.
- `models/index.js` centraliza exportações.

### `src/middlewares/`
- Camada transversal (auth, validação, erros).
- Referências atuais: `authenticate`, `validate`, `errorHandler` (a implementar). `middlewares/index.js` deve exportar esses helpers.

### `src/utils/validators.js`
- Funções de validação para `express-validator` (ex.: `validateLogin`). Usadas nas rotas.

### `src/db.js`
- Cria `Pool` do PostgreSQL com `pg`.
- Eventos de conexão/erro com logs.
- `testConnection()` para health-check.
- `query(text, params)` helper com log em DEV.

### `database/`
- `config.cjs`: configuração do Sequelize CLI.
- `migrations/`: scripts de migração.
- `seeders/`: dados iniciais.

### `scripts/` e `jobs/`
- `scripts/`: comandos auxiliares (ex.: `create-admin.js`, `runRecurringServices.js`).
- `jobs/`: tarefas agendadas (a adicionar conforme necessidade).

## Fluxo de Requisição (resumo)
Cliente → Express (`app.js`) → CORS/body/cookies/log → `load-routes` → rota específica → middlewares (validação/autenticação) → controller → service → model → PostgreSQL → resposta.

## Pontos de atenção atuais
- Implementar `middlewares/index.js` (authenticate/validate/errorHandler) e `utils/validators.js` (ex.: `validateLogin`).
- Preencher serviços e models reais conforme domínio.
- Padronizar ORM: hoje Sequelize só para migrações, queries diretas para runtime.
- Considerar adicionar logging estruturado, rate limiting e testes.

## Como adicionar uma nova rota
1. Criar arquivo em `src/routes/nome.js` exportando função default que recebe `app`.
2. Criar controller correspondente em `src/controllers/NomeController.js` e exportar no `index.js` do diretório.
3. Criar service/model se houver lógica de negócio e acesso a dados.
4. (Opcional) Adicionar validador em `src/utils/validators.js` e usar com `validate()` na rota.
5. Reiniciar o servidor (ou usar nodemon) para carregar a nova rota.

## Scripts úteis (package.json)
- `npm run dev`: modo desenvolvimento com watch.
- `npm start`: modo produção.
- `npm run migrate`, `npm run migrate:undo`, `npm run migrate:undo:all`: migrações.
- `npm run seed`: seeders.
- `npm run create-admin`: cria usuário admin.
- `npm run generate-recurring`: serviços recorrentes.
