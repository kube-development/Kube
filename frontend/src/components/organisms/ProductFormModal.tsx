import { useId, useState } from 'react';
import type { FormEvent } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { ApiError } from '../../services/api/apiClient';
import { createProduct, updateProduct } from '../../services/api/catalogApi';
import type { Category, Product, ProductPayload } from '../../services/api/catalogApi';
import {
  createSpecEntry,
  entriesToSpecsJson,
  formatPrettySpecsJson,
  specsToEntries,
  validateRawSpecsJson,
} from '../../utils/specs';
import type { SpecEntry } from '../../utils/specs';
import { Button } from '../atoms/Button';
import { InputField } from '../atoms/InputField';
import { SelectField } from '../atoms/SelectField';
import { ApiAlert } from '../molecules/ApiAlert';
import { Modal } from '../molecules/Modal';

type SpecsMode = 'structured' | 'raw';

interface FieldErrors {
  name?: string;
  brand?: string;
  model?: string;
  color?: string;
  category_id?: string;
  specs_json?: string;
}

interface ProductFormModalProps {
  mode: 'create' | 'edit';
  product?: Product;
  categories: Category[];
  onClose: () => void;
  onSuccess: (message: string) => void;
}

export function ProductFormModal({
  mode,
  product,
  categories,
  onClose,
  onSuccess,
}: ProductFormModalProps) {
  const formId = useId();
  const specsRawId = useId();

  const [name, setName] = useState(product?.name ?? '');
  const [brand, setBrand] = useState(product?.brand ?? '');
  const [model, setModel] = useState(product?.model ?? '');
  const [color, setColor] = useState(product?.color ?? '');
  const [categoryId, setCategoryId] = useState<string>(
    product ? String(product.category_id) : ''
  );

  const [specsMode, setSpecsMode] = useState<SpecsMode>('structured');
  const [specEntries, setSpecEntries] = useState<SpecEntry[]>(() =>
    specsToEntries(product?.specs_json)
  );
  const [rawSpecs, setRawSpecs] = useState<string>(() =>
    formatPrettySpecsJson(product?.specs_json)
  );

  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [duplicateCombo, setDuplicateCombo] = useState(false);
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const clearFieldError = (field: keyof FieldErrors) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
    if (duplicateCombo && (field === 'brand' || field === 'model' || field === 'color')) {
      setDuplicateCombo(false);
    }
    if (serverError) {
      setServerError('');
    }
  };

  const handleModeSwitch = (targetMode: SpecsMode) => {
    if (targetMode === specsMode || isSubmitting) return;

    if (targetMode === 'raw') {
      const json = entriesToSpecsJson(specEntries);
      setRawSpecs(formatPrettySpecsJson(json));
      clearFieldError('specs_json');
      setSpecsMode('raw');
      return;
    }

    const parsed = validateRawSpecsJson(rawSpecs);
    if (!parsed.ok) {
      setFieldErrors((prev) => ({ ...prev, specs_json: parsed.error }));
      return;
    }

    setSpecEntries(parsed.entries);
    clearFieldError('specs_json');
    setSpecsMode('structured');
  };

  const handleAddSpecRow = () => {
    setSpecEntries((prev) => [...prev, createSpecEntry()]);
  };

  const handleUpdateSpecRow = (id: string, field: 'key' | 'value', val: string) => {
    setSpecEntries((prev) =>
      prev.map((entry) => (entry.id === id ? { ...entry, [field]: val } : entry))
    );
    clearFieldError('specs_json');
  };

  const handleRemoveSpecRow = (id: string) => {
    setSpecEntries((prev) => prev.filter((entry) => entry.id !== id));
    clearFieldError('specs_json');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const errors: FieldErrors = {};
    if (!name.trim()) errors.name = 'وارد کردن نام کالا الزامی است.';
    if (!brand.trim()) errors.brand = 'وارد کردن برند الزامی است.';
    if (!model.trim()) errors.model = 'وارد کردن مدل الزامی است.';
    if (!color.trim()) errors.color = 'وارد کردن رنگ الزامی است.';

    const parsedCategoryId = Number(categoryId);
    if (!categoryId || !Number.isInteger(parsedCategoryId) || parsedCategoryId <= 0) {
      errors.category_id = 'انتخاب دسته‌بندی الزامی است.';
    }

    let specsJson = '{}';
    if (specsMode === 'raw') {
      const parsed = validateRawSpecsJson(rawSpecs);
      if (!parsed.ok) {
        errors.specs_json = parsed.error;
      } else {
        specsJson = parsed.json;
      }
    } else {
      specsJson = entriesToSpecsJson(specEntries);
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setServerError('');
      return;
    }

    const payload: ProductPayload = {
      name: name.trim(),
      brand: brand.trim(),
      model: model.trim(),
      color: color.trim(),
      category_id: parsedCategoryId,
      specs_json: specsJson,
    };

    setIsSubmitting(true);
    setServerError('');
    setDuplicateCombo(false);

    try {
      const result =
        mode === 'edit' && product
          ? await updateProduct(product.id, payload)
          : await createProduct(payload);
      onSuccess(result.message);
    } catch (err) {
      if (err instanceof ApiError) {
        setServerError(err.message);
        if (err.status === 409) {
          setDuplicateCombo(true);
        }
      } else if (err instanceof Error) {
        setServerError(err.message);
      } else {
        setServerError('ثبت اطلاعات کالا با خطا مواجه شد.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const modalTitle =
    mode === 'edit' ? 'ویرایش اطلاعات کالا' : 'افزودن کالای جدید به کاتالوگ';

  return (
    <Modal
      isOpen
      title={modalTitle}
      onClose={onClose}
      closeDisabled={isSubmitting}
      footer={
        <div className="kube-modal__actions">
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
            disabled={isSubmitting}
          >
            انصراف
          </Button>
          <Button
            type="submit"
            form={formId}
            variant="primary"
            isLoading={isSubmitting}
            loadingText={mode === 'edit' ? 'در حال ذخیره...' : 'در حال ثبت...'}
          >
            {mode === 'edit' ? 'ذخیره تغییرات' : 'ثبت کالا'}
          </Button>
        </div>
      }
    >
      <form
        id={formId}
        className="kube-form"
        onSubmit={(e) => void handleSubmit(e)}
        noValidate
      >
        {serverError && <ApiAlert tone="error" message={serverError} />}

        <InputField
          id={`${formId}-name`}
          label="نام کالا *"
          type="text"
          placeholder="مثلاً: یخچال سایدبای‌ساید اسنوا"
          value={name}
          disabled={isSubmitting}
          error={fieldErrors.name}
          onChange={(e) => {
            setName(e.target.value);
            clearFieldError('name');
          }}
        />

        <SelectField
          id={`${formId}-category`}
          label="دسته‌بندی *"
          value={categoryId}
          disabled={isSubmitting}
          error={fieldErrors.category_id}
          onChange={(e) => {
            setCategoryId(e.target.value);
            clearFieldError('category_id');
          }}
        >
          <option value="">یک دسته‌بندی انتخاب کنید</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.title}
            </option>
          ))}
        </SelectField>

        <div className="kube-form-grid">
          <InputField
            id={`${formId}-brand`}
            label="برند *"
            type="text"
            placeholder="مثلاً: اسنوا"
            value={brand}
            disabled={isSubmitting}
            error={
              fieldErrors.brand ||
              (duplicateCombo ? 'ترکیب برند، مدل و رنگ تکراری است.' : undefined)
            }
            onChange={(e) => {
              setBrand(e.target.value);
              clearFieldError('brand');
            }}
          />

          <InputField
            id={`${formId}-model`}
            label="مدل *"
            type="text"
            placeholder="SN8-2026"
            isMono
            value={model}
            disabled={isSubmitting}
            error={
              fieldErrors.model ||
              (duplicateCombo ? 'مدل واردشده با همین برند و رنگ ثبت شده است.' : undefined)
            }
            onChange={(e) => {
              setModel(e.target.value);
              clearFieldError('model');
            }}
          />
        </div>

        <InputField
          id={`${formId}-color`}
          label="رنگ *"
          type="text"
          placeholder="مثلاً: نقره‌ای تیتانیوم"
          value={color}
          disabled={isSubmitting}
          error={
            fieldErrors.color ||
            (duplicateCombo ? 'رنگ واردشده با همین برند و مدل ثبت شده است.' : undefined)
          }
          onChange={(e) => {
            setColor(e.target.value);
            clearFieldError('color');
          }}
        />

        <div className="kube-specs-section">
          <div className="kube-specs-section__header">
            <span className="kube-field__label">مشخصات فنی (اختیاری)</span>
            <div className="kube-segmented" role="group" aria-label="نحوه ورود مشخصات فنی">
              <button
                type="button"
                className={
                  specsMode === 'structured'
                    ? 'kube-segmented__btn kube-segmented__btn--active'
                    : 'kube-segmented__btn'
                }
                disabled={isSubmitting}
                onClick={() => handleModeSwitch('structured')}
              >
                ساختاریافته
              </button>
              <button
                type="button"
                className={
                  specsMode === 'raw'
                    ? 'kube-segmented__btn kube-segmented__btn--active'
                    : 'kube-segmented__btn'
                }
                disabled={isSubmitting}
                onClick={() => handleModeSwitch('raw')}
              >
                JSON خام
              </button>
            </div>
          </div>

          {specsMode === 'structured' ? (
            <div className="kube-specs-rows">
              {specEntries.length === 0 ? (
                <p className="kube-field__helper">
                  در صورت نیاز می‌توانید مشخصاتی مانند ظرفیت، رده انرژی یا گارانتی را اضافه کنید.
                </p>
              ) : (
                specEntries.map((entry, index) => (
                  <div key={entry.id} className="kube-spec-row">
                    <input
                      type="text"
                      className="kube-field__input"
                      placeholder="ویژگی (مثلاً ظرفیت)"
                      aria-label={`نام مشخصه ${index + 1}`}
                      value={entry.key}
                      disabled={isSubmitting}
                      onChange={(e) =>
                        handleUpdateSpecRow(entry.id, 'key', e.target.value)
                      }
                    />
                    <input
                      type="text"
                      className="kube-field__input"
                      placeholder="مقدار (مثلاً ۲۷ فوت)"
                      aria-label={`مقدار مشخصه ${index + 1}`}
                      value={entry.value}
                      disabled={isSubmitting}
                      onChange={(e) =>
                        handleUpdateSpecRow(entry.id, 'value', e.target.value)
                      }
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      disabled={isSubmitting}
                      onClick={() => handleRemoveSpecRow(entry.id)}
                      aria-label={`حذف مشخصه ${index + 1}`}
                      title="حذف مشخصه"
                    >
                      <Trash2 size={18} aria-hidden="true" />
                    </Button>
                  </div>
                ))
              )}

              <Button
                type="button"
                variant="secondary"
                disabled={isSubmitting}
                onClick={handleAddSpecRow}
              >
                <Plus size={18} aria-hidden="true" />
                <span>افزودن مشخصه فنی</span>
              </Button>
            </div>
          ) : (
            <div className="kube-field">
              <label htmlFor={specsRawId} className="kube-field__helper">
                آبجکت JSON معتبر (مثال: {'{"capacity": "27ft", "energy": "A+"}'})
              </label>
              <textarea
                id={specsRawId}
                rows={4}
                className={
                  fieldErrors.specs_json
                    ? 'kube-field__input kube-field__textarea mono-ltr kube-field__input--error'
                    : 'kube-field__input kube-field__textarea mono-ltr'
                }
                aria-invalid={Boolean(fieldErrors.specs_json)}
                value={rawSpecs}
                disabled={isSubmitting}
                onChange={(e) => {
                  setRawSpecs(e.target.value);
                  clearFieldError('specs_json');
                }}
              />
            </div>
          )}

          {fieldErrors.specs_json && (
            <span className="kube-field__error" role="alert">
              {fieldErrors.specs_json}
            </span>
          )}
        </div>
      </form>
    </Modal>
  );
}
