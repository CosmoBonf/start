# Documentação de API Endpoints

## Base URL

```
http://localhost:3000
```

## Autenticação

A API utiliza JWT (JSON Web Tokens) para autenticação. O token é armazenado em cookie HTTP-only.

### Headers

Para rotas protegidas, inclua o cookie de autenticação na requisição. O cookie é enviado automaticamente pelo navegador quando `credentials: true` está configurado.

## Endpoints

### Autenticação

#### POST /auth/login

Realiza login do usuário.

**Request:**
```json
{
  "email": "usuario@example.com",
  "password": "senha123"
}
```

**Response (200):**
```json
{
  "user": {
    "id": 1,
    "name": "Usuário",
    "email": "usuario@example.com"
  },
  "token": "jwt_token_aqui"
}
```

**Response (400):**
```json
{
  "error": "Email ou senha inválidos"
}
```

**Validação:**
- `email`: obrigatório, formato de email válido
- `password`: obrigatório, mínimo 6 caracteres

---

#### GET /auth/me

Retorna informações do usuário autenticado.

**Headers:**
- Cookie: `token` (JWT)

**Response (200):**
```json
{
  "id": 1,
  "name": "Usuário",
  "email": "usuario@example.com",
  "type": "admin"
}
```

**Response (401):**
```json
{
  "error": "Não autenticado"
}
```

---

#### POST /auth/logout

Realiza logout do usuário (limpa cookie).

**Response (200):**
```json
{
  "message": "Logout realizado com sucesso"
}
```

**Nota:** Esta rota não requer autenticação.

---

## Códigos de Status HTTP

| Código | Descrição |
|--------|-----------|
| 200 | Sucesso |
| 201 | Criado com sucesso |
| 204 | Sucesso sem conteúdo (No Content) |
| 400 | Erro de validação ou requisição inválida |
| 401 | Não autenticado |
| 403 | Não autorizado |
| 404 | Recurso não encontrado |
| 500 | Erro interno do servidor |

## Estrutura de Resposta

### Sucesso

**Listagem:**
```json
{
  "dados": [...],
  "paginacao": {
    "page": 1,
    "limit": 10,
    "total": 100,
    "totalPages": 10
  }
}
```

**Item único:**
```json
{
  "id": 1,
  "campo1": "valor1",
  "campo2": "valor2"
}
```

### Erro

```json
{
  "error": "Mensagem de erro descritiva"
}
```

## Paginação

Para endpoints de listagem, use query parameters:

- `page`: Número da página (padrão: 1)
- `limit`: Itens por página (padrão: 10)
- `search`: Termo de busca (opcional)

**Exemplo:**
```
GET /recurso?page=2&limit=20&search=termo
```

## Filtros e Busca

Muitos endpoints de listagem suportam busca através do parâmetro `search`:

```
GET /recurso?search=termo
```

A busca geralmente é feita em múltiplos campos (nome, email, documento, etc.).

## Ordenação

Por padrão, listagens são ordenadas por `created_at DESC` (mais recentes primeiro).

## Observações

### Endpoints em Desenvolvimento

Alguns endpoints podem estar em desenvolvimento ou não implementados completamente. Verifique o código-fonte para status atual.

### Middlewares

- `authenticate`: Protege rotas que requerem autenticação
- `validate`: Valida dados de entrada usando express-validator

### CORS

A API está configurada para aceitar requisições de:
- `http://localhost:5173` (Vite default)
- `http://localhost:3000` (desenvolvimento)
- URLs configuradas em `FRONTEND_URL`

Em desenvolvimento, qualquer origin `localhost` é permitida.

## Exemplos de Uso

### Login

```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "usuario@example.com",
    "password": "senha123"
  }' \
  -c cookies.txt
```

### Requisição Autenticada

```bash
curl -X GET http://localhost:3000/auth/me \
  -b cookies.txt
```

### Logout

```bash
curl -X POST http://localhost:3000/auth/logout \
  -b cookies.txt
```

## Próximos Endpoints

Conforme o projeto evolui, novos endpoints serão adicionados. Consulte:

- Controllers em `src/controllers/` para ver implementações
- Rotas em `src/routes/` para ver endpoints disponíveis
- Services em `src/services/` para lógica de negócio

## Documentação Futura

Recomenda-se implementar:

1. **Swagger/OpenAPI**: Documentação interativa da API
2. **Postman Collection**: Coleção de requisições para testes
3. **Exemplos de Integração**: Código de exemplo para diferentes linguagens

## Notas de Implementação

### Status Atual

- ✅ Estrutura de rotas configurada
- ✅ Sistema de autenticação básico (parcial)
- ⚠️ Middlewares precisam ser implementados
- ⚠️ Validadores precisam ser criados
- ⚠️ Services precisam ser implementados

### Melhorias Sugeridas

1. Adicionar rate limiting
2. Implementar versionamento de API (`/api/v1/...`)
3. Adicionar documentação Swagger
4. Implementar testes de integração
5. Adicionar logging estruturado de requisições

