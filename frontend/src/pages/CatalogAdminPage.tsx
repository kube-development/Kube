import { useEffect, useState } from 'react';
import { ChevronDown, Package, Pencil, Plus, RotateCcw, Search, Trash2, X } from 'lucide-react';
import { ApiError } from '../services/api/apiClient';
import { fetchCategories, fetchProducts } from '../services/api/catalogApi';
import type { Category, Product } from '../services/api/catalogApi';
import { isLatinSpecPair, specsToDisplayList } from '../utils/specs';
import { Badge } from '../components/atoms/Badge';
import { Button } from '../components/atoms/Button';
import { ApiAlert } from '../components/molecules/ApiAlert';
import { CatalogSkeleton } from '../components/molecules/CatalogSkeleton';
import { EmptyState } from '../components/molecules/EmptyState';
import { DeleteProductModal } from '../components/organisms/DeleteProductModal';
import { ProductFormModal } from '../components/organisms/ProductFormModal';

const SEARCH_DEBOUNCE_MS = 250;

export function CatalogAdminPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | ''>('');
  const [reloadVersion, setReloadVersion] = useState(0);
  const [categoriesVersion, setCategoriesVersion] = useState(0);

  const queryKey = `${debouncedSearch}::${selectedCategoryId}::${reloadVersion}`;
  const [completedQueryKey, setCompletedQueryKey] = useState('');
  const [productsError, setProductsError] = useState<{
    key: string;
    message: string;
    forbidden: boolean;
  } | null>(null);
  const [categoriesError, setCategoriesError] = useState<{
    message: string;
    forbidden: boolean;
  } | null>(null);
  const [successMessage, setSuccessMessage] = useState('');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);

  useEffect(() => {
    const timerId = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(timerId);
  }, [searchInput]);

  useEffect(() => {
    let cancelled = false;
    fetchCategories()
      .then((data) => {
        if (cancelled) return;
        setCategories(data);
        setCategoriesError(null);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        if (err instanceof ApiError) {
          setCategoriesError({ message: err.message, forbidden: err.status === 403 });
        } else {
          setCategoriesError({
            message: 'دریافت لیست دسته‌بندی‌ها ناموفق بود.',
            forbidden: false,
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [categoriesVersion]);

  useEffect(() => {
    let cancelled = false;
    const currentKey = queryKey;

    fetchProducts({ search: debouncedSearch, categoryId: selectedCategoryId })
      .then((data) => {
        if (cancelled) return;
        setProducts(data);
        setProductsError(null);
        setCompletedQueryKey(currentKey);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        if (err instanceof ApiError) {
          setProductsError({
            key: currentKey,
            message: err.message,
            forbidden: err.status === 403,
          });
        } else {
          setProductsError({
            key: currentKey,
            message: 'دریافت لیست کالاها با خطا مواجه شد.',
            forbidden: false,
          });
        }
        setCompletedQueryKey(currentKey);
      });

    return () => {
      cancelled = true;
    };
  }, [queryKey, debouncedSearch, selectedCategoryId]);

  const isLoading = completedQueryKey !== queryKey;
  const activeProductError = productsError?.key === queryKey ? productsError : null;
  const isForbidden = Boolean(activeProductError?.forbidden || categoriesError?.forbidden);
  const loadError = activeProductError?.message || categoriesError?.message || '';
  const hasActiveFilters = Boolean(searchInput.trim() || selectedCategoryId !== '');

  const handleOpenCreate = () => {
    setSuccessMessage('');
    setEditingProduct(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (product: Product) => {
    setSuccessMessage('');
    setEditingProduct(product);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingProduct(null);
  };

  const handleFormSuccess = (message: string) => {
    setIsFormOpen(false);
    setEditingProduct(null);
    setSuccessMessage(message);
    setReloadVersion((v) => v + 1);
  };

  const handleDeleted = (message: string) => {
    setDeletingProduct(null);
    setSuccessMessage(message);
    setReloadVersion((v) => v + 1);
  };

  const handleClearFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setSelectedCategoryId('');
  };

  const handleRetry = () => {
    if (categories.length === 0 || categoriesError) {
      setCategoriesVersion((v) => v + 1);
    }
    setReloadVersion((v) => v + 1);
  };

  return (
    <div className="kube-catalog-page">
      <section className="kube-card kube-catalog-toolbar" aria-label="جستجو و فیلتر کاتالوگ">
        <div className="kube-catalog-toolbar__top">
          <div className="kube-catalog-toolbar__heading">
            <h1 className="kube-card__title">مدیریت کاتالوگ لوازم خانگی</h1>
            <Badge tone="neutral">
              {isLoading ? 'در حال دریافت...' : `${products.length} کالا`}
            </Badge>
          </div>
          <Button
            type="button"
            variant="primary"
            className="kube-catalog-toolbar__cta"
            onClick={handleOpenCreate}
            disabled={isForbidden}
          >
            <Plus size={20} aria-hidden="true" />
            <span>افزودن کالای جدید</span>
          </Button>
        </div>

        <div className="kube-catalog-filters">
          <div className="kube-search-field">
            <Search size={18} className="kube-search-field__icon" aria-hidden="true" />
            <input
              id="catalog-search"
              type="search"
              className="kube-field__input kube-search-field__input"
              placeholder="جستجو بر اساس نام، برند، مدل یا رنگ..."
              aria-label="جستجو در کاتالوگ کالاها"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
            {searchInput && (
              <button
                type="button"
                className="kube-search-field__clear"
                onClick={() => setSearchInput('')}
                aria-label="پاک کردن عبارت جستجو"
              >
                <X size={18} aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="kube-select-wrap kube-catalog-filters__category">
            <select
              id="catalog-category-filter"
              className="kube-field__input kube-field__select"
              aria-label="فیلتر بر اساس دسته‌بندی"
              value={selectedCategoryId}
              onChange={(e) => {
                const raw = e.target.value;
                setSelectedCategoryId(raw ? Number(raw) : '');
              }}
            >
              <option value="">همه دسته‌بندی‌ها</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.title}
                </option>
              ))}
            </select>
            <ChevronDown size={18} className="kube-select-wrap__icon" aria-hidden="true" />
          </div>

          {hasActiveFilters && (
            <Button type="button" variant="secondary" onClick={handleClearFilters}>
              <RotateCcw size={18} aria-hidden="true" />
              <span>حذف فیلترها</span>
            </Button>
          )}
        </div>
      </section>

      {successMessage && (
        <ApiAlert
          tone="success"
          message={successMessage}
          onClose={() => setSuccessMessage('')}
        />
      )}

      {loadError && (
        <div className="kube-catalog-error">
          <ApiAlert
            tone="error"
            message={
              isForbidden
                ? `خطای ۴۰۳ — ${loadError}`
                : loadError
            }
          />
          {!isForbidden && (
            <Button type="button" variant="secondary" onClick={handleRetry}>
              <RotateCcw size={18} aria-hidden="true" />
              <span>تلاش مجدد</span>
            </Button>
          )}
        </div>
      )}

      {isLoading ? (
        <CatalogSkeleton />
      ) : !loadError && products.length === 0 ? (
        <section className="kube-card">
          <EmptyState
            icon={<Package size={28} />}
            title={
              hasActiveFilters
                ? 'کالایی مطابق با فیلترهای شما یافت نشد'
                : 'هنوز کالایی در کاتالوگ ثبت نشده است'
            }
            description={
              hasActiveFilters
                ? 'عبارت جستجو یا دسته‌بندی انتخاب‌شده را تغییر دهید تا سایر اقلام نمایش داده شوند.'
                : 'با ثبت اولین کالا (مانند یخچال سایدبای‌ساید اسنوا مدل SN8-2026)، کاتالوگ انبار را آماده ثبت ورود و خروج کنید.'
            }
            action={
              hasActiveFilters ? (
                <Button type="button" variant="secondary" onClick={handleClearFilters}>
                  <RotateCcw size={18} aria-hidden="true" />
                  <span>نمایش همه کالاها</span>
                </Button>
              ) : (
                <Button type="button" variant="primary" onClick={handleOpenCreate}>
                  <Plus size={20} aria-hidden="true" />
                  <span>افزودن اولین کالا</span>
                </Button>
              )
            }
          />
        </section>
      ) : !loadError ? (
        <>
          {/* Mobile Cards (< 1024px) */}
          <div className="kube-catalog-cards" aria-label="لیست کالاها (نمای موبایل)">
            {products.map((product) => {
              const specs = specsToDisplayList(product.specs_json);
              return (
                <article key={product.id} className="kube-card kube-product-card">
                  <div className="kube-product-card__header">
                    <div className="kube-product-card__title-group">
                      <h2 className="kube-product-card__title">{product.name}</h2>
                      <span className="kube-product-card__category">
                        {product.category_title}
                      </span>
                    </div>
                    <Badge tone={product.stock_count > 0 ? 'success' : 'neutral'}>
                      <span>موجودی:</span>
                      <span className="mono-ltr">{product.stock_count}</span>
                    </Badge>
                  </div>

                  <dl className="kube-product-card__meta">
                    <div className="kube-product-card__meta-item">
                      <dt>برند</dt>
                      <dd>{product.brand}</dd>
                    </div>
                    <div className="kube-product-card__meta-item">
                      <dt>مدل</dt>
                      <dd className="mono-14">{product.model}</dd>
                    </div>
                    <div className="kube-product-card__meta-item">
                      <dt>رنگ</dt>
                      <dd>{product.color}</dd>
                    </div>
                  </dl>

                  {specs.length > 0 && (
                    <div className="kube-specs-chips">
                      {specs.map((spec) => {
                        const isLatin = isLatinSpecPair(spec.key, spec.value);
                        return (
                          <span
                            key={spec.key}
                            className={isLatin ? 'kube-spec-chip kube-spec-chip--ltr' : 'kube-spec-chip'}
                            dir={isLatin ? 'ltr' : 'rtl'}
                          >
                            <bdi dir="auto">{spec.key}</bdi>
                            <span>: </span>
                            <bdi dir="auto">{spec.value}</bdi>
                          </span>
                        );
                      })}
                    </div>
                  )}

                  <div className="kube-product-card__actions">
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => handleOpenEdit(product)}
                    >
                      <Pencil size={18} aria-hidden="true" />
                      <span>ویرایش</span>
                    </Button>
                    <Button
                      type="button"
                      variant="danger"
                      onClick={() => setDeletingProduct(product)}
                    >
                      <Trash2 size={18} aria-hidden="true" />
                      <span>حذف</span>
                    </Button>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Desktop Table (>= 1024px) */}
          <div className="kube-card kube-catalog-table-card">
            <div className="kube-table-wrap">
              <table className="kube-table">
                <thead>
                  <tr>
                    <th scope="col">نام کالا</th>
                    <th scope="col">دسته‌بندی</th>
                    <th scope="col">برند</th>
                    <th scope="col">مدل</th>
                    <th scope="col">رنگ</th>
                    <th scope="col">موجودی</th>
                    <th scope="col" className="kube-table__col-actions">
                      عملیات
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => {
                    const specs = specsToDisplayList(product.specs_json);
                    return (
                      <tr key={product.id}>
                        <td>
                          <div className="kube-table__product-name">{product.name}</div>
                          {specs.length > 0 && (
                            <div className="kube-specs-chips kube-specs-chips--compact">
                              {specs.map((spec) => {
                                const isLatin = isLatinSpecPair(spec.key, spec.value);
                                return (
                                  <span
                                    key={spec.key}
                                    className={isLatin ? 'kube-spec-chip kube-spec-chip--ltr' : 'kube-spec-chip'}
                                    dir={isLatin ? 'ltr' : 'rtl'}
                                  >
                                    <bdi dir="auto">{spec.key}</bdi>
                                    <span>: </span>
                                    <bdi dir="auto">{spec.value}</bdi>
                                  </span>
                                );
                              })}
                            </div>
                          )}
                        </td>
                        <td>
                          <Badge tone="neutral">{product.category_title}</Badge>
                        </td>
                        <td>{product.brand}</td>
                        <td>
                          <span className="mono-14">{product.model}</span>
                        </td>
                        <td>{product.color}</td>
                        <td>
                          <Badge tone={product.stock_count > 0 ? 'success' : 'neutral'}>
                            <span className="mono-ltr">{product.stock_count}</span>
                            <span>عدد</span>
                          </Badge>
                        </td>
                        <td>
                          <div className="kube-table__actions">
                            <Button
                              type="button"
                              variant="secondary"
                              onClick={() => handleOpenEdit(product)}
                              aria-label={`ویرایش ${product.name}`}
                            >
                              <Pencil size={18} aria-hidden="true" />
                              <span>ویرایش</span>
                            </Button>
                            <Button
                              type="button"
                              variant="danger"
                              onClick={() => setDeletingProduct(product)}
                              aria-label={`حذف ${product.name}`}
                            >
                              <Trash2 size={18} aria-hidden="true" />
                              <span>حذف</span>
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : null}

      {isFormOpen && (
        <ProductFormModal
          key={editingProduct ? `edit-${editingProduct.id}` : 'create'}
          mode={editingProduct ? 'edit' : 'create'}
          product={editingProduct ?? undefined}
          categories={categories}
          onClose={handleCloseForm}
          onSuccess={handleFormSuccess}
        />
      )}

      {deletingProduct && (
        <DeleteProductModal
          key={deletingProduct.id}
          product={deletingProduct}
          onClose={() => setDeletingProduct(null)}
          onDeleted={handleDeleted}
        />
      )}
    </div>
  );
}
