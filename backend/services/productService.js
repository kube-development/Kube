const { ValidationError, NotFoundError, ConflictError } = require('../errors/AppError');
const { cleanString, requirePositiveInt } = require('../utils/validators');

/**
 * Business logic for appliance catalog CRUD (F2 / US-02).
 */
class ProductService {
  /**
   * @param {import('../repositories/productRepository')} productRepo
   * @param {import('../repositories/categoryRepository')} categoryRepo
   */
  constructor(productRepo, categoryRepo) {
    this.productRepo = productRepo;
    this.categoryRepo = categoryRepo;
  }

  listProducts({ search, categoryId } = {}) {
    const normalizedCategory = categoryId ? requirePositiveInt(categoryId, 'دسته‌بندی') : undefined;
    return this.productRepo.findAll({
      search: cleanString(search),
      categoryId: normalizedCategory
    });
  }

  async addProduct(payload = {}) {
    const data = await this._validateAndNormalizeProduct(payload);

    const duplicate = await this.productRepo.existsByBrandModelColor(data.brand, data.model, data.color);
    if (duplicate) {
      throw new ConflictError('کالایی با همین برند، مدل و رنگ قبلاً در کاتالوگ ثبت شده است.');
    }

    try {
      const created = await this.productRepo.create(data);
      return { ...created, message: 'کالا با موفقیت در کاتالوگ ثبت شد.' };
    } catch (err) {
      if (err && err.code === 'SQLITE_CONSTRAINT') {
        throw new ConflictError('کالایی با همین برند، مدل و رنگ قبلاً در کاتالوگ ثبت شده است.');
      }
      throw err;
    }
  }

  async updateProduct(rawId, payload = {}) {
    const id = requirePositiveInt(rawId, 'کالا');
    const existing = await this.productRepo.findById(id);
    if (!existing) {
      throw new NotFoundError('کالای مورد نظر پیدا نشد.');
    }

    const data = await this._validateAndNormalizeProduct(payload);
    const duplicate = await this.productRepo.existsByBrandModelColor(data.brand, data.model, data.color, id);
    if (duplicate) {
      throw new ConflictError('کالای دیگری با همین برند، مدل و رنگ وجود دارد.');
    }

    try {
      const updated = await this.productRepo.update(id, data);
      return { product: updated, message: 'اطلاعات کالا با موفقیت به‌روزرسانی شد.' };
    } catch (err) {
      if (err && err.code === 'SQLITE_CONSTRAINT') {
        throw new ConflictError('کالای دیگری با همین برند، مدل و رنگ وجود دارد.');
      }
      throw err;
    }
  }

  async removeProduct(rawId) {
    const id = requirePositiveInt(rawId, 'کالا');
    const existing = await this.productRepo.findById(id);
    if (!existing) {
      throw new NotFoundError('کالای مورد نظر پیدا نشد.');
    }

    const inUse = await this.productRepo.hasHistoryOrItems(id);
    if (inUse) {
      throw new ConflictError('امکان حذف کالای دارای موجودی یا سابقه تراکنش وجود ندارد.');
    }

    await this.productRepo.remove(id);
    return { message: 'کالا با موفقیت از کاتالوگ حذف شد.' };
  }

  async _validateAndNormalizeProduct(payload) {
    const name = cleanString(payload.name);
    const brand = cleanString(payload.brand);
    const model = cleanString(payload.model);
    const color = cleanString(payload.color);
    const categoryId = requirePositiveInt(payload.category_id, 'دسته‌بندی');

    if (!name || !brand || !model || !color) {
      throw new ValidationError('نام، برند، مدل، رنگ و دسته‌بندی کالا همگی الزامی هستند.');
    }

    const category = await this.categoryRepo.findById(categoryId);
    if (!category) {
      throw new NotFoundError('دسته‌بندی انتخاب‌شده در سیستم یافت نشد.');
    }

    const specsJson = this._normalizeSpecsJson(payload.specs_json);

    return {
      category_id: categoryId,
      name,
      brand,
      model,
      color,
      specs_json: specsJson
    };
  }

  _normalizeSpecsJson(specs) {
    if (specs === undefined || specs === null || specs === '') {
      return '{}';
    }
    if (typeof specs === 'object' && !Array.isArray(specs)) {
      return JSON.stringify(specs);
    }
    if (typeof specs === 'string') {
      try {
        const parsed = JSON.parse(specs);
        if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
          throw new Error('Must be JSON object');
        }
        return JSON.stringify(parsed);
      } catch (_err) {
        throw new ValidationError('فرمت مشخصات فنی (specs_json) باید یک آبجکت JSON معتبر باشد.');
      }
    }
    throw new ValidationError('فرمت مشخصات فنی (specs_json) نامعتبر است.');
  }
}

module.exports = ProductService;
