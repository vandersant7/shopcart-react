import { AuthProvider } from "./context/AuthContext/AuthContext";
import { CartProvider } from "./context/CartContext/CartContext";
import { FavoritesProvider } from "./context/FavoritesContext/FavoritesContext";
import MainLayout from "./layout/MainLayout";
import AppRoutes from "./routes";

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <FavoritesProvider>
          <MainLayout>
            <AppRoutes />
          </MainLayout>
        </FavoritesProvider>
      </CartProvider>
    </AuthProvider>
  );
}
