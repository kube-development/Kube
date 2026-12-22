const { ItemStatus, TransactionType } = require('../constants/enums');
const { ValidationError } = require('../errors/AppError');
const { cleanString, requirePositiveInt, parsePagination, buildPaginationMeta } = require('../utils/validators');

/**
 * Business logic for live inventory summary, physical items list, and transaction logs (US-05).
 */
class InventoryService {
  /**
   * @param {import('../repositories/inventoryRepository')} inventoryRepo
   */
  constructor(inventoryRepo) {
    this.inventoryRepo = inventoryRepo;
  }

  async getInventorySummary({ search, categoryId, page, limit } = {}) {
    const paging = parsePagination(page, limit);
    const normalizedCategory = categoryId ? requirePositiveInt(categoryId, 'دسته‌بندی') : undefined;

    const { rows, total } = await this.inventoryRepo.findInventorySummary({
      search: cleanString(search),
      categoryId: normalizedCategory,
      limit: paging.limit,
      offset: paging.offset
    });

    return {
      data: rows,
      pagination: buildPaginationMeta(total, paging.page, paging.limit)
    };
  }

  async getInventoryItems({ search, status, productId, page, limit } = {}) {
    const paging = parsePagination(page, limit);
    const normalizedStatus = cleanString(status);
    if (normalizedStatus && !Object.values(ItemStatus).includes(normalizedStatus)) {
      throw new ValidationError('وضعیت فیلتر کالا نامعتبر است (مقادیر مجاز: IN_STOCK یا DISPATCHED).');
    }

    const normalizedProductId = productId ? requirePositiveInt(productId, 'کالا') : undefined;

    const { rows, total } = await this.inventoryRepo.findPhysicalItems({
      search: cleanString(search),
      status: normalizedStatus || undefined,
      productId: normalizedProductId,
      limit: paging.limit,
      offset: paging.offset
    });

    return {
      data: rows,
      pagination: buildPaginationMeta(total, paging.page, paging.limit)
    };
  }

  async getTransactionLogs({ search, type, page, limit } = {}) {
    const paging = parsePagination(page, limit);
    const normalizedType = cleanString(type);
    if (normalizedType && !Object.values(TransactionType).includes(normalizedType)) {
      throw new ValidationError('نوع تراکنش نامعتبر است (مقادیر مجاز: INBOUND یا OUTBOUND).');
    }

    const { rows, total } = await this.inventoryRepo.findTransactionLogs({
      search: cleanString(search),
      type: normalizedType || undefined,
      limit: paging.limit,
      offset: paging.offset
    });

    return {
      data: rows,
      pagination: buildPaginationMeta(total, paging.page, paging.limit)
    };
  }
}

module.exports = InventoryService;
