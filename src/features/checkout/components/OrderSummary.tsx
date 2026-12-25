import { Box, Divider, Typography } from "@mui/material";
import { useCart } from "../../../context/CartContext/useCart";
import { formatBrlCents } from "../../../domain/money";
import type { CartItem } from "../../../domain/product";

interface OrderSummaryProps {
  items?: CartItem[];
  totalCents?: number;
}

export default function OrderSummary({ items, totalCents }: OrderSummaryProps) {
  const { cart, getTotal } = useCart();
  const summaryItems = items ?? cart;
  const summaryTotal = totalCents ?? getTotal();

  return (
    <Box sx={{ p: 2, boxShadow: 2, borderRadius: 2 }}>
      <Typography variant="h6" mb={2}>
        Resumo do pedido
      </Typography>
      {summaryItems.map((item) => (
        <Box
          key={item.id}
          sx={{
            display: "flex",
            justifyContent: "space-between",
            gap: 2,
            mb: 1,
          }}
        >
          <Typography>
            {item.title} x{item.quantity}
          </Typography>
          <Typography>
            {formatBrlCents(item.priceBrlCents * item.quantity)}
          </Typography>
        </Box>
      ))}
      <Divider sx={{ my: 2 }} />
      <Box display="flex" justifyContent="space-between">
        <Typography fontWeight="bold">Total:</Typography>
        <Typography fontWeight="bold">
          {formatBrlCents(summaryTotal)}
        </Typography>
      </Box>
      <Typography variant="caption" color="text.secondary">
        Valores demonstrativos convertidos pela cotação fixa de US$ 1 = R$ 5,00.
      </Typography>
    </Box>
  );
}
