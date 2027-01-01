import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { SESSION_STORAGE_KEY } from "../../domain/storage";
import { apiRequest, ApiRequestError } from "../../services/api";
import {
  AuthContext,
  type AuthResult,
  type AuthUser,
  type LoginCredentials,
  type RegisterData,
} from "./useAuth";

interface AuthProviderProps {
  children: ReactNode;
}

interface AuthResponse {
  user: AuthUser;
}

function toAuthResult(error: unknown): AuthResult {
  if (error instanceof ApiRequestError) {
    return {
      success: false,
      message: error.message,
      ...(error.fields ? { fields: error.fields } : {}),
    };
  }
  return {
    success: false,
    message: "Não foi possível concluir agora. Tente novamente.",
  };
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      window.localStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
      // A sessão real vive no cookie httpOnly; o navegador pode bloquear o armazenamento.
    }

    let cancelled = false;
    apiRequest<AuthResponse>("/api/auth/me")
      .then((response) => {
        if (!cancelled) setUser(response.user);
      })
      .catch(() => {
        if (!cancelled) setUser(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(
    async (credentials: LoginCredentials): Promise<AuthResult> => {
      try {
        const response = await apiRequest<AuthResponse>("/api/auth/login", {
          method: "POST",
          body: JSON.stringify(credentials),
        });
        setUser(response.user);
        return { success: true };
      } catch (error) {
        return toAuthResult(error);
      }
    },
    [],
  );

  const register = useCallback(
    async (data: RegisterData): Promise<AuthResult> => {
      try {
        const response = await apiRequest<AuthResponse>("/api/auth/register", {
          method: "POST",
          body: JSON.stringify(data),
        });
        setUser(response.user);
        return { success: true };
      } catch (error) {
        return toAuthResult(error);
      }
    },
    [],
  );

  const logout = useCallback(async (): Promise<void> => {
    try {
      await apiRequest<void>("/api/auth/logout", { method: "POST" });
    } finally {
      setUser(null);
    }
  }, []);

  const value = useMemo(
    () => ({ user, loading, login, logout, register }),
    [user, loading, login, logout, register],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
