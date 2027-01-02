# ShopCart — e-commerce full stack demonstrativo

[![CI](https://github.com/vandersant7/shopcart-react/actions/workflows/ci.yml/badge.svg)](https://github.com/vandersant7/shopcart-react/actions/workflows/ci.yml)

Aplicação de e-commerce desenvolvida originalmente como proposta prática do curso de React da Unifel e evoluída para uma aplicação full stack: frontend em React e TypeScript, backend próprio em Node.js e Express, PostgreSQL, autenticação e autorização reais, pedidos persistidos e execução completa com Docker.

> Os produtos, preços, avaliações e estoques são demonstrativos, criados por seed. O pagamento também é demonstrativo: nenhum dado de cartão é coletado e nenhum pagamento real é processado.

## Prévia

![Catálogo da ShopCart em desktop](docs/images/catalogo-desktop.png)

<p align="center">
  <img src="docs/images/catalogo-mobile.png" alt="Catálogo da ShopCart em mobile" width="390" />
</p>

![Página Meus pedidos em desktop](docs/images/meus-pedidos-desktop.png)

![Área administrativa de produtos em desktop](docs/images/admin-produtos-desktop.png)

## Funcionalidades

- Catálogo servido pela API própria, com busca sem acento, filtro por categoria e ordenação por relevância, preço, nome e avaliação, tudo refletido na URL.
- Produtos próprios em português, preços em reais (centavos no banco) e imagens geradas no repositório, sem marca de terceiros.
- Carrinho lateral com badge por total de unidades e favoritos com página própria, persistidos no navegador.
- Cadastro e login reais: senha com hash Argon2id, sessão opaca em cookie `httpOnly` guardada como hash no banco, expiração de 7 dias e limite de tentativas.
- Checkout protegido que cria pedido real no banco, com número sequencial, total calculado pelo servidor e baixa de estoque em transação.
- Página "Meus pedidos" com status, itens, total e endereço de entrega; cada usuário só acessa os próprios pedidos.
- Área administrativa protegida por papel: criar, editar, ativar e desativar produtos (nunca apagar, para preservar o histórico) e confirmar ou cancelar pedidos, com devolução de estoque ao cancelar.
- Estados de carregamento, erro com nova tentativa e nenhum resultado; página 404 e páginas informativas.
- Layout responsivo, foco visível, rótulos acessíveis e rotas carregadas sob demanda.

## Arquitetura

```text
Navegador
   │
   ▼
web (nginx) ── arquivos do frontend + proxy de /api
   │
   ▼
api (Node.js + Express + TypeScript)
   │
   ▼
db (PostgreSQL 17)
```

O frontend sempre chama `/api` na mesma origem: no Docker quem faz o proxy é o nginx e, em desenvolvimento, o Vite. É isso que permite o cookie de sessão funcionar sem expor token ao JavaScript.

## Tecnologias

- **Frontend:** React 19, TypeScript strict, Vite, React Router, Material UI, Context API
- **Backend:** Node.js, Express, TypeScript strict, Prisma, PostgreSQL, Zod, Helmet, Argon2id
- **Qualidade:** Vitest, Testing Library, Supertest, ESLint, Prettier
- **Infraestrutura:** Docker, Docker Compose, nginx, GitHub Actions

## Como rodar com Docker (recomendado)

Pré-requisito: Docker com Compose.

```bash
git clone https://github.com/vandersant7/shopcart-react.git
cd shopcart-react
docker compose up --build
```

A API aplica as migrations automaticamente na subida. Em outro terminal, rode o seed uma vez para criar categorias, produtos e, se as variáveis estiverem definidas, o administrador:

```bash
docker compose exec api npx tsx prisma/seed.ts
```

Depois abra http://localhost:8080.

Para criar o administrador no seed, defina antes de subir (ou em um arquivo `.env` na raiz, a partir de `.env.example`):

```bash
ADMIN_NAME="Seu nome"
ADMIN_EMAIL="admin@exemplo.com"
ADMIN_PASSWORD="uma-senha-forte"
```

O seed é idempotente: rodar de novo não duplica nem sobrescreve produtos, estoques ou a senha do admin.

Para parar mantendo os dados: `docker compose down`. Para apagar também o banco: `docker compose down -v`.

## Como rodar sem Docker

Pré-requisitos: Node.js 22+ e PostgreSQL acessível.

```bash
# Banco (exemplo com Docker só para o PostgreSQL)
docker compose up -d db

# Backend
cd server
npm install
cp ../.env.example .env   # ajuste DATABASE_URL se necessário
npx prisma generate
npx prisma migrate deploy
npm run prisma:seed
npm run dev               # API em http://localhost:3333

# Frontend, em outro terminal
cd ..
npm install
npm run dev               # http://localhost:5173, com proxy de /api
```

## Variáveis de ambiente

Veja `.env.example`. As principais:

| Variável | Uso |
| --- | --- |
| `WEB_PORT` | Porta da web no Compose (padrão `8080`) |
| `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_PORT` | Banco no Compose |
| `DATABASE_URL` | Conexão da API com o PostgreSQL (fora do Compose) |
| `PORT` | Porta da API (padrão `3333`) |
| `WEB_ORIGIN` | Origem permitida no CORS |
| `COOKIE_SECURE` | `true` atrás de HTTPS |
| `SESSION_TTL_DAYS` | Validade da sessão (padrão `7`) |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Administrador criado pelo seed (opcional) |

## API

Todas as rotas ficam sob `/api` e erros seguem o formato `{ "error": { "code", "message", "fields" } }`, com mensagens em português.

| Método | Rota | Acesso |
| --- | --- | --- |
| GET | `/api/health` | público |
| POST | `/api/auth/register`, `/api/auth/login`, `/api/auth/logout` | público |
| GET | `/api/auth/me` | sessão |
| GET | `/api/products`, `/api/products/:id`, `/api/categories` | público |
| POST | `/api/orders` | cliente logado |
| GET | `/api/orders`, `/api/orders/:id` | dono do pedido |
| GET/POST/PATCH | `/api/admin/products`, `/api/admin/products/:id` | admin |
| GET/PATCH | `/api/admin/orders`, `/api/admin/orders/:id/status` | admin |

## Segurança

- Senhas somente como hash Argon2id; sessão opaca em cookie `httpOnly` e `SameSite=Lax`, guardada no banco apenas como hash SHA-256.
- Autorização imposta no servidor: sem login, rotas protegidas respondem 401; cliente em rota admin responde 403; pedido de outra pessoa responde 404.
- Total, preços, estoque e papel sempre decididos pelo servidor; valores enviados pelo cliente são ignorados.
- Validação de entrada com Zod, limite de tentativas em cadastro/login, Helmet, CORS restrito e proteção CSRF por cabeçalho próprio nas rotas que alteram estado.
- Nenhum segredo no repositório; `.env.example` traz apenas valores de exemplo.

## Testes e CI

```bash
npm test            # frontend
cd server && npm test
```

Os testes de integração do servidor rodam contra PostgreSQL real quando `RUN_DB_TESTS=true` e `DATABASE_URL` apontam para um banco de teste. No GitHub Actions, três jobs conferem frontend, servidor com PostgreSQL e a subida completa do Compose do zero, incluindo seed e catálogo pelo proxy.

## Limitações declaradas

- Produtos, avaliações, estoques e pagamento são demonstrativos; não há gateway, Pix real nem coleta de dados de cartão.
- Sem recuperação de senha por e-mail, login social ou verificação de e-mail nesta fase.
- Sem hospedagem pública do backend: a entrega é subir tudo com Docker. Um preview só do frontend, sem a API, mostra o catálogo em estado de erro.
- Carrinho e favoritos ficam no navegador; somente o pedido exige conta.
- Categorias novas e upload de imagem do admin ficam fora desta fase: o admin escolhe imagem entre os arquivos existentes.

## Estrutura

```text
src/            frontend React + TypeScript
server/src/     API Express (rotas, middleware, validação, serviços)
server/prisma/  schema, migrations e seed
public/products imagens dos produtos do seed
docs/images/    prints usados neste README
```
