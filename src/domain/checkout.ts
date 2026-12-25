export interface CheckoutFormData {
  nome: string;
  endereco: string;
  numero: string;
  complemento: string;
  cidade: string;
  uf: string;
  cep: string;
}

export type CheckoutFieldName = keyof CheckoutFormData;
export type CheckoutFieldErrors = Partial<Record<CheckoutFieldName, string>>;
export type PaymentMethod = "pix" | "cartao-entrega" | "boleto";

export const emptyCheckoutForm: CheckoutFormData = {
  nome: "",
  endereco: "",
  numero: "",
  complemento: "",
  cidade: "",
  uf: "",
  cep: "",
};

export function formatCep(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 8);
  return digits.length > 5
    ? `${digits.slice(0, 5)}-${digits.slice(5)}`
    : digits;
}

export function validateCheckout(data: CheckoutFormData): CheckoutFieldErrors {
  const errors: CheckoutFieldErrors = {};

  if (data.nome.trim().length < 3) errors.nome = "Informe o nome completo.";
  if (data.endereco.trim().length < 3) errors.endereco = "Informe o endereço.";
  if (!data.numero.trim()) errors.numero = "Informe o número.";
  if (data.cidade.trim().length < 2) errors.cidade = "Informe a cidade.";
  if (!/^[A-Za-z]{2}$/.test(data.uf.trim()))
    errors.uf = "Informe a UF com 2 letras.";
  if (data.cep.replace(/\D/g, "").length !== 8) {
    errors.cep = "Informe um CEP com 8 dígitos.";
  }

  return errors;
}
