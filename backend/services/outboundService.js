const { ItemStatus } = require('../constants/enums');
const { ValidationError, NotFoundError, ConflictError } = require('../errors/AppError');
const { cleanString } = require('../utils/validators');

/**
 * Business logic for outbound dispatch with dual-code cross-verification (F4 / US-04).
 */
class OutboundService {
  /**
   * @param {import('../repositories/inventoryRepository')} inventoryRepo
   */
  constructor(inventoryRepo) {
    this.inventoryRepo = inventoryRepo;
  }

  /**
   * Verifies item availability and code consistency, then dispatches atomically.
   * @param {object} payload
   * @param {number} userId
   */
  async registerOutbound(payload = {}, userId) {
    const voucherNumber = cleanString(payload.voucher_number);
    const recipientName = cleanString(payload.recipient_name);
    const trackingCode = cleanString(payload.tracking_code);
    const serialNumber = cleanString(payload.serial_number);

    if (!voucherNumber || (!trackingCode && !serialNumber)) {
      throw new ValidationError('شماره حواله و حداقل یکی از کد رهگیری یا شماره سریال الزامی هستند.');
    }

    const item = await this.verifyCodesAndStatus({ trackingCode, serialNumber });

    const voucher = await this.inventoryRepo.markDispatchedAtomic({
      voucher_number: voucherNumber,
      recipient_name: recipientName,
      item,
      user_id: userId
    });

    return {
      message: 'خروج کالا با موفقیت ثبت شد.',
      voucher
    };
  }

  async verifyCodesAndStatus({ trackingCode, serialNumber }) {
    let item = null;

    if (trackingCode && serialNumber) {
      const [byTracking, bySerial] = await Promise.all([
        this.inventoryRepo.findByTrackingCode(trackingCode),
        this.inventoryRepo.findBySerialNumber(serialNumber)
      ]);

      if (!byTracking && !bySerial) {
        throw new NotFoundError('کالا با کد رهگیری و شماره سریال واردشده در سامانه یافت نشد.');
      }
      if (!byTracking || !bySerial || byTracking.id !== bySerial.id) {
        throw new ValidationError('عدم تطابق کد رهگیری و شماره سریال با یک قلم کالای واحد.');
      }
      item = byTracking;
    } else if (trackingCode) {
      item = await this.inventoryRepo.findByTrackingCode(trackingCode);
    } else {
      item = await this.inventoryRepo.findBySerialNumber(serialNumber);
    }

    if (!item) {
      throw new NotFoundError('قلم کالایی با شناسه واردشده در سامانه یافت نشد.');
    }

    if (item.status !== ItemStatus.IN_STOCK) {
      throw new ConflictError('این قلم کالا قبلاً از انبار خارج شده است.');
    }

    return item;
  }
}

module.exports = OutboundService;
