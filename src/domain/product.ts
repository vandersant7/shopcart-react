export interface ProductRating {
  rate: number;
  count: number;
}

export interface Product {
  id: number;
  title: string;
  description: string;
  category: string;
  categoryLabel: string;
  image: string;
  rating: ProductRating;
  priceUsd: number;
  priceBrlCents: number;
}

export interface CartItem extends Product {
  quantity: number;
}
