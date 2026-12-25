import CloseIcon from "@mui/icons-material/Close";
import {
  Box,
  Button,
  Divider,
  Drawer,
  IconButton,
  Typography,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useCart } from "../../../context/CartContext/useCart";
import { formatCurrency } from "../../../utils/formatCurrency";
import CartItem from "./CartItem";

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
}

export default function CartDrawer({ open, onClose }: CartDrawerProps) {
  const { cart, getTotal } = useCart();
  const navigate = useNavigate();

  return (
    <Drawer anchor="right" open={open} onClose={onClose}>
      <Box
        sx={{
          width: { xs: "85vw", sm: 400 },
          maxWidth: "100vw",
          height: "100%",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            p: 2,
          }}
        >
          <Typography variant="h6">Carrinho</Typography>
          <IconButton aria-label="Fechar carrinho" onClick={onClose}>
            <CloseIcon />
          </IconButton>
        </Box>

        <Divider />

        <Box sx={{ flex: 1, overflowY: "auto", p: 2 }}>
          {cart.length === 0 ? (
            <Typography>Seu carrinho está vazio</Typography>
          ) : (
            cart.map((item) => <CartItem key={item.id} item={item} />)
          )}
        </Box>

        <Divider />

        <Box
          sx={{
            p: 2,
            mt: "auto",
            display: "flex",
            flexDirection: "column",
            gap: 2,
          }}
        >
          <Box display="flex" justifyContent="space-between">
            <Typography fontWeight="bold">Total:</Typography>
            <Typography fontWeight="bold">
              {formatCurrency(getTotal())}
            </Typography>
          </Box>
          <Button
            variant="contained"
            color="primary"
            fullWidth
            disabled={cart.length === 0}
            onClick={() => {
              onClose();
              navigate("/checkout");
            }}
          >
            Finalizar Compra
          </Button>
        </Box>
      </Box>
    </Drawer>
  );
}
