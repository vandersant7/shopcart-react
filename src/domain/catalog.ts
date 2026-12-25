import type { Product } from "./product";

export type CatalogSort =
  | "relevancia"
  | "menor-preco"
  | "maior-preco"
  | "nome"
  | "avaliacao";

export interface CatalogFilters {
  query: string;
  category: string;
  sort: CatalogSort;
}

const categoryLabels: Record<string, string> = {
  "men's clothing": "Roupas masculinas",
  "women's clothing": "Roupas femininas",
  jewelery: "Joias",
  electronics: "Eletrônicos",
};

export function getCategoryLabel(category: string): string {
  return categoryLabels[category] ?? category;
}

export function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function filterProducts(
  products: readonly Product[],
  { query, category, sort }: CatalogFilters,
): Product[] {
  const normalizedQuery = normalizeText(query);

  const filtered = products.filter((product) => {
    const matchesCategory = !category || product.category === category;
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;

    const searchable = normalizeText(
      `${product.title} ${product.category} ${product.categoryLabel} ${product.description}`,
    );
    return normalizedQuery
      .split(/\s+/)
      .every((term) => searchable.includes(term));
  });

  return [...filtered].sort((a, b) => {
    switch (sort) {
      case "menor-preco":
        return a.priceBrlCents - b.priceBrlCents;
      case "maior-preco":
        return b.priceBrlCents - a.priceBrlCents;
      case "nome":
        return a.title.localeCompare(b.title, "pt-BR");
      case "avaliacao":
        return b.rating.rate - a.rating.rate || b.rating.count - a.rating.count;
      case "relevancia":
      default:
        return a.id - b.id;
    }
  });
}

export function isCatalogSort(value: string | null): value is CatalogSort {
  return (
    value === "relevancia" ||
    value === "menor-preco" ||
    value === "maior-preco" ||
    value === "nome" ||
    value === "avaliacao"
  );
}
