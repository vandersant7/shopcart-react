import { Box, Container, Typography } from "@mui/material";
import { useLocation } from "react-router-dom";

interface InfoContent {
  title: string;
  paragraphs: string[];
}

const contentByPath: Record<string, InfoContent> = {
  "/sobre": {
    title: "Sobre a ShopCart",
    paragraphs: [
      "A ShopCart é uma loja demonstrativa desenvolvida para estudo de React, TypeScript e experiência de compra.",
      "Os produtos exibidos nesta fase vêm de uma API pública de demonstração e nenhum pedido ou pagamento real é realizado.",
    ],
  },
  "/ajuda": {
    title: "Ajuda",
    paragraphs: [
      "Você pode buscar produtos, favoritar itens, montar o carrinho e simular a finalização da compra.",
      "Trocas e devoluções: como esta é uma loja demonstrativa, não há vendas reais nem processo de troca nesta versão.",
    ],
  },
  "/privacidade": {
    title: "Privacidade",
    paragraphs: [
      "Nesta fase, carrinho, favoritos e dados básicos da sessão demonstrativa podem ficar salvos somente no seu navegador.",
      "Senhas não são salvas no navegador e nenhum dado de pagamento é coletado.",
    ],
  },
};

export default function InfoPage() {
  const { pathname } = useLocation();
  const content = contentByPath[pathname] ?? contentByPath["/sobre"];

  return (
    <Container maxWidth="md">
      <Box sx={{ py: { xs: 4, md: 8 } }}>
        <Typography variant="h3" component="h1" fontWeight="bold" gutterBottom>
          {content.title}
        </Typography>
        {content.paragraphs.map((paragraph) => (
          <Typography key={paragraph} variant="body1" sx={{ mb: 2 }}>
            {paragraph}
          </Typography>
        ))}
      </Box>
    </Container>
  );
}
