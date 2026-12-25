import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import RemoveIcon from "@mui/icons-material/Remove";
import { Box, CardMedia, IconButton, Typography } from "@mui/material";
import { useCart } from "../../../context/CartContext/useCart";
import type { CartItem as CartItemType } from "../../../domain/product";
import { formatBrlCents } from "../../../domain/money";

interface CartItemProps {
  item: CartItemType;
}

export default function CartItem({ item }: CartItemProps) {
  const { incrementItem, decrementItem, removeFromCart } = useCart();

  return (
    <Box sx={{ display: "flex", gap: 2, mb: 2, alignItems: "center" }}>
      <CardMedia
        component="img"
        image={item.image}
        alt={item.title}
        sx={{ width: 60, height: 60, objectFit: "contain" }}
      />
      <Box sx={{ flex: 1 }}>
        <Typography variant="body2" noWrap title={item.title}>
          {item.title}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {formatBrlCents(item.priceBrlCents)} x {item.quantity}
        </Typography>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <IconButton
            aria-label={`Diminuir quantidade de ${item.title}`}
            onClick={() => decrementItem(item.id)}
          >
            <RemoveIcon />
          </IconButton>
          <Typography>{item.quantity}</Typography>
          <IconButton
            aria-label={`Aumentar quantidade de ${item.title}`}
            onClick={() => incrementItem(item.id)}
          >
            <AddIcon />
          </IconButton>
          <IconButton
            color="error"
            aria-label={`Remover ${item.title} do carrinho`}
            onClick={() => removeFromCart(item.id)}
          >
            <DeleteIcon />
          </IconButton>
        </Box>
      </Box>
    </Box>
  );
}
