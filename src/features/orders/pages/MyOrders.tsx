import {
  Alert,
  Box,
  Button,
  Chip,
  Container,
  Divider,
  Skeleton,
  Stack,
  Typography,
} from "@mui/material";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { formatBrlCents } from "../../../domain/money";
import {
  orderStatusLabels,
  paymentMethodLabels,
  type Order,
} from "../../../domain/order";
import { fetchMyOrders } from "../../../services/orders";

type LoadState = "loading" | "ready" | "error";

const statusColors = {
  pending: "warning",
  confirmed: "success",
  cancelled: "error",
} as const;

export default function MyOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    fetchMyOrders(controller.signal)
      .then((data) => {
        setOrders(data);
        setLoadState("ready");
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError")
          return;
        setLoadState("error");
      });
    return () => controller.abort();
  }, [reloadCount]);

  return (
    <Container maxWidth="md" sx={{ py: { xs: 4, md: 6 } }}>
      <Typography variant="h4" component="h1" fontWeight="bold" gutterBottom>
        Meus pedidos
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Pedidos demonstrativos registrados na sua conta. Nenhum pagamento real é
        processado.
      </Typography>

      {loadState === "loading" && (
        <Stack spacing={2} aria-label="Carregando pedidos">
          <Skeleton variant="rounded" height={160} />
          <Skeleton variant="rounded" height={160} />
        </Stack>
      )}

      {loadState === "error" && (
        <Alert
          severity="error"
          action={
            <Button
              color="inherit"
              onClick={() => {
                setLoadState("loading");
                setReloadCount((count) => count + 1);
              }}
            >
              Tentar novamente
            </Button>
          }
        >
          Não foi possível carregar seus pedidos agora.
        </Alert>
      )}

      {loadState === "ready" && orders.length === 0 && (
        <Box sx={{ textAlign: "center", py: 8 }}>
          <Typography variant="h6" gutterBottom>
            Você ainda não fez nenhum pedido
          </Typography>
          <Button component={Link} to="/" variant="contained" sx={{ mt: 2 }}>
            Explorar produtos
          </Button>
        </Box>
      )}

      {loadState === "ready" && (
        <Stack spacing={2}>
          {orders.map((order) => (
            <Box
              key={order.id}
              sx={{
                p: 2,
                boxShadow: 2,
                borderRadius: 2,
                bgcolor: "background.paper",
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 2,
                  flexWrap: "wrap",
                }}
              >
                <Typography variant="h6">Pedido #{order.number}</Typography>
                <Chip
                  label={orderStatusLabels[order.status]}
                  color={statusColors[order.status]}
                  size="small"
                />
              </Box>
              <Typography variant="body2" color="text.secondary">
                {new Intl.DateTimeFormat("pt-BR", {
                  dateStyle: "short",
                  timeStyle: "short",
                }).format(new Date(order.createdAt))}{" "}
                · {paymentMethodLabels[order.paymentMethod]}
              </Typography>
              <Divider sx={{ my: 2 }} />
              {order.items.map((item) => (
                <Box
                  key={item.id}
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: 2,
                  }}
                >
                  <Typography variant="body2">
                    {item.productName} x{item.quantity}
                  </Typography>
                  <Typography variant="body2">
                    {formatBrlCents(item.unitPriceCents * item.quantity)}
                  </Typography>
                </Box>
              ))}
              <Divider sx={{ my: 2 }} />
              <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                <Typography fontWeight="bold">Total</Typography>
                <Typography fontWeight="bold">
                  {formatBrlCents(order.totalCents)}
                </Typography>
              </Box>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                Entrega: {order.street}, {order.streetNumber}
                {order.complement ? `, ${order.complement}` : ""} — {order.city}
                /{order.state}
              </Typography>
            </Box>
          ))}
        </Stack>
      )}
    </Container>
  );
}
