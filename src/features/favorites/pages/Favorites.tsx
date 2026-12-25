import { Box, Button, Container, Typography } from "@mui/material";
import { Link } from "react-router-dom";
import { useFavorites } from "../../../context/FavoritesContext/useFavorites";
import ProductList from "../../home/components/ProductList";

export default function Favorites() {
  const { favorites } = useFavorites();

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }}>
      <Typography variant="h4" component="h1" fontWeight="bold" gutterBottom>
        Meus favoritos
      </Typography>
      {favorites.length === 0 ? (
        <Box sx={{ textAlign: "center", py: 8 }}>
          <Typography variant="h6" gutterBottom>
            Você ainda não favoritou produtos
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 3 }}>
            Use o coração nos produtos para guardá-los aqui.
          </Typography>
          <Button component={Link} to="/" variant="contained">
            Explorar produtos
          </Button>
        </Box>
      ) : (
        <ProductList products={favorites} />
      )}
    </Container>
  );
}
