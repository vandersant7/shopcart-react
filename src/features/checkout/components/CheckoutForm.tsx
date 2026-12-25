import { Box, Grid, TextField, Typography } from "@mui/material";
import type { ChangeEvent } from "react";
import {
  formatCep,
  type CheckoutFieldErrors,
  type CheckoutFieldName,
  type CheckoutFormData,
} from "../../../domain/checkout";

interface CheckoutFormProps {
  value: CheckoutFormData;
  errors: CheckoutFieldErrors;
  onChange: (field: CheckoutFieldName, value: string) => void;
}

export default function CheckoutForm({
  value,
  errors,
  onChange,
}: CheckoutFormProps) {
  const handleChange = (event: ChangeEvent<HTMLInputElement>): void => {
    const field = event.target.name as CheckoutFieldName;
    const nextValue =
      field === "cep"
        ? formatCep(event.target.value)
        : field === "uf"
          ? event.target.value.toUpperCase().slice(0, 2)
          : event.target.value;
    onChange(field, nextValue);
  };

  const fieldProps = (field: CheckoutFieldName) => ({
    name: field,
    value: value[field],
    onChange: handleChange,
    error: Boolean(errors[field]),
    helperText: errors[field],
    fullWidth: true,
  });

  return (
    <Box sx={{ p: 2, boxShadow: 2, borderRadius: 2 }}>
      <Typography variant="h6" mb={2}>
        Dados de entrega
      </Typography>
      <Grid container spacing={2}>
        <Grid size={12}>
          <TextField
            label="Nome completo"
            autoComplete="name"
            {...fieldProps("nome")}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 9 }}>
          <TextField
            label="Endereço"
            autoComplete="street-address"
            {...fieldProps("endereco")}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 3 }}>
          <TextField label="Número" {...fieldProps("numero")} />
        </Grid>
        <Grid size={12}>
          <TextField
            label="Complemento (opcional)"
            {...fieldProps("complemento")}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField
            label="Cidade"
            autoComplete="address-level2"
            {...fieldProps("cidade")}
          />
        </Grid>
        <Grid size={{ xs: 6, sm: 2 }}>
          <TextField
            label="UF"
            autoComplete="address-level1"
            {...fieldProps("uf")}
          />
        </Grid>
        <Grid size={{ xs: 6, sm: 4 }}>
          <TextField
            label="CEP"
            autoComplete="postal-code"
            inputMode="numeric"
            {...fieldProps("cep")}
          />
        </Grid>
      </Grid>
    </Box>
  );
}
