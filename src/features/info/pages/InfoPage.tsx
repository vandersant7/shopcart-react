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
      "A ShopCart é uma loja demonstrativa desenvolvida para estudo de React, TypeScript, Node.js e experiência de compra.",
      "Os produtos e avaliações do catálogo são demonstrativos, servidos pela API própria da loja, e nenhum pagamento real é realizado.",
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
      "Carrinho e favoritos ficam salvos somente no seu navegador; a sessão da conta usa um cookie seguro que o JavaScript não lê.",
      "Senhas ficam guardadas no servidor somente como hash forte e nenhum dado de pagamento é coletado.",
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
