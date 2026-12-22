const { ValidationError, NotFoundError, ConflictError } = require('../errors/AppError');
const { cleanString, requirePositiveInt } = require('../utils/validators');

/**
 * Business logic for inbound waybill registration with dual unique codes (F3 / US-03).
 */
class InboundService {
  /**
   * @param {import('../repositories/inventoryRepository')} inventoryRepo
   * @param {import('../repositories/productRepository')} productRepo
   */
  constructor(inventoryRepo, productRepo) {
    this.inventoryRepo = inventoryRepo;
    this.productRepo = productRepo;
  }

  /**
   * Registers a single physical appliance into stock within an atomic transaction.
   * @param {object} payload
   * @param {number} userId
   */
  async registerInbound(payload = {}, userId) {
    const waybillNumber = cleanString(payload.waybill_number);
    const supplierName = cleanString(payload.supplier_name);
    const trackingCode = cleanString(payload.tracking_code);
    const serialNumber = cleanString(payload.serial_number);
    const productId = requirePositiveInt(payload.product_id, 'کالا');

    if (!waybillNumber || !trackingCode || !serialNumber) {
      throw new ValidationError('شماره بارنامه، شناسه کالا، کد رهگیری و شماره سریال همگی الزامی هستند.');
    }

    const product = await this.productRepo.findById(productId);
    if (!product) {
      throw new NotFoundError('کالای انتخاب‌شده در کاتالوگ یافت نشد.');
    }

    await this.checkDualUniqueness(trackingCode, serialNumber);

    try {
      const receipt = await this.inventoryRepo.insertAtomicInbound({
        waybill_number: waybillNumber,
        supplier_name: supplierName,
        product_id: productId,
        user_id: userId,
        tracking_code: trackingCode,
        serial_number: serialNumber
      });

      return {
        message: 'ورود کالا با موفقیت ثبت شد.',
        receipt
      };
    } catch (err) {
      if (err && err.code === 'SQLITE_CONSTRAINT') {
        await this.checkDualUniqueness(trackingCode, serialNumber);
        throw new ConflictError('کد رهگیری یا شماره سریال تکراری است.');
      }
      throw err;
    }
  }

  async checkDualUniqueness(trackingCode, serialNumber) {
    const matches = await this.inventoryRepo.findItemsByCodes(trackingCode, serialNumber);
    if (!matches || matches.length === 0) return;

    const trackingDup = matches.some((item) => item.tracking_code === trackingCode);
    const serialDup = matches.some((item) => item.serial_number === serialNumber);

    if (trackingDup && serialDup) {
      throw new ConflictError('کد رهگیری و شماره سریال هر دو قبلاً در سامانه ثبت شده‌اند.', {
        duplicateField: 'both'
      });
    }
    if (trackingDup) {
      throw new ConflictError('این کد رهگیری قبلاً در سامانه ثبت شده است.', {
        duplicateField: 'tracking_code'
      });
    }
    throw new ConflictError('این شماره سریال قبلاً در سامانه ثبت شده است.', {
      duplicateField: 'serial_number'
    });
  }
}

module.exports = InboundService;
