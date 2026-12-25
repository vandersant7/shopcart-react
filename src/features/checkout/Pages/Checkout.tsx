import { Box, Button, Grid, Typography } from "@mui/material";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext/useAuth";
import CheckoutForm from "../components/CheckoutForm";
import OrderSummary from "../components/OrderSummary";

export default function Checkout() {
  const { user } = useAuth();
  const navigate = useNavigate();

  if (!user) {
    return <Navigate to="/login" state={{ from: "/checkout" }} replace />;
  }

  const handleFinish = (): void => {
    alert("Pedido finalizado com sucesso! 🎉");
    navigate("/");
  };

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, mt: { xs: 2, md: 10 } }}>
      <Typography variant="h4" component="h1" mb={3}>
        Checkout
      </Typography>
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 8 }}>
          <CheckoutForm />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <OrderSummary />
          <Button
            variant="contained"
            size="large"
            fullWidth
            sx={{ mt: 2 }}
            onClick={handleFinish}
          >
            Finalizar Pedido
          </Button>
        </Grid>
      </Grid>
    </Box>
  );
}
