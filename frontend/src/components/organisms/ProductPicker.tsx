import { useEffect, useId, useState } from 'react';
import { AlertCircle, Check, Package, RotateCcw, Search, X } from 'lucide-react';
import { ApiError } from '../../services/api/apiClient';
import { fetchProducts } from '../../services/api/catalogApi';
import type { Product } from '../../services/api/catalogApi';
import { Badge } from '../atoms/Badge';
import { Button } from '../atoms/Button';
import { ApiAlert } from '../molecules/ApiAlert';

const SEARCH_DEBOUNCE_MS = 250;

interface ProductPickerProps {
  selectedProduct: Product | null;
  onSelect: (product: Product) => void;
  onClearSelection: () => void;
  disabled?: boolean;
  error?: string;
  reloadVersion?: number;
}

export function ProductPicker({
  selectedProduct,
  onSelect,
  onClearSelection,
  disabled = false,
  error,
  reloadVersion = 0,
}: ProductPickerProps) {
  const inputId = useId();
  const listboxId = useId();

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [isChanging, setIsChanging] = useState(!selectedProduct);

  const queryKey = `${debouncedSearch}::${reloadVersion}`;
  const [completedQueryKey, setCompletedQueryKey] = useState('');
  const [loadError, setLoadError] = useState<{ key: string; message: string } | null>(
    null
  );
  const [retryCount, setRetryCount] = useState(0);
  const effectiveKey = `${queryKey}::${retryCount}`;

  useEffect(() => {
    const timerId = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(timerId);
  }, [searchInput]);

  useEffect(() => {
    let cancelled = false;
    const currentKey = effectiveKey;

    fetchProducts({ search: debouncedSearch })
      .then((data) => {
        if (cancelled) return;
        setProducts(data);
        setLoadError(null);
        setCompletedQueryKey(currentKey);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const message =
          err instanceof ApiError
            ? err.message
            : 'دریافت لیست کالاهای کاتالوگ ناموفق بود.';
        setLoadError({ key: currentKey, message });
        setCompletedQueryKey(currentKey);
      });

    return () => {
      cancelled = true;
    };
  }, [effectiveKey, debouncedSearch]);

  const isLoading = completedQueryKey !== effectiveKey;
  const isDebouncing = searchInput.trim() !== debouncedSearch;
  const activeError = loadError?.key === effectiveKey ? loadError.message : '';
  const showList = !selectedProduct || isChanging;

  const handleChooseProduct = (product: Product) => {
    if (disabled) return;
    onSelect(product);
    setIsChanging(false);
    setSearchInput('');
    setDebouncedSearch('');
  };

  const handleStartChange = () => {
    if (disabled) return;
    setIsChanging(true);
  };

  return (
    <div className="kube-field">
      <div className="kube-picker__label-row">
        {showList ? (
          <label htmlFor={inputId} className="kube-field__label">
            انتخاب کالا از کاتالوگ *
          </label>
        ) : (
          <span className="kube-field__label">انتخاب کالا از کاتالوگ *</span>
        )}
        {selectedProduct && !showList && (
          <Button
            type="button"
            variant="secondary"
            disabled={disabled}
            onClick={handleStartChange}
            className="kube-picker__change-btn"
          >
            تغییر کالا
          </Button>
        )}
      </div>

      {selectedProduct && !showList && (
        <div className="kube-picker-selected" data-testid="selected-product-card">
          <div className="kube-picker-selected__main">
            <div className="kube-picker-selected__icon" aria-hidden="true">
              <Check size={20} />
            </div>
            <div className="kube-picker-selected__text">
              <div className="kube-picker-selected__name">{selectedProduct.name}</div>
              <div className="kube-picker-selected__meta">
                <span>{selectedProduct.brand}</span>
                <span aria-hidden="true">·</span>
                <span className="mono-14">{selectedProduct.model}</span>
                <span aria-hidden="true">·</span>
                <span>{selectedProduct.color}</span>
              </div>
            </div>
          </div>
          <Badge tone={selectedProduct.stock_count > 0 ? 'success' : 'neutral'}>
            <span>موجودی فعلی:</span>
            <span className="mono-ltr">{selectedProduct.stock_count}</span>
          </Badge>
        </div>
      )}

      {showList && (
        <div className={error ? 'kube-picker kube-picker--error' : 'kube-picker'}>
          <div className="kube-search-field">
            <Search size={18} className="kube-search-field__icon" aria-hidden="true" />
            <input
              id={inputId}
              type="search"
              className="kube-field__input kube-search-field__input"
              placeholder="جستجوی نام، برند، مدل یا رنگ کالا..."
              aria-label="جستجوی کالا از کاتالوگ"
              aria-controls={listboxId}
              aria-invalid={Boolean(error)}
              value={searchInput}
              disabled={disabled}
              onChange={(e) => setSearchInput(e.target.value)}
            />
            {searchInput && (
              <button
                type="button"
                className="kube-search-field__clear"
                onClick={() => {
                  setSearchInput('');
                  setDebouncedSearch('');
                }}
                disabled={disabled}
                aria-label="پاک کردن عبارت جستجوی کالا"
              >
                <X size={18} aria-hidden="true" />
              </button>
            )}
          </div>

          {selectedProduct && isChanging && (
            <div className="kube-picker__cancel-row">
              <Button
                type="button"
                variant="ghost"
                disabled={disabled}
                onClick={() => setIsChanging(false)}
              >
                نگه‌داشتن انتخاب فعلی ({selectedProduct.model})
              </Button>
              <Button
                type="button"
                variant="ghost"
                disabled={disabled}
                onClick={() => {
                  onClearSelection();
                  setIsChanging(true);
                }}
              >
                پاک کردن انتخاب
              </Button>
            </div>
          )}

          {activeError ? (
            <div className="kube-picker__error-box">
              <ApiAlert tone="error" message={activeError} />
              <Button
                type="button"
                variant="secondary"
                disabled={disabled}
                onClick={() => setRetryCount((c) => c + 1)}
              >
                <RotateCcw size={18} aria-hidden="true" />
                <span>تلاش مجدد</span>
              </Button>
            </div>
          ) : isLoading || isDebouncing ? (
            <div className="kube-picker__loading" role="status" aria-label="در حال دریافت کاتالوگ">
              <div className="kube-skeleton kube-skeleton--picker-item" />
              <div className="kube-skeleton kube-skeleton--picker-item" />
              <div className="kube-skeleton kube-skeleton--picker-item" />
            </div>
          ) : products.length === 0 ? (
            <div className="kube-picker__empty">
              <Package size={24} aria-hidden="true" />
              <span>
                {debouncedSearch
                  ? 'کالایی مطابق با عبارت جستجو پیدا نشد.'
                  : 'هنوز کالایی در کاتالوگ ثبت نشده است. ابتدا مدیر انبار باید کالا را ثبت کند.'}
              </span>
            </div>
          ) : (
            <div
              id={listboxId}
              className="kube-picker__list"
              role="listbox"
              aria-label="لیست کالاهای کاتالوگ"
            >
              {products.map((product) => {
                const isSelected = selectedProduct?.id === product.id;
                return (
                  <button
                    key={product.id}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    disabled={disabled}
                    className={
                      isSelected
                        ? 'kube-picker__option kube-picker__option--selected'
                        : 'kube-picker__option'
                    }
                    onClick={() => handleChooseProduct(product)}
                  >
                    <div className="kube-picker__option-main">
                      <span className="kube-picker__option-name">{product.name}</span>
                      <span className="kube-picker__option-meta">
                        <span>{product.brand}</span>
                        <span aria-hidden="true">·</span>
                        <span className="mono-14">{product.model}</span>
                        <span aria-hidden="true">·</span>
                        <span>{product.color}</span>
                      </span>
                    </div>
                    <Badge tone={product.stock_count > 0 ? 'success' : 'neutral'}>
                      <span>موجودی:</span>
                      <span className="mono-ltr">{product.stock_count}</span>
                    </Badge>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {error && (
        <span className="kube-field__error" role="alert">
          <AlertCircle size={16} aria-hidden="true" />
          <span>{error}</span>
        </span>
      )}
    </div>
  );
}
