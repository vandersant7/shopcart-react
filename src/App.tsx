import { AuthProvider } from "./context/AuthContext/AuthContext";
import { CartProvider } from "./context/CartContext/CartContext";
import { FavoritesProvider } from "./context/FavoritesContext/FavoritesContext";
import { FeedbackProvider } from "./context/FeedbackContext/FeedbackContext";
import MainLayout from "./layout/MainLayout";
import AppRoutes from "./routes";

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <FavoritesProvider>
          <FeedbackProvider>
            <MainLayout>
              <AppRoutes />
            </MainLayout>
          </FeedbackProvider>
        </FavoritesProvider>
      </CartProvider>
    </AuthProvider>
  );
}
