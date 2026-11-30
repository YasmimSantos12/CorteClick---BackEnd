# CorteClick — API REST para agendamento de barbearias

## 1. Projeto e instituição parceira

**CorteClick** é um sistema de agendamento para barbearias. Clientes podem agendar serviços; profissionais mantêm seus perfis e serviços; a equipe da barbearia acompanha os agendamentos. Projeto desenvolvido para a **UNITINS — Universidade Estadual do Tocantins**.

Esta entrega implementa a API REST em Node.js, Express e Prisma. O sistema Laravel existente no repositório é mantido separadamente; os testes desta atividade devem ser feitos na API descrita abaixo.

## 2. Integrantes e responsabilidade pelos CRUDs

| Integrante | CRUD |
| --- | --- |
| Yasmim Santos | Profissionais |
| Richardy Machado | Serviços |
| Marcos Vinicius | Agendamentos |

## 3. Tecnologias

- Node.js **22.14.0**
- Express 5
- Prisma ORM 6
- SQLite
- JWT para autenticação
- bcryptjs para criptografia de senhas
- Zod para validação de entrada

## 4. Instalação e execução

1. Clone o repositório e entre na pasta da API:

   ```bash
   git clone <URL_PUBLICA_DO_REPOSITORIO>
   cd CorteClick-main/api
   ```

2. Instale as dependências:

   ```bash
   npm install
   ```

3. Crie o arquivo `.env` a partir do exemplo (PowerShell: `Copy-Item .env.example .env`; macOS/Linux: `cp .env.example .env`). Configure um valor próprio e longo para `JWT_SECRET`. O SQLite será criado em `api/prisma/dev.db`.

4. Aplique as migrations e gere o cliente Prisma:

   ```bash
   npx prisma migrate dev
   npx prisma generate
   ```

5. Inicie a API:

   ```bash
   npm run dev
   ```

   A API sobe em `http://localhost:3000`. Verifique o serviço em `GET /health`. Não é necessário seed: cadastre os usuários pelo fluxo de autenticação.

## 5. Rotas da API

Todas as rotas de CRUD exigem `Authorization: Bearer <JWT>`. Os campos são enviados em JSON. As rotas de autenticação são públicas.

| Método | URL | Descrição | Token |
| --- | --- | --- | --- |
| GET | `/health` | Verifica se a API está ativa | Não |
| POST | `/auth/register` | Cadastra usuário; aceita `CLIENT` ou `PROFESSIONAL` | Não |
| POST | `/auth/login` | Valida credenciais e retorna JWT | Não |
| POST | `/auth/forgot-password` | Gera token de recuperação com expiração | Não |
| POST | `/auth/reset-password` | Redefine a senha e invalida o token | Não |
| POST | `/professionals` | Cria perfil profissional | Sim |
| GET | `/professionals` | Lista profissionais | Sim |
| GET | `/professionals/:id` | Busca profissional por ID | Sim |
| PUT | `/professionals/:id` | Atualiza profissional | Sim |
| DELETE | `/professionals/:id` | Exclui profissional | Sim |
| POST | `/services` | Cria serviço | Sim |
| GET | `/services` | Lista serviços | Sim |
| GET | `/services/:id` | Busca serviço por ID | Sim |
| PUT | `/services/:id` | Atualiza serviço | Sim |
| DELETE | `/services/:id` | Exclui serviço | Sim |
| POST | `/appointments` | Cria agendamento | Sim |
| GET | `/appointments` | Lista agendamentos | Sim |
| GET | `/appointments/:id` | Busca agendamento por ID | Sim |
| PUT | `/appointments/:id` | Atualiza agendamento | Sim |
| DELETE | `/appointments/:id` | Exclui agendamento | Sim |

Exemplo de cadastro (`POST /auth/register`):

```json
{
  "name": "Ana Cliente",
  "email": "ana@example.com",
  "password": "SenhaForte123",
  "phone": "63999990000",
  "role": "CLIENT"
}
```

Exemplo de profissional (`POST` ou `PUT /professionals/:id`):

```json
{
  "userId": 2,
  "specialty": "Barbeiro",
  "description": "Atendimento com hora marcada",
  "phone": "63999991111",
  "startTime": "09:00",
  "endTime": "18:00",
  "availableDays": ["monday", "tuesday", "wednesday", "thursday", "friday"]
}
```

Exemplo de serviço (`POST` ou `PUT /services/:id`):

```json
{
  "professionalId": 1,
  "name": "Corte masculino",
  "price": 45,
  "duration": 40,
  "description": "Corte tradicional",
  "isActive": true
}
```

Exemplo de agendamento (`POST` ou `PUT /appointments/:id`):

```json
{
  "clientId": 1,
  "professionalId": 1,
  "serviceId": 1,
  "appointmentDate": "2026-12-15T14:30:00.000Z",
  "status": "PENDING",
  "notes": "Preferência por corte curto"
}
```

Respostas usam `201` na criação, `200` em consultas e atualizações, `204` na exclusão, `400` para entrada inválida, `401` para credenciais/token inválidos, `404` para recurso ou rota inexistente, `409` para conflito de unicidade e `500` para erro interno.

## 6. Roteiro de testes para o tutor

1. Inicie o servidor e importe [`docs/CorteClick.postman_collection.json`](docs/CorteClick.postman_collection.json) no Postman.
2. Execute as requisições da coleção na ordem apresentada. A sequência cadastra um cliente, cadastra um profissional, faz login e grava o JWT automaticamente na variável `token`.
3. Use o token salvo para testar os cinco endpoints de cada CRUD: criar, listar, buscar por ID, atualizar e excluir. Os IDs são gravados automaticamente. Os dados dependentes são criados antes dos agendamentos.
4. No fim, execute **Solicitar token de recuperação** e depois **Redefinir senha**. A rota retorna `recoveryToken` no corpo da resposta para fins de avaliação; a coleção salva esse valor automaticamente. O token expira conforme `RESET_TOKEN_TTL_MINUTES` (30 minutos por padrão) e só pode ser usado uma vez.
5. Execute **Validar login com a nova senha** para confirmar a redefinição. Para repetir todo o roteiro com os mesmos e-mails, remova `api/prisma/dev.db` depois de parar o servidor e rode novamente `npx prisma migrate dev`.

Os registros de exemplo são encadeados por IDs capturados nas respostas. As requisições de exclusão ficam na pasta **Limpeza** e devem ser feitas depois de concluir os testes dos CRUDs.
