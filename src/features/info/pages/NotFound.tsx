import { Box, Button, Container, Typography } from "@mui/material";
import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <Container maxWidth="sm">
      <Box sx={{ py: { xs: 6, md: 10 }, textAlign: "center" }}>
        <Typography variant="h2" component="h1" fontWeight="bold" gutterBottom>
          404
        </Typography>
        <Typography variant="h5" gutterBottom>
          Página não encontrada
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 3 }}>
          O endereço acessado não existe ou foi movido.
        </Typography>
        <Button component={Link} to="/" variant="contained" size="large">
          Voltar ao catálogo
        </Button>
      </Box>
    </Container>
  );
}
