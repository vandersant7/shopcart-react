import { useState, type ReactNode } from "react";
import {
  AuthContext,
  type AuthUser,
  type LoginCredentials,
  type RegisterData,
  type RegisterResult,
} from "./useAuth";

interface StoredUser extends AuthUser {
  password: string;
}

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [users, setUsers] = useState<StoredUser[]>([
    {
      name: "Evandro",
      email: "evandro@teste.com",
      password: "123456",
    },
  ]);

  const login = ({ email, password }: LoginCredentials): boolean => {
    const foundUser = users.find(
      (candidate) =>
        candidate.email === email && candidate.password === password,
    );

    if (!foundUser) {
      return false;
    }

    setUser({ name: foundUser.name, email: foundUser.email });
    return true;
  };

  const register = ({
    name,
    email,
    password,
  }: RegisterData): RegisterResult => {
    const userExists = users.some((candidate) => candidate.email === email);

    if (userExists) {
      return { success: false, message: "Usuário já existe" };
    }

    const newUser: StoredUser = { name, email, password };
    setUsers((previous) => [...previous, newUser]);
    setUser({ name, email });

    return { success: true };
  };

  const logout = (): void => {
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, register }}>
      {children}
    </AuthContext.Provider>
  );
}
