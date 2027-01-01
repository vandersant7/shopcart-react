import { Alert, Box, Typography } from "@mui/material";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import PrimaryButton from "../../../components/Button/PrimaryButton";
import Input from "../../../components/Input/Input";
import {
  useAuth,
  type LoginCredentials,
} from "../../../context/AuthContext/useAuth";
import { validateLogin, type AuthFieldErrors } from "../../../domain/auth";

interface LoginLocationState {
  from?: string;
}

export default function LoginForm() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as LoginLocationState | null)?.from ?? "/";
  const [form, setForm] = useState<LoginCredentials>({
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState<AuthFieldErrors>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event: ChangeEvent<HTMLInputElement>): void => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => ({ ...previous, [name]: undefined }));
    setFormError("");
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>,
  ): Promise<void> => {
    event.preventDefault();
    const nextErrors = validateLogin(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    const result = await login(form);
    setSubmitting(false);
    if (result.success) {
      navigate(from, { replace: true });
    } else {
      if (result.fields) setErrors(result.fields);
      setFormError(result.message);
    }
  };

  return (
    <Box
      component="form"
      onSubmit={handleSubmit}
      noValidate
      display="flex"
      flexDirection="column"
      gap={2}
      padding={2}
    >
      {formError && <Alert severity="error">{formError}</Alert>}
      <Input
        label="E-mail"
        name="email"
        value={form.email}
        type="email"
        autoComplete="email"
        onChange={handleChange}
        error={Boolean(errors.email)}
        helperText={errors.email}
      />
      <Input
        label="Senha"
        name="password"
        value={form.password}
        type="password"
        autoComplete="current-password"
        onChange={handleChange}
        error={Boolean(errors.password)}
        helperText={errors.password}
      />
      <PrimaryButton type="submit" disabled={submitting}>
        {submitting ? "Entrando..." : "Entrar"}
      </PrimaryButton>
      <Typography variant="body2" textAlign="center">
        Não tem conta?{" "}
        <Link to="/register" state={{ from }}>
          Criar usuário
        </Link>
      </Typography>
    </Box>
  );
}
