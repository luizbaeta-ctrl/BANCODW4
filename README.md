## Form Backend (NestJS)

Este backend foi criado para receber os dados do formulário (`index.html`) e persistir em um banco Postgres hospedado no Neon.

### Pré-requisitos

- Node.js 18+ instalado.
- Acesso a um banco Postgres (por exemplo, o Neon) com a connection string pronta.

### Passos para rodar localmente

1. Copie o arquivo `.env.example` para `.env` e atualize a variável `DATABASE_URL` com a string do Neon:

   ```bash
   cd backend
   cp .env.example .env
   ```

   A string deve incluir `?sslmode=require`.

2. Instale as dependências:

   ```bash
   npm install
   ```

3. Crie as tabelas no banco com o Prisma (use `db push` para ambiente de estudo ou `migrate` para versionar as alterações):

   ```bash
   npx prisma db push
   # ou: npx prisma migrate dev --name init
   ```

4. Suba o servidor em modo desenvolvimento:

   ```bash
   npm run start:dev
   ```

   O backend ficará acessível na porta `3000` (configurável via `PORT` no `.env`).

### Endpoints

- `POST /accounts`: cria uma conta nova. Exemplo de payload:

  ```json
  {
    "username": "Maria Silva",
    "email": "maria@example.com",
    "password": "segredo123",
    "personType": "fisica",
    "cpf": "12345678901"
  }
  ```

- `GET /accounts`: lista as contas cadastradas (sem retornar o hash da senha).

### Observações importantes

- O Prisma gera o cliente automaticamente a partir do arquivo `prisma/schema.prisma`. Sempre que alterar o schema, rode `npx prisma generate`.
- Utilize `npx prisma migrate dev` para versionar alterações do banco de dados. Para ambiente de demonstração, `npx prisma db push` já cria/atualiza as tabelas.
- As senhas são armazenadas com hash utilizando `bcrypt`. Não é necessário enviar confirmação de senha para o backend.
- Caso deseje consumir a API a partir de outra origem (por exemplo, uma URL publica do frontend), defina `FRONTEND_ORIGIN` no `.env`.
