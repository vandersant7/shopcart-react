import { Route, Routes } from "react-router-dom";
import Login from "../features/Login/Pages/Login";
import Register from "../features/Login/Pages/Register";
import Checkout from "../features/checkout/Pages/Checkout";
import Home from "../features/home/pages/Home";
import ProductDetails from "../features/home/pages/ProductDetails";
import Favorites from "../features/favorites/pages/Favorites";
import InfoPage from "../features/info/pages/InfoPage";
import NotFound from "../features/info/pages/NotFound";
import PrivateRoute from "./PrivateRoute";

export default function AppRoutes() {
  return (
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
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
