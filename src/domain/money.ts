export const DEMO_USD_BRL_RATE = 5;

export function usdToBrlCents(priceUsd: number): number {
  return Math.round(priceUsd * DEMO_USD_BRL_RATE * 100);
}

export function formatBrlCents(cents: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(cents / 100);
}
