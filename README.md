# ValiMais: Despensa Inteligente

Aplicativo móvel para controle da despensa doméstica e da validade dos alimentos. O usuário cadastra produtos pelo código de barras (EAN-13), recebe avisos antes do vencimento, registra o que foi consumido ou descartado e pode gerar receitas com os itens que ainda estão dentro da validade.

Projeto de Graduação em Sistemas de Informação da Universidade Federal do Rio Grande (FURG), 2026.

> **Despensa Inteligente ValiMais: Prototipação e Implementação de um Aplicativo de Gerenciamento de Estoque Residencial Baseado em Códigos EAN-13 e Recomendação de Receitas**
> Autora: Marina Fernandes da Silva · Orientadora: Profa. Dra. Diana Francisca Adamatti

## Funcionalidades

- **Cadastro por código de barras:** a câmera lê o código EAN-13. O backend busca o produto no banco local e, se ele não estiver lá, na API da [Open Food Facts](https://world.openfoodfacts.org/). Os dados podem ser revisados antes de salvar.
- **Controle de validade:** os itens são ordenados pela data de vencimento, e o app agenda notificações locais 7 dias e 1 dia antes do vencimento.
- **Registro de consumo e descarte:** cada item pode ser marcado como consumido ou descartado.
- **Painel:** mostra a taxa de desperdício do mês, calculada como descartados ÷ (consumidos + descartados), e a compara com a do mês anterior.
- **Receitas com IA:** gera receitas a partir dos itens escolhidos usando o Llama 3.1 via [Ollama](https://ollama.com/). Itens vencidos são filtrados no backend antes de montar o prompt.
- **Lista de compras:** itens digitados ou adicionados direto da despensa.
- **Contas de usuário:** senhas com hash (bcrypt) e autenticação por token JWT.

## Tecnologias

| Camada | Tecnologias |
|---|---|
| Aplicativo | React Native, Expo (expo-router, expo-camera, expo-notifications), TypeScript |
| Backend | Node.js, Express, Sequelize |
| Banco de dados | PostgreSQL |
| Serviços externos | Open Food Facts (API v2), Ollama com Llama 3.1 |

## Estrutura

```
valimais-tcc/
├── backend/                 API REST (Node.js + Express)
│   ├── index.js             ponto de entrada: conecta ao banco e sobe o servidor
│   └── src/
│       ├── config/          variáveis de ambiente e conexão com o banco
│       ├── controllers/     regras de cada rota
│       ├── middlewares/     autenticação JWT e tratamento de erros
│       ├── models/          Usuario, Produto, Despensa, Receita, ListaDeCompras
│       ├── routes/          definição das rotas
│       ├── services/        Open Food Facts e geração de receitas (Ollama)
│       └── utils/           normalização dos dados dos produtos
└── frontend/valimais-tcc/   aplicativo (React Native + Expo)
    └── src/
        ├── app/             telas (expo-router)
        ├── components/      componentes reutilizáveis
        ├── services/        API, armazenamento e notificações
        └── utils/           cálculos da despensa e do painel
```

## Como executar

### Pré-requisitos

- Node.js e npm
- PostgreSQL
- [Ollama](https://ollama.com/) com o modelo `llama3.1` (só para gerar receitas)
- Um celular com o app [Expo Go](https://expo.dev/go) instalado, na mesma rede Wi-Fi do computador

### 1. Banco de dados e Ollama

Crie um banco vazio no PostgreSQL. As tabelas são criadas automaticamente quando o backend sobe.

```bash
ollama pull llama3.1
```

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env   # preencha as variáveis
npm run dev
```

| Variável | Descrição | Padrão |
|---|---|---|
| `DB_URL` | URL de conexão com o PostgreSQL | — |
| `JWT_SECRET` | chave usada para assinar os tokens | defina uma chave própria |
| `PORT` | porta da API | `3000` |
| `OLLAMA_URL` | endereço do Ollama | `http://localhost:11434` |
| `OLLAMA_MODEL` | modelo usado nas receitas | `llama3.1` |
| `OLLAMA_TIMEOUT_MS` | tempo máximo de espera pela IA | `180000` |

### 3. Aplicativo

```bash
cd frontend/valimais-tcc
npm install
npx expo start
```

## Rotas da API

Todas começam com `/api`. As rotas marcadas com 🔒 exigem o cabeçalho `Authorization: Bearer <token>`.

| Método | Rota | Descrição |
|---|---|---|
| POST | `/auth/cadastro` | cria uma conta |
| POST | `/auth/login` | retorna o token |
| GET 🔒 | `/produtos/barcode/:barcode` | busca um produto pelo código de barras |
| GET 🔒 | `/produtos/despensa` | lista a despensa |
| POST 🔒 | `/produtos/despensa` | adiciona um item |
| PUT 🔒 | `/produtos/despensa/:id` | atualiza um item (validade, quantidade, status) |
| DELETE 🔒 | `/produtos/despensa/:id` | remove um item |
| GET 🔒 | `/lista` | lista de compras |
| POST 🔒 | `/lista` | adiciona um item digitado |
| POST 🔒 | `/lista/despensa/:despensaId` | adiciona à lista um item da despensa |
| DELETE 🔒 | `/lista/:id` | remove um item |
| DELETE 🔒 | `/lista` | limpa a lista |
| GET 🔒 | `/receitas` | receitas salvas |
| POST 🔒 | `/receitas/gerar` | gera uma receita com IA |
| POST 🔒 | `/receitas` | salva uma receita |
| DELETE 🔒 | `/receitas/:id` | remove uma receita |

