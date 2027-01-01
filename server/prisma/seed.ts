import { createPrismaClient } from "../src/db.js";
import type { PrismaClient } from "../src/generated/prisma/client.js";
import { hashPassword } from "../src/services/passwordHasher.js";
import { buildProductSearchText } from "../src/services/searchText.js";
import { seedCategories, seedProducts } from "./seed-data.js";

export interface SeedAdminEnv {
  ADMIN_NAME?: string | undefined;
  ADMIN_EMAIL?: string | undefined;
  ADMIN_PASSWORD?: string | undefined;
}

export interface SeedResult {
  categoriesCreated: number;
  productsCreated: number;
  adminCreated: boolean;
  adminSkipped: boolean;
}

export async function seedDatabase(
  prisma: PrismaClient,
  adminEnv: SeedAdminEnv = process.env,
): Promise<SeedResult> {
  const categoriesResult = await prisma.category.createMany({
    data: seedCategories,
    skipDuplicates: true,
  });
  const categories = await prisma.category.findMany({
    where: { slug: { in: seedCategories.map((category) => category.slug) } },
  });
  const categoryBySlug = new Map(
    categories.map((category) => [category.slug, category]),
  );

  const productsResult = await prisma.product.createMany({
    data: seedProducts.map((product) => {
      const category = categoryBySlug.get(product.categorySlug);
      if (!category) {
        throw new Error(
          `Categoria do seed não encontrada: ${product.categorySlug}`,
        );
      }
      return {
        slug: product.slug,
        name: product.name,
        description: product.description,
        priceCents: product.priceCents,
        stock: product.stock,
        imagePath: `/products/${product.slug}.webp`,
        ratingRate: product.ratingRate,
        ratingCount: product.ratingCount,
        searchText: buildProductSearchText({
          name: product.name,
          description: product.description,
          categoryName: category.name,
        }),
        categoryId: category.id,
      };
    }),
    skipDuplicates: true,
  });

  const adminName = adminEnv.ADMIN_NAME?.trim();
  const adminEmail = adminEnv.ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = adminEnv.ADMIN_PASSWORD;

  if (!adminName || !adminEmail || !adminPassword) {
    console.warn(
      "Seed: variáveis ADMIN_NAME, ADMIN_EMAIL e ADMIN_PASSWORD não definidas; administrador não criado.",
    );
    return {
      categoriesCreated: categoriesResult.count,
      productsCreated: productsResult.count,
      adminCreated: false,
      adminSkipped: true,
    };
  }

  const adminResult = await prisma.user.createMany({
    data: [
      {
        name: adminName,
        email: adminEmail,
        passwordHash: await hashPassword(adminPassword),
        role: "admin",
      },
    ],
    skipDuplicates: true,
  });

  return {
    categoriesCreated: categoriesResult.count,
    productsCreated: productsResult.count,
    adminCreated: adminResult.count > 0,
    adminSkipped: false,
  };
}

async function main(): Promise<void> {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL é obrigatória para rodar o seed.");
  }
  const prisma = createPrismaClient(databaseUrl);
  try {
    const result = await seedDatabase(prisma);
    console.log(
      `Seed concluído: ${result.categoriesCreated} categorias e ${result.productsCreated} produtos criados; admin ${result.adminCreated ? "criado" : "não criado"}.`,
    );
  } finally {
    await prisma.$disconnect();
  }
}

const isDirectRun =
  process.argv[1] !== undefined &&
  import.meta.url === new URL(`file://${process.argv[1]}`).href;

if (isDirectRun) {
  main().catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  });
}
