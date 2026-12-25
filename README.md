# ShopCart — e-commerce demonstrativo em React e TypeScript

Aplicação de e-commerce desenvolvida originalmente como proposta prática do curso de React da Unifel e evoluída com TypeScript, busca e filtros, favoritos, persistência no navegador, checkout demonstrativo validado, testes automatizados e CI.

> Nesta fase, os produtos vêm da [FakeStore API](https://fakestoreapi.com/). Os preços em dólar são convertidos para reais pela cotação fixa e demonstrativa de **US$ 1 = R$ 5,00**, declarada na interface. Nenhum pedido ou pagamento real é realizado.

## Prévia

![Home da ShopCart em desktop](docs/images/home-desktop.png)

<p align="center">
  <img src="docs/images/home-mobile.png" alt="Home da ShopCart em mobile" width="390" />
</p>

![Catálogo da ShopCart em desktop](docs/images/catalogo-desktop.png)

## Funcionalidades

- Catálogo com busca sem acento por título, categoria e descrição.
- Filtro por categoria em português e ordenação por relevância, preço, nome e avaliação.
- Busca, categoria e ordenação refletidas na URL.
- Estados de carregamento, erro com nova tentativa e nenhum resultado.
- Página de produto com categoria, avaliação, quantidade e favoritos.
- Carrinho lateral com total em centavos, badge por total de unidades e limpeza do carrinho.
- Favoritos com página própria.
- Carrinho, favoritos e sessão demonstrativa persistentes no navegador, com validação dos dados salvos.
- Cadastro e login demonstrativos com validação; a senha nunca é salva no navegador.
- Checkout protegido, com endereço validado, CEP formatado, forma de pagamento demonstrativa e confirmação sem coleta de dados financeiros.
- Tema Material UI em azul, hero sem marca de terceiros, layout responsivo, foco visível, rótulos acessíveis e rotas carregadas sob demanda.
- Página 404 e páginas informativas de sobre, ajuda e privacidade.

## Tecnologias

- React 19
- TypeScript strict
- Vite
- React Router
- Material UI
- Context API
- Vitest e Testing Library
- ESLint e Prettier
- GitHub Actions

## Como rodar

```bash
git clone https://github.com/vandersant7/shopcart-react.git
cd shopcart-react
npm install
npm run dev
```

## Scripts

```bash
npm run dev        # ambiente de desenvolvimento
npm run lint       # análise estática
npm run typecheck  # verificação de tipos
npm test           # testes automatizados
npm run build      # typecheck + build de produção
npm run preview    # prévia do build
npm run format     # formatação com Prettier
```

## Estrutura principal

```text
src/
  components/   componentes reutilizáveis
  context/      autenticação, carrinho, favoritos e feedback
  domain/       regras de catálogo, dinheiro, carrinho, validações e persistência
  features/     home, produto, carrinho, favoritos, login, checkout e páginas informativas
  layout/       header, footer e layout principal
  routes/       rotas e rota protegida
  services/     integração validada com a FakeStore API
  theme/        tema Material UI
```

## Limitações desta fase

- Autenticação e checkout são demonstrativos, sem backend.
- Contas cadastradas existem apenas durante a sessão da página; somente nome e e-mail são guardados para manter a sessão demonstrativa.
- Produtos, preços e avaliações dependem da disponibilidade da FakeStore API.
- A conversão de moeda usa cotação fixa apenas para demonstração.

## Próxima fase planejada

- Backend em Node.js e Express.
- PostgreSQL com seed de produtos fake próprios.
- Autenticação e autorização reais.
- Aplicação dockerizada.

## Autor

Desenvolvido por **Evandro de Jesus dos Santos**.

Projeto educacional, sem fins comerciais.
