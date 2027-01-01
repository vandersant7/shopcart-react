export type CatalogSort =
  | "relevancia"
  | "menor-preco"
  | "maior-preco"
  | "nome"
  | "avaliacao";

export function isCatalogSort(value: string | null): value is CatalogSort {
  return (
    value === "relevancia" ||
    value === "menor-preco" ||
    value === "maior-preco" ||
    value === "nome" ||
    value === "avaliacao"
  );
}
