import { Box, Toolbar } from "@mui/material";
import type { ReactNode } from "react";
import Footer from "./Footer/Footer";
import Header from "./Header/Header";

interface MainLayoutProps {
  children: ReactNode;
}

export default function MainLayout({ children }: MainLayoutProps) {
  return (
    <Box display="flex" flexDirection="column" minHeight="100vh">
      <Header />
      <Toolbar />
      <Box component="main" flex={1} display="flex" flexDirection="column">
        {children}
      </Box>
      <Footer />
    </Box>
  );
}
