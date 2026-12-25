import { AuthProvider } from "./context/AuthContext/AuthContext";
import { CartProvider } from "./context/CartContext/CartContext";
import { FavoritesProvider } from "./context/FavoritesContext/FavoritesContext";
import { FeedbackProvider } from "./context/FeedbackContext/FeedbackContext";
import { CssBaseline, ThemeProvider } from "@mui/material";
import MainLayout from "./layout/MainLayout";
import { theme } from "./theme/theme";
import AppRoutes from "./routes";

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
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
    </ThemeProvider>
  );
}
