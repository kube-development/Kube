import { apiRequest } from './apiClient';

export interface OutboundPayload {
  voucher_number: string;
  recipient_name?: string;
  tracking_code?: string;
  serial_number?: string;
}

export interface OutboundVoucher {
  transaction_id: number;
  voucher_id: number;
  voucher_number: string;
  item_id: number;
  product_id: number;
  tracking_code: string;
  serial_number: string;
  status: 'DISPATCHED';
  stock_count: number;
}

export interface OutboundResult {
  message: string;
  voucher: OutboundVoucher;
}

interface OutboundApiResponse {
  message?: string;
  voucher: OutboundVoucher;
}

export async function registerOutbound(payload: OutboundPayload): Promise<OutboundResult> {
  const res = await apiRequest<OutboundApiResponse>('/api/outbound', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return {
    message: res.message || 'خروج کالا با موفقیت ثبت شد.',
    voucher: res.voucher,
  };
}
