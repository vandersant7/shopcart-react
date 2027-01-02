import { z } from "zod";

export const PRODUCT_IMAGE_PATHS = [
  "/products/barbeador-eletrico-prisma.webp",
  "/products/bola-de-futebol-campo.webp",
  "/products/cafeteira-compacta-serra.webp",
  "/products/caixa-de-som-mare.webp",
  "/products/fone-bluetooth-aurora.webp",
  "/products/garrafa-termica-cume.webp",
  "/products/jogo-de-panelas-terra.webp",
  "/products/kit-skincare-brisa.webp",
  "/products/luminaria-de-mesa-lume.webp",
  "/products/mochila-urbana-trilha.webp",
  "/products/mouse-sem-fio-orbita.webp",
  "/products/organizador-modular-ninho.webp",
  "/products/perfume-citrico-litoral.webp",
  "/products/secador-de-cabelo-vento.webp",
  "/products/tapete-de-yoga-rio.webp",
  "/products/teclado-mecanico-vetor.webp",
] as const;

const productFields = {
  name: z.string().trim().min(3, "Informe o nome do produto.").max(120),
  description: z
    .string()
    .trim()
    .min(10, "Descreva o produto com pelo menos 10 caracteres.")
    .max(600),
  priceCents: z
    .number()
    .int("Preço inválido.")
    .min(1, "O preço deve ser maior que zero.")
    .max(100_000_000, "Preço acima do limite."),
  stock: z
    .number()
    .int("Estoque inválido.")
    .min(0, "O estoque não pode ser negativo.")
    .max(100_000, "Estoque acima do limite."),
  imagePath: z.enum(PRODUCT_IMAGE_PATHS, {
    message: "Escolha uma imagem existente.",
  }),
  categoryId: z.string().trim().min(1, "Escolha a categoria."),
};

export const createProductSchema = z.object(productFields);

export const updateProductSchema = z
  .object({
    ...productFields,
    active: z.boolean(),
  })
  .partial()
  .refine((value) => Object.keys(value).length > 0, {
    message: "Informe pelo menos um campo para atualizar.",
  });

export const updateOrderStatusSchema = z.object({
  status: z.enum(["confirmed", "cancelled"], {
    message: "Escolha um status válido.",
  }),
});
