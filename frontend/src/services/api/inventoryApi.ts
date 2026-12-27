import { apiRequest } from './apiClient';

export type ItemStatus = 'IN_STOCK' | 'DISPATCHED';
export type TransactionType = 'INBOUND' | 'OUTBOUND';

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: PaginationMeta;
}

export interface InventorySummaryItem {
  id: number;
  category_id: number;
  category_title: string;
  name: string;
  brand: string;
  model: string;
  color: string;
  specs_json: string;
  stock_count: number;
}

export interface PhysicalInventoryItem {
  id: number;
  product_id: number;
  tracking_code: string;
  serial_number: string;
  status: ItemStatus;
  created_at: string;
  product_name: string;
  brand: string;
  model: string;
  color: string;
  category_title: string;
  waybill_number: string;
  received_at: string;
  voucher_number: string | null;
  dispatched_at: string | null;
}

export interface TransactionLogItem {
  id: number;
  type: TransactionType;
  document_ref: string;
  tracking_code: string;
  serial_number: string;
  created_at: string;
  item_id: number;
  product_id: number;
  product_name: string;
  brand: string;
  model: string;
  color: string;
  user_id: number;
  user_name: string;
  user_role: string;
}

export interface InventorySummaryParams {
  search?: string;
  categoryId?: number | '';
  page?: number;
  limit?: number;
}

export interface InventoryItemsParams {
  search?: string;
  status?: ItemStatus | '';
  productId?: number | '';
  page?: number;
  limit?: number;
}

export interface TransactionLogsParams {
  search?: string;
  type?: TransactionType | '';
  page?: number;
  limit?: number;
}

export function fetchInventorySummary(
  params: InventorySummaryParams = {}
): Promise<PaginatedResponse<InventorySummaryItem>> {
  const query = new URLSearchParams();
  if (params.search?.trim()) query.set('search', params.search.trim());
  if (params.categoryId !== undefined && params.categoryId !== '') {
    query.set('categoryId', String(params.categoryId));
  }
  query.set('page', String(params.page ?? 1));
  query.set('limit', String(params.limit ?? 20));
  return apiRequest<PaginatedResponse<InventorySummaryItem>>(`/api/inventory?${query.toString()}`);
}

export function fetchInventoryItems(
  params: InventoryItemsParams = {}
): Promise<PaginatedResponse<PhysicalInventoryItem>> {
  const query = new URLSearchParams();
  if (params.search?.trim()) query.set('search', params.search.trim());
  if (params.status) query.set('status', params.status);
  if (params.productId !== undefined && params.productId !== '') {
    query.set('productId', String(params.productId));
  }
  query.set('page', String(params.page ?? 1));
  query.set('limit', String(params.limit ?? 20));
  return apiRequest<PaginatedResponse<PhysicalInventoryItem>>(
    `/api/inventory/items?${query.toString()}`
  );
}

export function fetchTransactionLogs(
  params: TransactionLogsParams = {}
): Promise<PaginatedResponse<TransactionLogItem>> {
  const query = new URLSearchParams();
  if (params.search?.trim()) query.set('search', params.search.trim());
  if (params.type) query.set('type', params.type);
  query.set('page', String(params.page ?? 1));
  query.set('limit', String(params.limit ?? 20));
  return apiRequest<PaginatedResponse<TransactionLogItem>>(
    `/api/transactions?${query.toString()}`
  );
}
