import { apiRequest } from './apiClient';

export interface Category {
  id: number;
  title: string;
}

export interface Product {
  id: number;
  category_id: number;
  category_title: string;
  name: string;
  brand: string;
  model: string;
  color: string;
  specs_json: string;
  stock_count: number;
  created_at: string;
}

export interface ProductPayload {
  name: string;
  brand: string;
  model: string;
  color: string;
  category_id: number;
  specs_json?: string;
}

export interface ProductListFilters {
  search?: string;
  categoryId?: number | '';
}

interface CreateProductResponse extends Product {
  message?: string;
}

interface UpdateProductResponse {
  product: Product;
  message?: string;
}

interface DeleteProductResponse {
  message?: string;
}

export function fetchCategories(): Promise<Category[]> {
  return apiRequest<Category[]>('/api/categories');
}

export function fetchProducts(filters: ProductListFilters = {}): Promise<Product[]> {
  const params = new URLSearchParams();
  if (filters.search?.trim()) {
    params.set('search', filters.search.trim());
  }
  if (filters.categoryId !== undefined && filters.categoryId !== '') {
    params.set('categoryId', String(filters.categoryId));
  }
  const query = params.toString();
  const endpoint = query ? `/api/products?${query}` : '/api/products';
  return apiRequest<Product[]>(endpoint);
}

export async function createProduct(
  payload: ProductPayload
): Promise<{ product: Product; message: string }> {
  const res = await apiRequest<CreateProductResponse>('/api/products', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  const { message, ...product } = res;
  return {
    product,
    message: message || 'کالا با موفقیت در کاتالوگ ثبت شد.',
  };
}

export async function updateProduct(
  id: number,
  payload: ProductPayload
): Promise<{ product: Product; message: string }> {
  const res = await apiRequest<UpdateProductResponse>(`/api/products/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
  return {
    product: res.product,
    message: res.message || 'اطلاعات کالا با موفقیت به‌روزرسانی شد.',
  };
}

export async function deleteProduct(id: number): Promise<{ message: string }> {
  const res = await apiRequest<DeleteProductResponse>(`/api/products/${id}`, {
    method: 'DELETE',
  });
  return {
    message: res.message || 'کالا با موفقیت از کاتالوگ حذف شد.',
  };
}
