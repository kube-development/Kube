const { ValidationError, ConflictError } = require('../errors/AppError');
const { cleanString } = require('../utils/validators');

/**
 * Business logic for appliance categories.
 */
class CategoryService {
  /**
   * @param {import('../repositories/categoryRepository')} categoryRepo
   */
  constructor(categoryRepo) {
    this.categoryRepo = categoryRepo;
  }

  listCategories() {
    return this.categoryRepo.findAll();
  }

  async createCategory({ title } = {}) {
    const cleanTitle = cleanString(title);
    if (!cleanTitle) {
      throw new ValidationError('عنوان دسته‌بندی الزامی است.');
    }

    const existing = await this.categoryRepo.findByTitle(cleanTitle);
    if (existing) {
      throw new ConflictError('این دسته‌بندی قبلاً ثبت شده است.');
    }

    const category = await this.categoryRepo.create(cleanTitle);
    return { ...category, message: 'دسته‌بندی با موفقیت ثبت شد.' };
  }
}

module.exports = CategoryService;
