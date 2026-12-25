import { Box, Button, Container, Typography } from "@mui/material";
import heroImage from "../../../assets/hero.webp";

export default function Hero() {
  const scrollToProducts = (): void => {
    document.getElementById("produtos")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <Box
      sx={{
        width: "100%",
        minHeight: { xs: "50vh", md: "60vh" },
        display: "flex",
        alignItems: "center",
        color: "#fff",
        mb: 4,
        background: `linear-gradient(90deg, rgba(3,20,48,0.72) 0%, rgba(3,20,48,0.35) 55%, rgba(3,20,48,0.08) 100%), url(${heroImage})`,
        backgroundSize: "cover",
        backgroundPosition: { xs: "68% center", md: "center" },
        backgroundRepeat: "no-repeat",
      }}
    >
      <Container maxWidth="lg">
        <Box
          sx={{
            maxWidth: 500,
            display: "flex",
            flexDirection: "column",
            gap: 2,
          }}
        >
          <Typography variant="h3" component="h1" fontWeight="bold">
            Bem-vindo à ShopCart
          </Typography>
          <Typography variant="h6" sx={{ opacity: 0.9 }}>
            Encontre os melhores produtos com os melhores preços.
          </Typography>
          <Button
            variant="contained"
            color="secondary"
            size="large"
            sx={{ width: "fit-content", mt: 2 }}
            onClick={scrollToProducts}
          >
            Explorar Produtos
          </Button>
        </Box>
      </Container>
    </Box>
  );
}
