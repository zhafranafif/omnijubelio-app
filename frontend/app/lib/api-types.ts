export interface ApiEnvelope<T> {
  message: string;
  data: T;
}

export interface PaginatedResponse<T> extends ApiEnvelope<T[]> {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface Product {
  id: number;
  sku: string;
  title: string;
  price: number;
  image: string | null;
  description: string | null;
  stock: number;
}

export interface CreateProductInput {
  sku: string;
  title: string;
  price: number;
  image: string;
  description?: string;
}

export interface UpdateProductInput {
  title: string;
  price: number;
  image: string;
  description: string | null;
}

export interface Adjustment {
  id: number;
  sku: string;
  qty: number;
  created_at: string;
  updated_at: string;
  amount: number
}

export interface CreateAdjustmentInput {
  sku: string;
  qty: number;
}

export interface UpdateAdjustmentInput {
  qty: number;
}
