# Arquitetura e Estrutura do Projeto

## Visão Geral

Esta API é construída seguindo uma arquitetura em camadas (layered architecture) com separação clara de responsabilidades:

- **Routes**: Definição de endpoints e roteamento
- **Controllers**: Recebimento de requisições e preparação de respostas
- **Services**: Lógica de negócio
- **Models**: Acesso e manipulação de dados
- **Middlewares**: Interceptação e processamento de requisições
- **Utils**: Funções auxiliares e validadores

## Estrutura de Diretórios

```
api/
├── database/
│   ├── config.cjs              # Configuração do Sequelize CLI
│   ├── migrations/             # Migrações do banco de dados
│   └── seeders/                # Seeders para dados iniciais
│
├── src/
│   ├── controllers/            # Controladores
│   │   ├── AuthController.js   # Controlador de autenticação
│   │   └── index.js            # Exportações centralizadas
│   │
│   ├── models/                 # Modelos de dados
│   │   ├── Client.js           # Modelo de Cliente (exemplo)
│   │   └── index.js            # Exportações centralizadas
│   │
│   ├── routes/                 # Definição de rotas
│   │   └── auth.js             # Rotas de autenticação
│   │
│   ├── services/               # Lógica de negócio
│   │   └── index.js            # Exportações centralizadas
│   │
│   ├── middlewares/            # Middlewares customizados
│   │   └── index.js            # Exportações centralizadas
│   │
│   ├── utils/                  # Utilitários
│   │   └── validators.js       # Validadores de dados
│   │
│   ├── scripts/                # Scripts auxiliares
│   │   ├── create-admin.js     # Criação de usuário admin
│   │   └── runRecurringServices.js  # Serviços recorrentes
│   │
│   ├── jobs/                   # Jobs agendados
│   │
│   ├── app.js                  # Configuração do Express
│   ├── server.js               # Ponto de entrada do servidor
│   ├── db.js                   # Configuração do PostgreSQL
│   └── load-routes.js          # Carregamento automático de rotas
│
├── .sequelizerc                # Configuração do Sequelize CLI
├── package.json                # Dependências e scripts
└── README.md                   # Documentação principal
```

## Fluxo de Requisição

```
Cliente HTTP
    ↓
Express App (app.js)
    ↓
CORS Middleware
    ↓
Body Parser / Cookie Parser
    ↓
Morgan (Logging)
    ↓
load-routes.js (Carregamento de rotas)
    ↓
Route Handler (routes/*.js)
    ↓
Middleware de Validação (se aplicável)
    ↓
Middleware de Autenticação (se aplicável)
    ↓
Controller (controllers/*.js)
    ↓
Service (services/*.js) - Lógica de negócio
    ↓
Model (models/*.js) - Acesso ao banco
    ↓
PostgreSQL Database
    ↓
Response → Cliente
```

## Componentes Principais

### 1. Server (server.js)

Ponto de entrada da aplicação. Cria o servidor HTTP e inicia a escuta na porta configurada.

**Responsabilidades:**
- Inicialização do servidor HTTP
- Configuração de porta e host
- Tratamento de erros de inicialização

### 2. App (app.js)

Configuração principal do Express com todos os middlewares e configurações.

**Responsabilidades:**
- Configuração de CORS
- Middlewares de parsing (JSON, URL-encoded, cookies)
- Logging de requisições (Morgan)
- Carregamento de rotas
- Tratamento global de erros

### 3. Database (db.js)

Configuração do pool de conexões PostgreSQL usando `pg` (node-postgres).

**Características:**
- Pool de conexões configurável
- Timeout de conexão e idle
- Teste de conexão
- Helper para execução de queries

### 4. Load Routes (load-routes.js)

Sistema de carregamento automático de rotas do diretório `routes/`.

**Funcionamento:**
- Lê todos os arquivos `.js` do diretório `routes/`
- Importa dinamicamente cada módulo
- Espera que cada módulo exporte uma função default que recebe `app`
- Tratamento de erros durante importação

### 5. Models

Modelos de dados que encapsulam acesso ao banco de dados. Atualmente usando queries SQL diretas com `pg`.

**Estrutura típica:**
- `findAll()` - Listagem com filtros
- `findById()` - Busca por ID
- `create()` - Criação de registro
- `update()` - Atualização de registro
- `remove()` - Remoção de registro
- `count()` - Contagem com filtros

### 6. Controllers

Controladores recebem requisições HTTP e coordenam a resposta.

**Responsabilidades:**
- Validação inicial de dados
- Chamada de services
- Formatação de respostas
- Tratamento de erros HTTP

### 7. Services

Camada de lógica de negócio, separada dos controllers e models.

**Responsabilidades:**
- Regras de negócio
- Validações complexas
- Orquestração de múltiplos models
- Transformação de dados

### 8. Middlewares

Interceptadores de requisições para funcionalidades transversais.

**Middlewares existentes:**
- `authenticate` - Autenticação via JWT
- `validate` - Validação de dados com express-validator
- `errorHandler` - Tratamento global de erros

## Padrões de Código

### Nomenclatura

- **Arquivos**: PascalCase para classes/controllers, camelCase para utilitários
- **Variáveis/Funções**: camelCase
- **Constantes**: UPPER_SNAKE_CASE
- **Banco de dados**: snake_case (conforme memória do projeto)

### Estrutura de Exportação

Cada diretório possui um `index.js` que centraliza as exportações:

```javascript
// controllers/index.js
export { default as AuthController } from './AuthController.js';

// models/index.js
export * as User from './User.js';
```

### Carregamento de Rotas

Rotas são carregadas automaticamente. Cada arquivo em `routes/` deve exportar uma função default:

```javascript
export default (app) => {
  app.post('/endpoint', middleware, controller);
};
```

## Banco de Dados

### ORM vs Query Builder

O projeto utiliza uma abordagem híbrida:
- **Sequelize CLI**: Para migrações e seeders
- **pg (node-postgres)**: Para queries diretas nos models

### Migrações

Migrações são gerenciadas pelo Sequelize CLI e armazenadas em `database/migrations/`.

### Convenções de Banco

- Nomes de tabelas: plural, snake_case (ex: `clients`, `user_roles`)
- Nomes de colunas: snake_case (ex: `created_at`, `updated_at`)
- Timestamps: `created_at`, `updated_at`, `deleted_at` (soft delete)

## Segurança

### Autenticação

- JWT (JSON Web Tokens) armazenado em cookies HTTP-only
- Middleware `authenticate` para proteção de rotas

### Validação

- `express-validator` para validação de entrada
- Sanitização de dados antes de processamento

### CORS

- Configuração flexível para desenvolvimento
- Restritiva em produção baseada em `FRONTEND_URL`

## Observações Arquiteturais

### Pontos Fortes

1. Separação clara de responsabilidades
2. Carregamento automático de rotas facilita escalabilidade
3. Pool de conexões PostgreSQL otimizado
4. Estrutura preparada para crescimento

### Pontos de Atenção

1. **Inconsistência ORM**: Uso de Sequelize apenas para migrações, mas queries diretas nos models. Considerar padronizar.
2. **Middlewares faltantes**: Arquivos referenciados (`middlewares/index.js`, `utils/validators.js`) não existem ainda.
3. **Services vazios**: Diretório `services/` existe mas não há implementações.
4. **Error handling**: Tratamento de erros pode ser mais robusto com classes de erro customizadas.

### Recomendações Futuras

1. Implementar classes de erro customizadas
2. Adicionar logging estruturado (Winston, Pino)
3. Implementar rate limiting
4. Adicionar documentação de API (Swagger/OpenAPI)
5. Padronizar uso de ORM ou Query Builder
6. Implementar testes automatizados
7. Adicionar validação de schema de banco de dados

