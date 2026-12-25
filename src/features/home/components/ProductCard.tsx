import { AddShoppingCart, Favorite, FavoriteBorder } from "@mui/icons-material";
import {
  Box,
  Button,
  Card,
  CardContent,
  CardMedia,
  IconButton,
  Typography,
} from "@mui/material";
import { Link } from "react-router-dom";
import { useCart } from "../../../context/CartContext/useCart";
import { useFavorites } from "../../../context/FavoritesContext/useFavorites";
import type { Product } from "../../../domain/product";
import { formatCurrency } from "../../../utils/formatCurrency";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addToCart } = useCart();
  const { isFavorite, toggleFavorite } = useFavorites();
  const favorite = isFavorite(product.id);

  return (
    <Card
      sx={{
        width: 250,
        m: 1,
        boxShadow: 3,
        display: "flex",
        flexDirection: "column",
        position: "relative",
        "&:hover": { boxShadow: 6 },
      }}
    >
      <IconButton
        aria-label={
          favorite
            ? `Remover ${product.title} dos favoritos`
            : `Favoritar ${product.title}`
        }
        aria-pressed={favorite}
        onClick={() => toggleFavorite(product)}
        sx={{
          position: "absolute",
          top: 8,
          right: 8,
          zIndex: 1,
          bgcolor: "white",
          "&:hover": { bgcolor: "white" },
        }}
      >
        {favorite ? <Favorite color="error" /> : <FavoriteBorder />}
      </IconButton>

      <Link
        to={`/product/${product.id}`}
        style={{ textDecoration: "none", color: "inherit" }}
      >
        <CardMedia
          component="img"
          height="140"
          image={product.image}
          alt={product.title}
          sx={{ objectFit: "contain", p: 1, backgroundColor: "#f5f5f5" }}
        />
        <CardContent sx={{ flexGrow: 1 }}>
          <Typography
            variant="subtitle1"
            fontWeight="bold"
            noWrap
            title={product.title}
          >
            {product.title}
          </Typography>
          <Box
            sx={{
              display: "inline-flex",
              px: 1.5,
              py: 0.5,
              borderRadius: 2,
              bgcolor: "primary.light",
              color: "white",
              fontWeight: 700,
            }}
          >
            {formatCurrency(product.price)}
          </Box>
        </CardContent>
      </Link>

      <Box
        sx={{ display: "flex", justifyContent: "flex-end", p: 1, mt: "auto" }}
      >
        <Button
          variant="contained"
          startIcon={<AddShoppingCart />}
          fullWidth
          onClick={() => addToCart(product)}
        >
          Adicionar ao carrinho
        </Button>
      </Box>
    </Card>
  );
}
