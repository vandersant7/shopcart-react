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
import type { CartItem } from "../../../domain/product";
import CheckoutForm from "../components/CheckoutForm";
import OrderSummary from "../components/OrderSummary";

interface ConfirmedOrder {
  items: CartItem[];
  totalCents: number;
  paymentMethod: PaymentMethod;
}

const paymentLabels: Record<PaymentMethod, string> = {
  pix: "Pix (demonstração)",
  "cartao-entrega": "Cartão na entrega (demonstração)",
  boleto: "Boleto (demonstração)",
};

export default function Checkout() {
  const { user } = useAuth();
  const { cart, getTotal, clearCart } = useCart();
  const [form, setForm] = useState<CheckoutFormData>(emptyCheckoutForm);
  const [errors, setErrors] = useState<CheckoutFieldErrors>({});
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("pix");
  const [confirmedOrder, setConfirmedOrder] = useState<ConfirmedOrder | null>(
    null,
  );

  if (!user) {
    return <Navigate to="/login" state={{ from: "/checkout" }} replace />;
  }

  if (confirmedOrder) {
    return (
      <Container maxWidth="md" sx={{ py: { xs: 4, md: 8 } }}>
        <Alert severity="success" sx={{ mb: 3 }}>
          Pedido demonstrativo concluído. Nenhum pagamento foi realizado e
          nenhum pedido real foi enviado.
        </Alert>
        <Typography variant="h4" component="h1" fontWeight="bold" gutterBottom>
          Obrigado, {form.nome.split(" ")[0]}!
        </Typography>
        <Typography sx={{ mb: 3 }}>
          Forma de pagamento escolhida:{" "}
          {paymentLabels[confirmedOrder.paymentMethod]}.
        </Typography>
        <OrderSummary
          items={confirmedOrder.items}
          totalCents={confirmedOrder.totalCents}
        />
        <Button
          component={Link}
          to="/"
          variant="contained"
          size="large"
          sx={{ mt: 3 }}
        >
          Continuar comprando
        </Button>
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

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const nextErrors = validateCheckout(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setConfirmedOrder({
      items: cart.map((item) => ({ ...item })),
      totalCents: getTotal(),
      paymentMethod,
    });
    clearCart();
  };

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 6 } }}>
      <Typography variant="h4" component="h1" fontWeight="bold" mb={1}>
        Checkout
      </Typography>
      <Alert severity="info" sx={{ mb: 3 }}>
        Finalização demonstrativa: não coletamos dados de cartão e nenhum
        pagamento é processado nesta fase.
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
            <Button
              type="submit"
              variant="contained"
              size="large"
              fullWidth
              sx={{ mt: 2 }}
            >
              Confirmar pedido demonstrativo
            </Button>
          </Grid>
        </Grid>
      </Box>
    </Container>
  );
}
