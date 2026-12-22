const test = require('node:test');
const assert = require('node:assert/strict');

const { ItemStatus } = require('../../constants/enums');
const { ValidationError, NotFoundError, ConflictError } = require('../../errors/AppError');
const InboundService = require('../../services/inboundService');
const OutboundService = require('../../services/outboundService');
const ProductService = require('../../services/productService');

test('InboundService identifies exact duplicate field (tracking_code, serial_number, both)', async () => {
  const mockProductRepo = { findById: async () => ({ id: 1, name: 'یخچال' }) };

  const svcTrackingDup = new InboundService(
    { findItemsByCodes: async () => [{ tracking_code: 'TRK-1', serial_number: 'SER-OTHER' }] },
    mockProductRepo
  );
  await assert.rejects(
    () => svcTrackingDup.registerInbound(
      { waybill_number: 'B-1', product_id: 1, tracking_code: 'TRK-1', serial_number: 'SER-NEW' },
      1
    ),
    (err) => err instanceof ConflictError && err.statusCode === 409 && err.extraData.duplicateField === 'tracking_code'
  );

  const svcSerialDup = new InboundService(
    { findItemsByCodes: async () => [{ tracking_code: 'TRK-OTHER', serial_number: 'SER-1' }] },
    mockProductRepo
  );
  await assert.rejects(
    () => svcSerialDup.registerInbound(
      { waybill_number: 'B-1', product_id: 1, tracking_code: 'TRK-NEW', serial_number: 'SER-1' },
      1
    ),
    (err) => err instanceof ConflictError && err.extraData.duplicateField === 'serial_number'
  );

  const svcBothDup = new InboundService(
    {
      findItemsByCodes: async () => [
        { tracking_code: 'TRK-1', serial_number: 'SER-X' },
        { tracking_code: 'TRK-X', serial_number: 'SER-1' }
      ]
    },
    mockProductRepo
  );
  await assert.rejects(
    () => svcBothDup.registerInbound(
      { waybill_number: 'B-1', product_id: 1, tracking_code: 'TRK-1', serial_number: 'SER-1' },
      1
    ),
    (err) => err instanceof ConflictError && err.extraData.duplicateField === 'both'
  );
});

test('OutboundService rejects mismatched tracking_code & serial_number with 400 ValidationError', async () => {
  const svc = new OutboundService({
    findByTrackingCode: async () => ({ id: 10, tracking_code: 'T1', serial_number: 'S1', status: ItemStatus.IN_STOCK }),
    findBySerialNumber: async () => ({ id: 11, tracking_code: 'T2', serial_number: 'S2', status: ItemStatus.IN_STOCK })
  });

  await assert.rejects(
    () => svc.registerOutbound({ voucher_number: 'H-1', tracking_code: 'T1', serial_number: 'S2' }, 1),
    (err) => err instanceof ValidationError && err.statusCode === 400
  );
});

test('OutboundService rejects already DISPATCHED item with 409 ConflictError', async () => {
  const svc = new OutboundService({
    findByTrackingCode: async () => ({ id: 10, tracking_code: 'T1', serial_number: 'S1', status: ItemStatus.DISPATCHED })
  });

  await assert.rejects(
    () => svc.registerOutbound({ voucher_number: 'H-1', tracking_code: 'T1' }, 1),
    (err) => err instanceof ConflictError && err.statusCode === 409
  );
});

test('ProductService validates specs_json object and blocks deleting product with history (409)', async () => {
  const svc = new ProductService(
    {
      findById: async (id) => (id === 1 ? { id: 1 } : null),
      hasHistoryOrItems: async () => true
    },
    { findById: async () => ({ id: 1, title: 'یخچال' }) }
  );

  await assert.rejects(
    () => svc.addProduct({ name: 'X', brand: 'اسنوا', model: 'M1', color: 'سفید', category_id: 1, specs_json: '[1,2]' }),
    (err) => err instanceof ValidationError && err.statusCode === 400
  );

  await assert.rejects(
    () => svc.removeProduct(999),
    (err) => err instanceof NotFoundError && err.statusCode === 404
  );

  await assert.rejects(
    () => svc.removeProduct(1),
    (err) => err instanceof ConflictError && err.statusCode === 409
  );
});
