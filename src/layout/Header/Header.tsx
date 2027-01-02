import { AccountCircle, Favorite, ShoppingCart } from "@mui/icons-material";
import {
  AppBar,
  Badge,
  Box,
  Button,
  IconButton,
  Toolbar,
  Typography,
} from "@mui/material";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext/useAuth";
import { useCart } from "../../context/CartContext/useCart";
import { useFavorites } from "../../context/FavoritesContext/useFavorites";
import CartDrawer from "../../features/cart/components/CartDrawer";

export default function Header() {
  const { itemCount } = useCart();
  const { favorites } = useFavorites();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [openCart, setOpenCart] = useState(false);

  return (
    <>
      <AppBar position="fixed">
        <Toolbar>
          <Typography
            component={Link}
            to="/"
            variant="h6"
            sx={{ textDecoration: "none", color: "inherit", flexGrow: 1 }}
          >
            ShopCart
          </Typography>

          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <IconButton
              color="inherit"
              component={Link}
              to="/favoritos"
              aria-label="Abrir favoritos"
            >
              <Badge badgeContent={favorites.length} color="error">
                <Favorite />
              </Badge>
            </IconButton>
            <IconButton
              color="inherit"
              aria-label="Abrir carrinho"
              onClick={() => setOpenCart(true)}
            >
              <Badge badgeContent={itemCount} color="error">
                <ShoppingCart />
              </Badge>
            </IconButton>

            {user ? (
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <AccountCircle aria-hidden="true" />
                <Box
                  sx={{
                    display: { xs: "none", sm: "flex" },
                    flexDirection: "column",
                  }}
                >
                  <Typography fontSize=".75rem">Olá, {user.name}</Typography>
                </Box>
                {user.role === "admin" && (
                  <Button
                    color="inherit"
                    size="small"
                    component={Link}
                    to="/admin"
                    sx={{ display: { xs: "none", sm: "inline-flex" } }}
                  >
                    Admin
                  </Button>
                )}
                <Button
                  color="inherit"
                  size="small"
                  component={Link}
                  to="/meus-pedidos"
                  sx={{ display: { xs: "none", sm: "inline-flex" } }}
                >
                  Meus pedidos
                </Button>
                <Button
                  color="inherit"
                  size="small"
                  onClick={() => void logout()}
                >
                  Sair
                </Button>
              </Box>
            ) : (
              <Button
                color="inherit"
                startIcon={<AccountCircle />}
                onClick={() => navigate("/login")}
                sx={{ textTransform: "none" }}
              >
                <Box
                  sx={{
                    display: { xs: "none", sm: "flex" },
                    flexDirection: "column",
                    alignItems: "flex-start",
                  }}
                >
                  <Typography fontSize=".65rem" lineHeight={1.2}>
                    Bem-vindo(a)!
                  </Typography>
                  <Typography fontSize=".65rem" lineHeight={1.2}>
                    Entre ou cadastre-se
                  </Typography>
                </Box>
                <Box
                  component="span"
                  sx={{ display: { xs: "inline", sm: "none" } }}
                >
                  Entrar
                </Box>
              </Button>
            )}
          </Box>
        </Toolbar>
      </AppBar>

      <CartDrawer open={openCart} onClose={() => setOpenCart(false)} />
    </>
  );
}
