import { createContext, useContext } from "react";

export interface AuthUser {
  name: string;
  email: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData extends LoginCredentials {
  name: string;
}

export type RegisterResult =
  | { success: true }
  | { success: false; message: string };

export interface AuthContextValue {
  user: AuthUser | null;
  login: (credentials: LoginCredentials) => boolean;
  logout: () => void;
  register: (data: RegisterData) => RegisterResult;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
}
