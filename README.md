# Gerenciador de Estudos

Projeto Full Stack para organizar os estudos de quem estuda em mais de um lugar ao mesmo tempo (por exemplo: um curso técnico, uma faculdade e o estudo por conta própria para o ENEM).

Na aplicação é possível cadastrar **instituições**, as **matérias** de cada instituição e as **tarefas** (atividades, provas e estudos) de cada matéria, acompanhando prioridade, status e data de entrega.

![Visão geral](docs/visao-geral.png)

## Funcionalidades

- CRUD completo de **Instituições**, **Matérias** e **Tarefas** pela interface, usando a Fetch API.
- **Visão geral** que mostra a hierarquia instituição → matérias → tarefas, com o progresso de cada matéria.
- Botões **Concluir** e **Reabrir** para mudar só o status da tarefa (requisição `PATCH`).
- Validação dos dados no back-end com **Zod**, com mensagens de erro mostradas na tela.
- Confirmação antes de excluir. Excluir uma instituição apaga também suas matérias e tarefas (exclusão em cascata).
- Layout responsivo: funciona no computador e no celular.

## Tecnologias

| Parte | Tecnologias |
| --- | --- |
| Back-end | Node.js, Express 5, Zod 4, Prisma 6, MySQL, CORS, dotenv |
| Front-end | HTML, CSS e JavaScript puro (Fetch API), sem frameworks |

## Estrutura do projeto

```
gerenciador-estudos/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma          # modelagem do banco
│   │   └── migrations/            # migrations do Prisma
│   ├── src/
│   │   ├── config/prisma.js       # conexão com o banco
│   │   ├── controllers/           # lógica de cada rota (handlers)
│   │   ├── middlewares/           # validar (Zod) e errorHandler
│   │   ├── routes/                # rotas de cada recurso
│   │   ├── schemas/               # schemas de validação do Zod
│   │   └── server.js              # inicia o servidor Express
│   ├── .env.example               # modelo das variáveis de ambiente
│   └── package.json
├── frontend/
│   ├── index.html
│   ├── css/style.css
│   └── js/
│       ├── api.js                 # funções que usam fetch
│       ├── formularios.js         # cadastro, edição e exclusão
│       └── app.js                 # exibição das listas e abas
└── docs/                          # imagens do README
```

O back-end segue o padrão **MVC** simplificado: as rotas chamam o middleware de validação (Zod) e depois o controller, que usa o Prisma para acessar o banco. Qualquer erro cai no `errorHandler`, que devolve sempre a mesma estrutura de resposta.

## Modelagem do banco

Duas relações **1:N** em sequência: uma instituição tem várias matérias, e uma matéria tem várias tarefas.

```
Instituicao 1 ────< N Materia 1 ────< N Tarefa
```

| Tabela | Campos principais |
| --- | --- |
| `instituicoes` | `id`, `nome` (único), `tipo` (`FACULDADE`, `CURSO` ou `AUTODIDATA`) |
| `materias` | `id`, `nome`, `professor` (opcional), `instituicaoId` → instituições |
| `tarefas` | `id`, `titulo`, `descricao` (opcional), `tipo` (`ATIVIDADE`, `PROVA` ou `ESTUDO`), `prioridade` (`BAIXA`, `MEDIA` ou `ALTA`), `status` (`PENDENTE`, `EM_ANDAMENTO` ou `CONCLUIDA`), `dataEntrega` (opcional), `materiaId` → matérias |

As duas relações usam `onDelete: Cascade`. Os valores padrão de uma tarefa são `ATIVIDADE`, `BAIXA` e `PENDENTE`. O modelo completo está em [`backend/prisma/schema.prisma`](backend/prisma/schema.prisma).

O `include` do Prisma é usado para trazer os dados relacionados de uma só vez:

- `GET /instituicoes` devolve cada instituição com suas matérias e as tarefas de cada matéria.
- `GET /materias` devolve cada matéria com sua instituição (e `GET /materias/:id` também traz as tarefas).
- `GET /tarefas` devolve cada tarefa com sua matéria e a instituição da matéria.

## Como executar o projeto

### Pré-requisitos

- [Node.js](https://nodejs.org/) (versão 18 ou mais nova)
- [MySQL](https://dev.mysql.com/downloads/) instalado e em execução
- [Git](https://git-scm.com/)

### 1. Clonar o repositório

```bash
git clone https://github.com/lipegoms/gerenciador-estudos.git
cd gerenciador-estudos/backend
```

### 2. Instalar as dependências

```bash
npm install
```

### 3. Configurar o arquivo `.env`

Copie o modelo `.env.example` para um arquivo chamado `.env` (dentro da pasta `backend`):

```bash
# Windows (CMD)
copy .env.example .env

# Linux / macOS
cp .env.example .env
```

Abra o `.env` e troque `SUA_SENHA` pela senha do seu MySQL:

```
DATABASE_URL="mysql://root:SUA_SENHA@localhost:3306/gerenciador_estudos"
PORT=3000
```

> O arquivo `.env` guarda a senha do banco e **não é enviado ao GitHub** (está no `.gitignore`).

### 4. Criar o banco de dados e as tabelas

```bash
npx prisma migrate dev
```

O Prisma cria o banco `gerenciador_estudos` (se ele ainda não existir), aplica a migration e gera o Prisma Client.

### 5. Iniciar o back-end

```bash
npm run dev
```

O servidor sobe em `http://localhost:3000`. Para conferir, abra esse endereço no navegador: deve aparecer a mensagem `API do Gerenciador de Estudos rodando!`.

### 6. Abrir o front-end

Com o back-end rodando, abra o arquivo `frontend/index.html` no navegador (dois cliques no arquivo ou a extensão Live Server do VS Code).

## Rotas da API

Base: `http://localhost:3000`

### Instituições — `/instituicoes`

| Método | Rota | Descrição |
| --- | --- | --- |
| GET | `/instituicoes` | Lista as instituições com matérias e tarefas |
| GET | `/instituicoes/:id` | Busca uma instituição com matérias e tarefas |
| POST | `/instituicoes` | Cadastra uma instituição |
| PUT | `/instituicoes/:id` | Atualiza uma instituição |
| DELETE | `/instituicoes/:id` | Exclui (apaga também matérias e tarefas dela) |

### Matérias — `/materias`

| Método | Rota | Descrição |
| --- | --- | --- |
| GET | `/materias` | Lista as matérias (aceita `?instituicaoId=1` para filtrar) |
| GET | `/materias/:id` | Busca uma matéria com instituição e tarefas |
| POST | `/materias` | Cadastra uma matéria |
| PUT | `/materias/:id` | Atualiza uma matéria |
| DELETE | `/materias/:id` | Exclui (apaga também as tarefas dela) |

### Tarefas — `/tarefas`

| Método | Rota | Descrição |
| --- | --- | --- |
| GET | `/tarefas` | Lista as tarefas com matéria e instituição |
| GET | `/tarefas/:id` | Busca uma tarefa |
| POST | `/tarefas` | Cadastra uma tarefa |
| PUT | `/tarefas/:id` | Atualiza todos os campos da tarefa |
| PATCH | `/tarefas/:id` | Atualiza só os campos enviados (ex.: `{ "status": "CONCLUIDA" }`) |
| DELETE | `/tarefas/:id` | Exclui uma tarefa |

### Exemplos de corpo (JSON)

```json
// POST /instituicoes
{ "nome": "Senai", "tipo": "CURSO" }

// POST /materias
{ "nome": "Banco de Dados", "professor": "Marina", "instituicaoId": 1 }

// POST /tarefas  (apenas titulo e materiaId são obrigatórios)
{
  "titulo": "Prova de Banco de Dados",
  "descricao": "Capítulos 1 a 4",
  "tipo": "PROVA",
  "prioridade": "ALTA",
  "status": "EM_ANDAMENTO",
  "dataEntrega": "2026-12-20",
  "materiaId": 1
}
```

### Validação e erros

Os dados enviados são validados com Zod antes de chegar ao banco (por exemplo: nome com 2 a 100 caracteres, título da tarefa com pelo menos 3, tipo e status dentro das opções permitidas, data no formato `AAAA-MM-DD`). Todos os erros seguem o mesmo formato:

```json
{
  "sucesso": false,
  "erro": "Falha na validação dos dados",
  "codigo": "DADOS_INVALIDOS",
  "detalhes": [
    { "campo": "titulo", "mensagem": "O título da tarefa deve ter pelo menos 3 caracteres" }
  ]
}
```

| Situação | Status | Código |
| --- | --- | --- |
| Dados inválidos | 400 | `DADOS_INVALIDOS` |
| Nome de instituição repetido | 400 | `DADO_DUPLICADO` |
| Instituição ou matéria informada não existe | 400 | `INSTITUICAO_INEXISTENTE` / `MATERIA_INEXISTENTE` |
| JSON malformado | 400 | `JSON_INVALIDO` |
| Registro não encontrado | 404 | `NAO_ENCONTRADO` |
| Erro inesperado | 500 | `ERRO_INTERNO` |

## Telas

| Tarefas no computador | Tarefas no celular |
| --- | --- |
| ![Tarefas](docs/tarefas.png) | ![Celular](docs/celular.png) |

## Segurança

- O arquivo `.env` (senha do banco) e a pasta `node_modules` estão no `.gitignore` e nunca foram enviados ao repositório.
- O repositório contém apenas o `.env.example`, com um valor de exemplo no lugar da senha.
- No front-end, os textos vindos da API são inseridos com `textContent`, o que impede que um nome com HTML ou script seja executado na página.

## Autor

Projeto desenvolvido por [Filipe Gomes](https://github.com/lipegoms) como atividade de Full Stack.
