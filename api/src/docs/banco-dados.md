# Banco de Dados

## Visão Geral

O projeto utiliza **PostgreSQL** como banco de dados relacional. A comunicação é feita através do driver `pg` (node-postgres) com pool de conexões.

## Configuração

### Conexão

A configuração de conexão está em `src/db.js` e utiliza variáveis de ambiente:

```javascript
{
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE || process.env.DB_NAME,
  port: Number(process.env.DB_PORT) || 5432,
  max: Number(process.env.DB_POOL_MAX) || 10
}
```

### Pool de Conexões

- **Máximo de conexões**: 10 (configurável via `DB_POOL_MAX`)
- **Idle Timeout**: 30 segundos
- **Connection Timeout**: 60 segundos

## Migrações

### Gerenciamento

O projeto utiliza **Sequelize CLI** para gerenciar migrações, mesmo que o código use queries SQL diretas.

**Configuração:**
- Arquivo de config: `database/config.cjs`
- Migrações: `database/migrations/`
- Seeders: `database/seeders/`

### Criar Migração

```bash
npx sequelize-cli migration:generate --name nome-da-migracao
```

### Executar Migrações

```bash
# Executar todas as migrações pendentes
npm run migrate

# Reverter última migração
npm run migrate:undo

# Reverter todas as migrações
npm run migrate:undo:all
```

### Estrutura de Migração

```javascript
'use strict';

module.exports = {
  up: (queryInterface, Sequelize) => {
    return queryInterface.createTable('nome_tabela', {
      id: {
        type: Sequelize.BIGINT,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
      },
      // ... outros campos
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      deleted_at: {
        allowNull: true,
        type: Sequelize.DATE,
        defaultValue: null
      }
    });
  },

  down: (queryInterface, Sequelize) => {
    return queryInterface.dropTable('nome_tabela');
  }
};
```

## Convenções

### Nomenclatura

- **Tabelas**: Plural, snake_case (ex: `clients`, `user_roles`)
- **Colunas**: snake_case (ex: `created_at`, `user_id`)
- **Chaves primárias**: `id` (BIGINT, auto-increment)
- **Chaves estrangeiras**: `{tabela}_id` (ex: `user_id`, `client_id`)

### Timestamps

Todas as tabelas devem incluir:

- `created_at`: Data de criação (NOT NULL, DEFAULT CURRENT_TIMESTAMP)
- `updated_at`: Data de atualização (NOT NULL, DEFAULT CURRENT_TIMESTAMP)
- `deleted_at`: Data de exclusão (NULL, para soft delete)

### Soft Delete

O projeto utiliza soft delete através da coluna `deleted_at`. Registros não são fisicamente removidos, apenas marcados como deletados.

**Exemplo de query com soft delete:**
```sql
SELECT * FROM tabela WHERE deleted_at IS NULL;
```

## Modelos

### Estrutura de Model

Os models estão em `src/models/` e utilizam queries SQL diretas com o helper `query` de `db.js`.

**Funções padrão:**
- `findAll(filters)`: Listagem com filtros e paginação
- `findById(id)`: Busca por ID
- `create(data)`: Criação de registro
- `update(id, data)`: Atualização parcial
- `remove(id)`: Remoção (soft delete ou físico)
- `count(filters)`: Contagem com filtros

### Exemplo de Model

```javascript
import { query } from '../db.js';

export const findAll = async (filters = {}) => {
  let sql = 'SELECT * FROM tabela WHERE deleted_at IS NULL';
  const params = [];
  let paramIndex = 1;

  if (filters.search) {
    sql += ` AND (nome ILIKE $${paramIndex} OR email ILIKE $${paramIndex})`;
    params.push(`%${filters.search}%`);
    paramIndex++;
  }

  sql += ' ORDER BY created_at DESC';

  if (filters.limit) {
    sql += ` LIMIT $${paramIndex++}`;
    params.push(filters.limit);
  }

  if (filters.offset) {
    sql += ` OFFSET $${paramIndex++}`;
    params.push(filters.offset);
  }

  const result = await query(sql, params);
  return result.rows;
};
```

## Queries

### Prepared Statements

**Sempre use prepared statements** para prevenir SQL injection:

```javascript
// ✅ Correto
const sql = 'SELECT * FROM users WHERE id = $1';
const result = await query(sql, [userId]);

// ❌ Errado (vulnerável a SQL injection)
const sql = `SELECT * FROM users WHERE id = ${userId}`;
const result = await query(sql);
```

### Transações

Para operações que modificam múltiplas tabelas, use transações:

```javascript
import pool from '../db.js';

const client = await pool.connect();
try {
  await client.query('BEGIN');
  
  await client.query('INSERT INTO tabela1 ...', [params1]);
  await client.query('INSERT INTO tabela2 ...', [params2]);
  
  await client.query('COMMIT');
} catch (error) {
  await client.query('ROLLBACK');
  throw error;
} finally {
  client.release();
}
```

## Seeders

### Executar Seeders

```bash
npm run seed
```

### Criar Seeder

```bash
npx sequelize-cli seed:generate --name nome-do-seeder
```

### Estrutura de Seeder

```javascript
'use strict';
const bcrypt = require('bcryptjs');

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const hashedPassword = await bcrypt.hash('senha123', 10);

    return queryInterface.bulkInsert('users', [
      {
        name: 'Administrador',
        email: 'admin@example.com',
        password: hashedPassword,
        type: 'admin',
        created_at: new Date(),
        updated_at: new Date(),
      },
    ], {});
  },

  down: async (queryInterface, Sequelize) => {
    return queryInterface.bulkDelete('users', {
      email: 'admin@example.com'
    }, {});
  }
};
```

## Backup e Restore

### Backup

```bash
# Backup completo
pg_dump -h localhost -U postgres -d vendalogo_db > backup.sql

# Backup apenas estrutura
pg_dump -h localhost -U postgres -d vendalogo_db --schema-only > schema.sql

# Backup apenas dados
pg_dump -h localhost -U postgres -d vendalogo_db --data-only > data.sql
```

### Restore

```bash
psql -h localhost -U postgres -d vendalogo_db < backup.sql
```

## Índices

### Criar Índices

Adicione índices em migrações para melhorar performance:

```javascript
up: async (queryInterface, Sequelize) => {
  await queryInterface.createTable('users', { ... });
  
  await queryInterface.addIndex('users', ['email'], {
    unique: true,
    name: 'users_email_unique'
  });
  
  await queryInterface.addIndex('users', ['created_at'], {
    name: 'users_created_at_idx'
  });
}
```

### Índices Recomendados

- Chaves estrangeiras
- Campos usados em `WHERE` frequentes
- Campos usados em `ORDER BY`
- Campos usados em buscas (`ILIKE`)

## Performance

### Otimizações

1. **Use LIMIT e OFFSET** para paginação
2. **Crie índices** em campos de busca e ordenação
3. **Use SELECT específico** ao invés de `SELECT *`
4. **Evite N+1 queries** usando JOINs ou subqueries
5. **Use EXPLAIN ANALYZE** para analisar queries lentas

### Análise de Queries

```sql
EXPLAIN ANALYZE
SELECT * FROM users WHERE email = 'user@example.com';
```

## Troubleshooting

### Erro de Conexão

1. Verificar se PostgreSQL está rodando:
```bash
sudo systemctl status postgresql
```

2. Verificar credenciais no `.env`

3. Testar conexão:
```bash
psql -h localhost -U postgres -d vendalogo_db
```

### Erro de Migração

1. Verificar se banco existe
2. Verificar permissões do usuário
3. Verificar se há migrações conflitantes

### Queries Lentas

1. Verificar índices existentes:
```sql
\d tabela
```

2. Analisar query com `EXPLAIN ANALYZE`
3. Criar índices conforme necessário

## Próximos Passos

1. Documentar schema completo do banco
2. Criar diagrama ER (Entity Relationship)
3. Implementar migrations para todas as tabelas
4. Adicionar índices conforme necessário
5. Configurar backups automáticos em produção

