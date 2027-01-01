import { z } from "zod";

export const createOrderSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().trim().min(1, "Produto inválido."),
        quantity: z
          .number()
          .int("Quantidade inválida.")
          .min(1, "Quantidade inválida.")
          .max(99, "Quantidade máxima de 99 por produto."),
      }),
    )
    .min(1, "Adicione pelo menos um produto.")
    .max(50, "Muitos itens no pedido."),
  paymentMethod: z.enum(["pix", "cartao-entrega", "boleto"], {
    message: "Escolha uma forma de pagamento.",
  }),
  recipientName: z.string().trim().min(3, "Informe o nome completo.").max(120),
  street: z.string().trim().min(3, "Informe o endereço.").max(160),
  streetNumber: z.string().trim().min(1, "Informe o número.").max(20),
  complement: z.string().trim().max(80).optional(),
  city: z.string().trim().min(2, "Informe a cidade.").max(80),
  state: z
    .string()
    .trim()
    .regex(/^[A-Za-z]{2}$/, "Informe a UF com 2 letras.")
    .transform((value) => value.toUpperCase()),
  postalCode: z
    .string()
    .transform((value) => value.replace(/\D/g, ""))
    .refine((value) => value.length === 8, "Informe um CEP com 8 dígitos."),
});
