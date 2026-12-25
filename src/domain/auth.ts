import type {
  LoginCredentials,
  RegisterData,
} from "../context/AuthContext/useAuth";

export type AuthFieldErrors = Partial<
  Record<"name" | "email" | "password", string>
>;

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function validateLogin(data: LoginCredentials): AuthFieldErrors {
  const errors: AuthFieldErrors = {};
  if (!emailPattern.test(normalizeEmail(data.email))) {
    errors.email = "Informe um e-mail válido.";
  }
  if (!data.password) {
    errors.password = "Informe sua senha.";
  }
  return errors;
}

export function validateRegister(data: RegisterData): AuthFieldErrors {
  const errors = validateLogin(data);
  if (data.name.trim().length < 2) {
    errors.name = "Informe seu nome.";
  }
  if (data.password.length < 6) {
    errors.password = "A senha deve ter pelo menos 6 caracteres.";
  }
  return errors;
}
