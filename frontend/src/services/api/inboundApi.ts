import { apiRequest } from './apiClient';

export type InboundDuplicateField = 'tracking_code' | 'serial_number' | 'both';

export interface InboundPayload {
  waybill_number: string;
  supplier_name?: string;
  product_id: number;
  tracking_code: string;
  serial_number: string;
}

export interface InboundReceipt {
  transaction_id: number;
  waybill_id: number;
  waybill_number: string;
  item_id: number;
  product_id: number;
  tracking_code: string;
  serial_number: string;
  status: 'IN_STOCK';
  stock_count: number;
}

export interface InboundResult {
  message: string;
  receipt: InboundReceipt;
}

interface InboundApiResponse {
  message?: string;
  receipt: InboundReceipt;
}

export async function registerInbound(payload: InboundPayload): Promise<InboundResult> {
  const res = await apiRequest<InboundApiResponse>('/api/inbound', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return {
    message: res.message || 'ورود کالا با موفقیت ثبت شد.',
    receipt: res.receipt,
  };
}
