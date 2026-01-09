# Configuração e Ambiente

## Variáveis de Ambiente

O projeto utiliza o pacote `dotenv` para gerenciamento de variáveis de ambiente. Crie um arquivo `.env` na raiz do projeto.

### Variáveis Obrigatórias

#### Banco de Dados (PostgreSQL)

```env
# Host do banco de dados
DB_HOST=localhost

# Usuário do banco
DB_USER=postgres

# Senha do banco
DB_PASSWORD=sua_senha

# Nome do banco de dados
DB_DATABASE=nome_do_banco
# ou alternativamente
DB_NAME=nome_do_banco

# Porta do banco (padrão: 5432)
DB_PORT=5432

# Configurações do Pool de Conexões
DB_POOL_MAX=10          # Máximo de conexões no pool
DB_POOL_MIN=0           # Mínimo de conexões no pool
DB_POOL_ACQUIRE=30000   # Timeout para adquirir conexão (ms)
DB_POOL_IDLE=10000      # Timeout para conexão idle (ms)
```

#### Servidor

```env
# Porta do servidor (padrão: 3000)
PORT_SRV=3000

# Host do servidor (padrão: 0.0.0.0)
HOST=0.0.0.0

# Ambiente de execução
NODE_ENV=development    # development | production | test
```

#### CORS

```env
# URLs permitidas para CORS (separadas por vírgula)
FRONTEND_URL=http://localhost:5173,http://localhost:3000
```

#### Autenticação (JWT)

```env
# Chave secreta para JWT
JWT_SECRET=sua_chave_secreta_super_segura

# Tempo de expiração do token (opcional)
JWT_EXPIRES_IN=7d
```

#### Desenvolvimento

```env
# Modo de desenvolvimento (mostra logs de rotas)
DEVELOP=dev
```

### Exemplo de Arquivo .env

```env
# Banco de Dados
DB_HOST=localhost
DB_USER=postgres
DB_PASSWORD=senha123
DB_DATABASE=vendalogo_db
DB_PORT=5432
DB_POOL_MAX=10

# Servidor
PORT_SRV=3000
HOST=0.0.0.0
NODE_ENV=development

# CORS
FRONTEND_URL=http://localhost:5173,http://localhost:3000

# JWT
JWT_SECRET=minha_chave_secreta_muito_segura_123456789
JWT_EXPIRES_IN=7d

# Desenvolvimento
DEVELOP=dev
```

## Configuração do Banco de Dados

### PostgreSQL

#### Instalação

**Ubuntu/Debian:**
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
```

**macOS (Homebrew):**
```bash
brew install postgresql
brew services start postgresql
```

**Windows:**
Baixe o instalador em: https://www.postgresql.org/download/windows/

#### Criação do Banco de Dados

```sql
-- Conectar ao PostgreSQL
sudo -u postgres psql

-- Criar banco de dados
CREATE DATABASE vendalogo_db;

-- Criar usuário (opcional)
CREATE USER vendalogo_user WITH PASSWORD 'senha_segura';

-- Conceder privilégios
GRANT ALL PRIVILEGES ON DATABASE vendalogo_db TO vendalogo_user;

-- Sair
\q
```

### Configuração do Sequelize

O projeto utiliza Sequelize CLI apenas para migrações. A configuração está em `database/config.cjs`.

**Importante:** O Sequelize CLI requer CommonJS (`.cjs`), enquanto o restante do projeto usa ESM (`.js`).

## Configuração do Servidor

### Porta e Host

Por padrão, o servidor escuta na porta `3000` e no host `0.0.0.0` (todas as interfaces).

Para alterar:
```env
PORT_SRV=8080
HOST=127.0.0.1
```

### CORS

O CORS está configurado para:

1. **Desenvolvimento**: Permite qualquer origin `localhost` ou `127.0.0.1`
2. **Produção**: Restrito às URLs em `FRONTEND_URL`

**Configuração atual:**
- Métodos permitidos: GET, POST, PUT, DELETE, OPTIONS, PATCH
- Headers permitidos: Content-Type, Authorization, X-Requested-With
- Credenciais: Habilitado (`credentials: true`)

**Atenção:** Quando `credentials: true`, não é possível usar `origin: '*'`. Use URLs específicas.

## Scripts NPM

### Desenvolvimento

```bash
# Inicia servidor com watch mode (reinicia automaticamente)
npm run dev
```

### Produção

```bash
# Inicia servidor em modo produção
npm start
```

### Migrações

```bash
# Executar migrações pendentes
npm run migrate

# Reverter última migração
npm run migrate:undo

# Reverter todas as migrações
npm run migrate:undo:all
```

### Seeders

```bash
# Executar todos os seeders
npm run seed
```

### Scripts Auxiliares

```bash
# Criar usuário administrador
npm run create-admin

# Executar serviços recorrentes
npm run generate-recurring
```

## Estrutura de Configuração

### Configuração do Express (app.js)

- **Body Parser**: Limite de 50MB para JSON e URL-encoded
- **Morgan**: Logging em modo 'dev'
- **Cookie Parser**: Para gerenciamento de cookies
- **Static Files**: Servidos da pasta `public/` (se existir)

### Configuração do Pool PostgreSQL (db.js)

- **Max Connections**: 10 (configurável via `DB_POOL_MAX`)
- **Idle Timeout**: 30 segundos
- **Connection Timeout**: 60 segundos
- **Event Handlers**: Logs de conexão e erros

## Ambientes

### Development

- Logs detalhados
- CORS permissivo
- Watch mode habilitado
- Erros detalhados

### Production

- Logs mínimos
- CORS restritivo
- Sem watch mode
- Erros genéricos (segurança)

### Test

- Banco de dados separado (`*_test`)
- Configurações isoladas

## Troubleshooting

### Erro de Conexão com PostgreSQL

1. Verificar se o PostgreSQL está rodando:
```bash
sudo systemctl status postgresql
```

2. Verificar credenciais no `.env`

3. Testar conexão manual:
```bash
psql -h localhost -U postgres -d vendalogo_db
```

### Erro de CORS

1. Verificar `FRONTEND_URL` no `.env`
2. Verificar se a URL do frontend está na lista permitida
3. Em desenvolvimento, verificar se está usando `localhost` ou `127.0.0.1`

### Erro de Porta em Uso

```bash
# Verificar processo usando a porta
lsof -i :3000

# Matar processo (substituir PID)
kill -9 <PID>
```

### Erro de Migrações

1. Verificar configuração do Sequelize em `database/config.cjs`
2. Verificar variáveis de ambiente do banco
3. Verificar se o banco existe:
```sql
\l  -- Listar bancos
```

## Segurança

### Boas Práticas

1. **Nunca commitar `.env`**: Adicione ao `.gitignore`
2. **JWT_SECRET**: Use uma chave forte e aleatória
3. **Senhas de Banco**: Use senhas fortes em produção
4. **CORS**: Restrinja URLs em produção
5. **Variáveis Sensíveis**: Considere usar serviços de gerenciamento de secrets (AWS Secrets Manager, HashiCorp Vault)

### .gitignore

Certifique-se de que o `.gitignore` inclui:

```
.env
.env.local
.env.*.local
node_modules/
*.log
.DS_Store
```

## Próximos Passos

Após configurar o ambiente:

1. Executar migrações: `npm run migrate`
2. Executar seeders (opcional): `npm run seed`
3. Iniciar servidor: `npm run dev`
4. Testar endpoints: Verificar documentação de API

