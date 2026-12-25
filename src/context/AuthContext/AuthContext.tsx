import { useEffect, useState, type ReactNode } from "react";
import { normalizeEmail } from "../../domain/auth";
import { SESSION_STORAGE_KEY } from "../../domain/storage";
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

function readStoredSession(): AuthUser | null {
  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed === "object" &&
      parsed !== null &&
      "name" in parsed &&
      "email" in parsed &&
      typeof parsed.name === "string" &&
      typeof parsed.email === "string"
    ) {
      return { name: parsed.name, email: parsed.email };
    }
  } catch {
    return null;
  }
  return null;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(readStoredSession);
  const [users, setUsers] = useState<StoredUser[]>([]);

  useEffect(() => {
    try {
      if (user) {
        window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(user));
      } else {
        window.localStorage.removeItem(SESSION_STORAGE_KEY);
      }
    } catch {
      // A sessão demonstrativa continua em memória se o armazenamento estiver bloqueado.
    }
  }, [user]);

  const login = ({ email, password }: LoginCredentials): boolean => {
    const normalizedEmail = normalizeEmail(email);
    const foundUser = users.find(
      (candidate) =>
        candidate.email === normalizedEmail && candidate.password === password,
    );

    if (!foundUser) return false;

    setUser({ name: foundUser.name, email: foundUser.email });
    return true;
  };

  const register = ({
    name,
    email,
    password,
  }: RegisterData): RegisterResult => {
    const normalizedEmail = normalizeEmail(email);
    const trimmedName = name.trim();
    const userExists = users.some(
      (candidate) => candidate.email === normalizedEmail,
    );

    if (userExists) {
      return {
        success: false,
        message: "Este e-mail já foi cadastrado nesta sessão.",
      };
    }

    setUsers((previous) => [
      ...previous,
      { name: trimmedName, email: normalizedEmail, password },
    ]);
    setUser({ name: trimmedName, email: normalizedEmail });
    return { success: true };
  };

  const logout = (): void => setUser(null);

  return (
    <AuthContext.Provider value={{ user, login, logout, register }}>
      {children}
    </AuthContext.Provider>
  );
}
