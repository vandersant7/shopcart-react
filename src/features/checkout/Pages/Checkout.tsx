import {
  Alert,
  Box,
  Button,
  Container,
  FormControl,
  FormControlLabel,
  FormLabel,
  Grid,
  Radio,
  RadioGroup,
  Typography,
} from "@mui/material";
import { useState, type FormEvent } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext/useAuth";
import { useCart } from "../../../context/CartContext/useCart";
import {
  emptyCheckoutForm,
  validateCheckout,
  type CheckoutFieldErrors,
  type CheckoutFieldName,
  type CheckoutFormData,
  type PaymentMethod,
} from "../../../domain/checkout";
import { paymentMethodLabels, type Order } from "../../../domain/order";
import { ApiRequestError } from "../../../services/api";
import { createOrder } from "../../../services/orders";
import CheckoutForm from "../components/CheckoutForm";
import OrderSummary from "../components/OrderSummary";

const paymentLabels = paymentMethodLabels;

export default function Checkout() {
  const { user } = useAuth();
  const { cart, clearCart } = useCart();
  const [form, setForm] = useState<CheckoutFormData>(emptyCheckoutForm);
  const [errors, setErrors] = useState<CheckoutFieldErrors>({});
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("pix");
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  if (!user) {
    return <Navigate to="/login" state={{ from: "/checkout" }} replace />;
  }

  if (confirmedOrder) {
    return (
      <Container maxWidth="md" sx={{ py: { xs: 4, md: 8 } }}>
        <Alert severity="success" sx={{ mb: 3 }}>
          Pedido demonstrativo #{confirmedOrder.number} registrado na sua conta.
          Nenhum pagamento foi realizado.
        </Alert>
        <Typography variant="h4" component="h1" fontWeight="bold" gutterBottom>
          Obrigado, {confirmedOrder.recipientName.split(" ")[0]}!
        </Typography>
        <Typography sx={{ mb: 3 }}>
          Forma de pagamento escolhida:{" "}
          {paymentLabels[confirmedOrder.paymentMethod]}. Você pode acompanhar em
          Meus pedidos.
        </Typography>
        <OrderSummary
          items={confirmedOrder.items.map((item) => ({
            id: item.productId,
            slug: "",
            name: item.productName,
            description: "",
            priceCents: item.unitPriceCents,
            stock: 0,
            active: true,
            imagePath: "",
            rating: { rate: 0, count: 0 },
            category: { id: "", name: "", slug: "" },
            quantity: item.quantity,
          }))}
          totalCents={confirmedOrder.totalCents}
        />
        <Box sx={{ display: "flex", gap: 2, mt: 3, flexWrap: "wrap" }}>
          <Button
            component={Link}
            to="/meus-pedidos"
            variant="contained"
            size="large"
          >
            Ver meus pedidos
          </Button>
          <Button component={Link} to="/" variant="outlined" size="large">
            Continuar comprando
          </Button>
        </Box>
      </Container>
    );
  }

  if (cart.length === 0) {
    return (
      <Container maxWidth="sm" sx={{ py: 8, textAlign: "center" }}>
        <Typography variant="h5" gutterBottom>
          Seu carrinho está vazio
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 3 }}>
          Adicione produtos antes de finalizar a compra.
        </Typography>
        <Button component={Link} to="/" variant="contained" size="large">
          Explorar produtos
        </Button>
      </Container>
    );
  }

  const handleFieldChange = (field: CheckoutFieldName, value: string): void => {
    setForm((previous) => ({ ...previous, [field]: value }));
    setErrors((previous) => ({ ...previous, [field]: undefined }));
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>,
  ): Promise<void> => {
    event.preventDefault();
    const nextErrors = validateCheckout(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    setSubmitError("");
    try {
      const order = await createOrder(cart, form, paymentMethod);
      setConfirmedOrder(order);
      clearCart();
    } catch (error) {
      setSubmitError(
        error instanceof ApiRequestError
          ? error.message
          : "Não foi possível registrar o pedido agora. Tente novamente.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 6 } }}>
      <Typography variant="h4" component="h1" fontWeight="bold" mb={1}>
        Checkout
      </Typography>
      <Alert severity="info" sx={{ mb: 3 }}>
        O pedido é registrado na sua conta com pagamento demonstrativo: não
        coletamos dados de cartão e nenhum pagamento é processado.
      </Alert>
      <Box component="form" onSubmit={handleSubmit} noValidate>
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 8 }}>
            <CheckoutForm
              value={form}
              errors={errors}
              onChange={handleFieldChange}
            />
            <Box sx={{ p: 2, boxShadow: 2, borderRadius: 2, mt: 3 }}>
              <FormControl>
                <FormLabel id="pagamento-label">
                  Forma de pagamento demonstrativa
                </FormLabel>
                <RadioGroup
                  aria-labelledby="pagamento-label"
                  value={paymentMethod}
                  onChange={(event) =>
                    setPaymentMethod(event.target.value as PaymentMethod)
                  }
                >
                  <FormControlLabel
                    value="pix"
                    control={<Radio />}
                    label={paymentLabels.pix}
                  />
                  <FormControlLabel
                    value="cartao-entrega"
                    control={<Radio />}
                    label={paymentLabels["cartao-entrega"]}
                  />
                  <FormControlLabel
                    value="boleto"
                    control={<Radio />}
                    label={paymentLabels.boleto}
                  />
                </RadioGroup>
              </FormControl>
            </Box>
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <OrderSummary />
            {submitError && (
              <Alert severity="error" sx={{ mt: 2 }}>
                {submitError}
              </Alert>
            )}
            <Button
              type="submit"
              variant="contained"
              size="large"
              fullWidth
              disabled={submitting}
              sx={{ mt: 2 }}
            >
              {submitting
                ? "Registrando pedido..."
                : "Confirmar pedido demonstrativo"}
            </Button>
          </Grid>
        </Grid>
      </Box>
    </Container>
  );
}
