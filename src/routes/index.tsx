import { Box, CircularProgress } from "@mui/material";
import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import PrivateRoute from "./PrivateRoute";

const Home = lazy(() => import("../features/home/pages/Home"));
const ProductDetails = lazy(
  () => import("../features/home/pages/ProductDetails"),
);
const Login = lazy(() => import("../features/Login/Pages/Login"));
const Register = lazy(() => import("../features/Login/Pages/Register"));
const Favorites = lazy(() => import("../features/favorites/pages/Favorites"));
const InfoPage = lazy(() => import("../features/info/pages/InfoPage"));
const NotFound = lazy(() => import("../features/info/pages/NotFound"));
const Checkout = lazy(() => import("../features/checkout/Pages/Checkout"));
const MyOrders = lazy(() => import("../features/orders/pages/MyOrders"));
const Admin = lazy(() => import("../features/admin/pages/Admin"));

function RouteFallback() {
  return (
    <Box
      sx={{ display: "flex", justifyContent: "center", py: 10 }}
      aria-label="Carregando página"
    >
      <CircularProgress />
    </Box>
  );
}

export default function AppRoutes() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/product/:id" element={<ProductDetails />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/favoritos" element={<Favorites />} />
        <Route path="/sobre" element={<InfoPage />} />
        <Route path="/ajuda" element={<InfoPage />} />
        <Route path="/privacidade" element={<InfoPage />} />
        <Route
          path="/checkout"
          element={
            <PrivateRoute>
              <Checkout />
            </PrivateRoute>
          }
        />
        <Route
          path="/meus-pedidos"
          element={
            <PrivateRoute>
              <MyOrders />
            </PrivateRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <PrivateRoute>
              <Admin />
            </PrivateRoute>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}
