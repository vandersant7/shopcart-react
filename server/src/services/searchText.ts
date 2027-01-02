export function normalizeSearchText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

export function buildProductSearchText(parts: {
  name: string;
  description: string;
  categoryName: string;
}): string {
  return normalizeSearchText(
    `${parts.name} ${parts.categoryName} ${parts.description}`,
  );
}
