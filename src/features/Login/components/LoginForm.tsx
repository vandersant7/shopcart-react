import { Box, Typography } from "@mui/material";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import PrimaryButton from "../../../components/Button/PrimaryButton";
import Input from "../../../components/Input/Input";
import {
  useAuth,
  type LoginCredentials,
} from "../../../context/AuthContext/useAuth";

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

  const handleChange = (event: ChangeEvent<HTMLInputElement>): void => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();

    if (login(form)) {
      navigate(from, { replace: true });
    } else {
      alert("Email ou senha inválidos");
    }
  };

  return (
    <Box
      component="form"
      onSubmit={handleSubmit}
      display="flex"
      flexDirection="column"
      gap={2}
      padding={2}
    >
      <Input
        label="Email"
        name="email"
        value={form.email}
        type="email"
        onChange={handleChange}
      />
      <Input
        label="Senha"
        name="password"
        value={form.password}
        type="password"
        onChange={handleChange}
      />
      <PrimaryButton type="submit">Entrar</PrimaryButton>
      <Typography variant="body2" textAlign="center">
        Não tem conta? <Link to="/register">Criar usuário</Link>
      </Typography>
    </Box>
  );
}
