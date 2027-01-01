export interface ProductRating {
  rate: number;
  count: number;
}

export interface ProductCategory {
  id: string;
  name: string;
  slug: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  description: string;
  priceCents: number;
  stock: number;
  imagePath: string;
  rating: ProductRating;
  category: ProductCategory;
}

export interface CartItem extends Product {
  quantity: number;
}
