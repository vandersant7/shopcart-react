import { Alert, Box, Button, TextField, Typography } from "@mui/material";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  useAuth,
  type RegisterData,
} from "../../../context/AuthContext/useAuth";
import { validateRegister, type AuthFieldErrors } from "../../../domain/auth";

interface RegisterLocationState {
  from?: string;
}

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as RegisterLocationState | null)?.from ?? "/";
  const [form, setForm] = useState<RegisterData>({
    name: "",
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState<AuthFieldErrors>({});
  const [formError, setFormError] = useState("");

  const handleChange = (event: ChangeEvent<HTMLInputElement>): void => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => ({ ...previous, [name]: undefined }));
    setFormError("");
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const nextErrors = validateRegister(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const result = register(form);
    if (result.success) {
      navigate(from, { replace: true });
    } else {
      setFormError(result.message);
    }
  };

  return (
    <Box
      sx={{
        flex: 1,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        p: 2,
      }}
    >
      <Box
        component="form"
        onSubmit={handleSubmit}
        noValidate
        sx={{
          width: "100%",
          maxWidth: 380,
          p: 3,
          boxShadow: 3,
          borderRadius: 2,
          display: "flex",
          flexDirection: "column",
          gap: 2,
        }}
      >
        <Typography variant="h5" component="h1" textAlign="center">
          Criar conta
        </Typography>
        <Alert severity="info">
          Cadastro demonstrativo, sem backend nesta fase. Guardamos no navegador
          apenas seu nome e e-mail para manter a sessão; a senha não é salva.
        </Alert>
        {formError && <Alert severity="error">{formError}</Alert>}
        <TextField
          label="Nome"
          name="name"
          value={form.name}
          autoComplete="name"
          onChange={handleChange}
          error={Boolean(errors.name)}
          helperText={errors.name}
          fullWidth
        />
        <TextField
          label="E-mail"
          name="email"
          type="email"
          value={form.email}
          autoComplete="email"
          onChange={handleChange}
          error={Boolean(errors.email)}
          helperText={errors.email}
          fullWidth
        />
        <TextField
          label="Senha"
          name="password"
          type="password"
          value={form.password}
          autoComplete="new-password"
          onChange={handleChange}
          error={Boolean(errors.password)}
          helperText={errors.password ?? "Mínimo de 6 caracteres."}
          fullWidth
        />
        <Button type="submit" variant="contained" size="large">
          Cadastrar
        </Button>
        <Typography variant="body2" textAlign="center">
          Já tem conta?{" "}
          <Link to="/login" state={{ from }}>
            Entrar
          </Link>
        </Typography>
      </Box>
    </Box>
  );
}
