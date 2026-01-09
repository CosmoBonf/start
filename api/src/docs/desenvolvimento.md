# Guia de Desenvolvimento

## Setup Inicial

### 1. Clonar e Instalar

```bash
# Instalar dependências
npm install
```

### 2. Configurar Ambiente

```bash
# Copiar arquivo de exemplo (se existir)
cp .env.example .env

# Editar .env com suas configurações
nano .env
```

### 3. Configurar Banco de Dados

```bash
# Criar banco de dados
createdb vendalogo_db

# Executar migrações
npm run migrate

# Executar seeders (opcional)
npm run seed
```

### 4. Iniciar Desenvolvimento

```bash
# Iniciar servidor em modo watch
npm run dev
```

## Estrutura de Desenvolvimento

### Criando uma Nova Rota

1. **Criar arquivo de rota** em `src/routes/`:

```javascript
// src/routes/exemplo.js
import { ExemploController } from '../controllers/index.js';
import { authenticate, validate } from '../middlewares/index.js';

export default (app) => {
  app.get('/exemplo', authenticate, ExemploController.listar);
  app.post('/exemplo', authenticate, validate(validarExemplo), ExemploController.criar);
  app.get('/exemplo/:id', authenticate, ExemploController.buscar);
  app.put('/exemplo/:id', authenticate, ExemploController.atualizar);
  app.delete('/exemplo/:id', authenticate, ExemploController.remover);
};
```

2. **A rota será carregada automaticamente** pelo `load-routes.js`

### Criando um Novo Controller

1. **Criar arquivo** em `src/controllers/`:

```javascript
// src/controllers/ExemploController.js
import { ExemploService } from '../services/index.js';

class ExemploController {
  async listar(req, res) {
    try {
      const { page = 1, limit = 10, search } = req.query;
      const resultado = await ExemploService.listar({ page, limit, search });
      return res.json(resultado);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  async criar(req, res) {
    try {
      const dados = req.body;
      const resultado = await ExemploService.criar(dados);
      return res.status(201).json(resultado);
    } catch (error) {
      return res.status(400).json({ error: error.message });
    }
  }

  async buscar(req, res) {
    try {
      const { id } = req.params;
      const resultado = await ExemploService.buscarPorId(id);
      if (!resultado) {
        return res.status(404).json({ error: 'Não encontrado' });
      }
      return res.json(resultado);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  async atualizar(req, res) {
    try {
      const { id } = req.params;
      const dados = req.body;
      const resultado = await ExemploService.atualizar(id, dados);
      if (!resultado) {
        return res.status(404).json({ error: 'Não encontrado' });
      }
      return res.json(resultado);
    } catch (error) {
      return res.status(400).json({ error: error.message });
    }
  }

  async remover(req, res) {
    try {
      const { id } = req.params;
      const sucesso = await ExemploService.remover(id);
      if (!sucesso) {
        return res.status(404).json({ error: 'Não encontrado' });
      }
      return res.status(204).send();
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }
}

export default new ExemploController();
```

2. **Exportar no index.js**:

```javascript
// src/controllers/index.js
export { default as AuthController } from './AuthController.js';
export { default as ExemploController } from './ExemploController.js';
```

### Criando um Novo Service

1. **Criar arquivo** em `src/services/`:

```javascript
// src/services/ExemploService.js
import * as ExemploModel from '../models/Exemplo.js';

class ExemploService {
  async listar(filtros = {}) {
    const { page = 1, limit = 10, search } = filtros;
    const offset = (page - 1) * limit;

    const [dados, total] = await Promise.all([
      ExemploModel.findAll({ limit, offset, search }),
      ExemploModel.count({ search })
    ]);

    return {
      dados,
      paginacao: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  async criar(dados) {
    // Validações de negócio
    if (!dados.nome) {
      throw new Error('Nome é obrigatório');
    }

    // Transformações de dados
    const dadosProcessados = {
      ...dados,
      nome: dados.nome.trim()
    };

    return await ExemploModel.create(dadosProcessados);
  }

  async buscarPorId(id) {
    return await ExemploModel.findById(id);
  }

  async atualizar(id, dados) {
    const existe = await ExemploModel.findById(id);
    if (!existe) {
      return null;
    }

    return await ExemploModel.update(id, dados);
  }

  async remover(id) {
    const existe = await ExemploModel.findById(id);
    if (!existe) {
      return false;
    }

    await ExemploModel.remove(id);
    return true;
  }
}

export default new ExemploService();
```

2. **Exportar no index.js**:

```javascript
// src/services/index.js
export { default as AuthService } from './AuthService.js';
export { default as ExemploService } from './ExemploService.js';
```

### Criando um Novo Model

1. **Criar arquivo** em `src/models/`:

```javascript
// src/models/Exemplo.js
import { query } from '../db.js';

export const findAll = async (filters = {}) => {
  let sql = 'SELECT * FROM exemplos WHERE 1=1';
  const params = [];
  let paramIndex = 1;

  if (filters.search) {
    sql += ` AND (nome ILIKE $${paramIndex} OR descricao ILIKE $${paramIndex})`;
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

export const findById = async (id) => {
  const sql = 'SELECT * FROM exemplos WHERE id = $1';
  const result = await query(sql, [id]);
  return result.rows[0] || null;
};

export const create = async (data) => {
  const sql = `
    INSERT INTO exemplos (nome, descricao, created_at, updated_at)
    VALUES ($1, $2, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
    RETURNING *
  `;
  const params = [data.nome, data.descricao || null];
  const result = await query(sql, params);
  return result.rows[0];
};

export const update = async (id, data) => {
  const updates = [];
  const params = [];
  let paramIndex = 1;

  if (data.nome !== undefined) {
    updates.push(`nome = $${paramIndex++}`);
    params.push(data.nome);
  }
  if (data.descricao !== undefined) {
    updates.push(`descricao = $${paramIndex++}`);
    params.push(data.descricao);
  }

  if (updates.length === 0) {
    return findById(id);
  }

  updates.push(`updated_at = CURRENT_TIMESTAMP`);
  params.push(id);

  const sql = `
    UPDATE exemplos 
    SET ${updates.join(', ')}
    WHERE id = $${paramIndex}
    RETURNING *
  `;
  const result = await query(sql, params);
  return result.rows[0] || null;
};

export const remove = async (id) => {
  const sql = 'DELETE FROM exemplos WHERE id = $1 RETURNING id';
  const result = await query(sql, [id]);
  return result.rows[0] || null;
};

export const count = async (filters = {}) => {
  let sql = 'SELECT COUNT(*) as total FROM exemplos WHERE 1=1';
  const params = [];
  let paramIndex = 1;

  if (filters.search) {
    sql += ` AND (nome ILIKE $${paramIndex} OR descricao ILIKE $${paramIndex})`;
    params.push(`%${filters.search}%`);
  }

  const result = await query(sql, params);
  return parseInt(result.rows[0].total, 10);
};
```

2. **Exportar no index.js**:

```javascript
// src/models/index.js
export * as User from './User.js';
export * as Client from './Client.js';
export * as Exemplo from './Exemplo.js';
```

### Criando uma Migração

```bash
# Criar nova migração
npx sequelize-cli migration:generate --name create-exemplo-table
```

Editar o arquivo gerado em `database/migrations/`:

```javascript
'use strict';

module.exports = {
  up: (queryInterface, Sequelize) => {
    return queryInterface.createTable('exemplos', {
      id: {
        type: Sequelize.BIGINT,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
      },
      nome: {
        type: Sequelize.STRING(255),
        allowNull: false
      },
      descricao: {
        type: Sequelize.TEXT,
        allowNull: true
      },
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
    return queryInterface.dropTable('exemplos');
  }
};
```

Executar migração:
```bash
npm run migrate
```

## Padrões de Código

### Convenções de Nomenclatura

- **Arquivos**: PascalCase para classes (Controllers), camelCase para utilitários
- **Variáveis/Funções**: camelCase
- **Constantes**: UPPER_SNAKE_CASE
- **Banco de dados**: snake_case (tabelas e colunas)

### Estrutura de Resposta

**Sucesso:**
```javascript
// Listagem com paginação
res.json({
  dados: [...],
  paginacao: {
    page: 1,
    limit: 10,
    total: 100,
    totalPages: 10
  }
});

// Item único
res.json({ id: 1, nome: 'Exemplo' });

// Criação
res.status(201).json({ id: 1, nome: 'Exemplo' });

// Atualização
res.json({ id: 1, nome: 'Exemplo Atualizado' });

// Remoção
res.status(204).send();
```

**Erro:**
```javascript
// Erro de validação
res.status(400).json({ error: 'Mensagem de erro' });

// Não encontrado
res.status(404).json({ error: 'Recurso não encontrado' });

// Erro de servidor
res.status(500).json({ error: 'Erro interno do servidor' });
```

### Tratamento de Erros

```javascript
try {
  // código
} catch (error) {
  console.error('Erro:', error);
  return res.status(500).json({ error: error.message });
}
```

### Validação de Dados

Criar validadores em `src/utils/validators.js`:

```javascript
import { body } from 'express-validator';

export const validarExemplo = [
  body('nome')
    .notEmpty().withMessage('Nome é obrigatório')
    .isLength({ min: 3, max: 255 }).withMessage('Nome deve ter entre 3 e 255 caracteres'),
  body('descricao')
    .optional()
    .isLength({ max: 1000 }).withMessage('Descrição deve ter no máximo 1000 caracteres')
];
```

Usar nas rotas:
```javascript
import { validate } from '../middlewares/index.js';
import { validarExemplo } from '../utils/validators.js';

app.post('/exemplo', authenticate, validate(validarExemplo), Controller.criar);
```

## Debugging

### Logs

O projeto usa `morgan` para logging de requisições HTTP. Em desenvolvimento, use:

```javascript
console.log('Debug:', variavel);
console.error('Erro:', error);
```

### Variável DEVELOP

Com `DEVELOP=dev` no `.env`, o `load-routes.js` mostra quais rotas foram carregadas.

### Testando Queries SQL

```javascript
import { query } from '../db.js';

const resultado = await query('SELECT * FROM tabela WHERE id = $1', [1]);
console.log(resultado.rows);
```

## Boas Práticas

1. **Sempre use transações** para operações que modificam múltiplas tabelas
2. **Valide dados** antes de processar
3. **Use prepared statements** (parâmetros `$1, $2...`) para prevenir SQL injection
4. **Trate erros** adequadamente
5. **Use async/await** consistentemente
6. **Documente funções complexas** com comentários
7. **Mantenha funções pequenas** e com responsabilidade única
8. **Teste endpoints** manualmente ou com testes automatizados

## Próximos Passos

1. Implementar middlewares faltantes (`authenticate`, `validate`, `errorHandler`)
2. Criar validadores em `utils/validators.js`
3. Implementar services conforme necessário
4. Adicionar testes automatizados
5. Configurar CI/CD

