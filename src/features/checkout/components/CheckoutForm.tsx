import { Box, TextField, Typography } from "@mui/material";
import { useState, type ChangeEvent } from "react";

type CheckoutFieldName = "nome" | "endereco" | "cidade" | "cep";
type CheckoutFormData = Record<CheckoutFieldName, string>;

const fields: Array<{ label: string; name: CheckoutFieldName }> = [
  { label: "Nome completo", name: "nome" },
  { label: "Endereço", name: "endereco" },
  { label: "Cidade", name: "cidade" },
  { label: "CEP", name: "cep" },
];

export default function CheckoutForm() {
  const [formData, setFormData] = useState<CheckoutFormData>({
    nome: "",
    endereco: "",
    cidade: "",
    cep: "",
  });

  const handleChange = (event: ChangeEvent<HTMLInputElement>): void => {
    const { name, value } = event.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
  };

  return (
    <Box sx={{ p: 2, boxShadow: 2, borderRadius: 2 }}>
      <Typography variant="h6" mb={2}>
        Dados de Entrega
      </Typography>
      <Box component="form" display="flex" flexDirection="column" gap={2}>
        {fields.map((field) => (
          <TextField
            key={field.name}
            label={field.label}
            name={field.name}
            value={formData[field.name]}
            onChange={handleChange}
            fullWidth
          />
        ))}
      </Box>
    </Box>
  );
}
