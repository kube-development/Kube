import { useEffect, useState } from 'react';
import { ChevronDown, Clock, LayoutGrid, Package, RotateCcw, Search, X } from 'lucide-react';
import { ApiError } from '../services/api/apiClient';
import { fetchCategories } from '../services/api/catalogApi';
import type { Category } from '../services/api/catalogApi';
import {
  fetchInventoryItems,
  fetchInventorySummary,
  fetchTransactionLogs,
} from '../services/api/inventoryApi';
import type {
  InventorySummaryItem,
  ItemStatus,
  PaginationMeta,
  PhysicalInventoryItem,
  TransactionLogItem,
  TransactionType,
} from '../services/api/inventoryApi';
import { Button } from '../components/atoms/Button';
import { ApiAlert } from '../components/molecules/ApiAlert';
import { EmptyState } from '../components/molecules/EmptyState';
import { InventorySkeleton } from '../components/molecules/InventorySkeleton';
import { Pagination } from '../components/molecules/Pagination';
import {
  InventorySummaryView,
  PhysicalItemsView,
  TransactionLogsView,
} from '../components/organisms/InventoryViews';

export type InventoryTab = 'summary' | 'items' | 'transactions';

const SEARCH_DEBOUNCE_MS = 250;
const DEFAULT_LIMIT = 20;

const INITIAL_PAGINATION: PaginationMeta = {
  total: 0,
  page: 1,
  limit: DEFAULT_LIMIT,
  totalPages: 1,
};

interface InventoryLogsPageProps {
  defaultTab?: InventoryTab;
}

export function InventoryLogsPage({ defaultTab = 'summary' }: InventoryLogsPageProps) {
  const [activeTab, setActiveTab] = useState<InventoryTab>(defaultTab);
  const [categories, setCategories] = useState<Category[]>([]);

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [categoryId, setCategoryId] = useState<number | ''>('');
  const [itemStatus, setItemStatus] = useState<ItemStatus | ''>('');
  const [txType, setTxType] = useState<TransactionType | ''>('');

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(DEFAULT_LIMIT);
  const [reloadVersion, setReloadVersion] = useState(0);

  const [summaryRows, setSummaryRows] = useState<InventorySummaryItem[]>([]);
  const [physicalItems, setPhysicalItems] = useState<PhysicalInventoryItem[]>([]);
  const [transactions, setTransactions] = useState<TransactionLogItem[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>(INITIAL_PAGINATION);

  const queryKey = `${activeTab}::${debouncedSearch}::${categoryId}::${itemStatus}::${txType}::${page}::${limit}::${reloadVersion}`;
  const [completedQueryKey, setCompletedQueryKey] = useState('');
  const [loadError, setLoadError] = useState<{ key: string; message: string } | null>(null);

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
        if (!cancelled) setCategories(data);
      })
      .catch(() => {
        // دسته‌بندی صرفاً برای فیلتر تب موجودی است؛ عدم دریافت آن نباید صفحه اصلی را مسدود کند
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    const currentKey = queryKey;

    const handleError = (err: unknown) => {
      if (cancelled) return;
      const message =
        err instanceof ApiError
          ? err.message
          : 'دریافت اطلاعات موجودی و تراکنش‌ها با خطا مواجه شد.';
      setLoadError({ key: currentKey, message });
      setCompletedQueryKey(currentKey);
    };

    if (activeTab === 'summary') {
      fetchInventorySummary({ search: debouncedSearch, categoryId, page, limit })
        .then((res) => {
          if (cancelled) return;
          setSummaryRows(res.data);
          setPagination(res.pagination);
          setLoadError(null);
          setCompletedQueryKey(currentKey);
        })
        .catch(handleError);
    } else if (activeTab === 'items') {
      fetchInventoryItems({ search: debouncedSearch, status: itemStatus, page, limit })
        .then((res) => {
          if (cancelled) return;
          setPhysicalItems(res.data);
          setPagination(res.pagination);
          setLoadError(null);
          setCompletedQueryKey(currentKey);
        })
        .catch(handleError);
    } else {
      fetchTransactionLogs({ search: debouncedSearch, type: txType, page, limit })
        .then((res) => {
          if (cancelled) return;
          setTransactions(res.data);
          setPagination(res.pagination);
          setLoadError(null);
          setCompletedQueryKey(currentKey);
        })
        .catch(handleError);
    }

    return () => {
      cancelled = true;
    };
  }, [queryKey, activeTab, debouncedSearch, categoryId, itemStatus, txType, page, limit]);

  const isLoading = completedQueryKey !== queryKey;
  const isDebouncing = searchInput.trim() !== debouncedSearch;
  const showLoading = isLoading || isDebouncing;
  const activeError = loadError?.key === queryKey ? loadError.message : '';

  const currentRowCount =
    activeTab === 'summary'
      ? summaryRows.length
      : activeTab === 'items'
        ? physicalItems.length
        : transactions.length;

  const hasActiveFilterForTab =
    Boolean(debouncedSearch || searchInput.trim()) ||
    (activeTab === 'summary' && categoryId !== '') ||
    (activeTab === 'items' && itemStatus !== '') ||
    (activeTab === 'transactions' && txType !== '');

  const handleTabChange = (nextTab: InventoryTab) => {
    if (nextTab === activeTab) return;
    setActiveTab(nextTab);
    setPage(1);
  };

  const handleClearSearch = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setPage(1);
  };

  const handleClearAllFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    if (activeTab === 'summary') setCategoryId('');
    if (activeTab === 'items') setItemStatus('');
    if (activeTab === 'transactions') setTxType('');
    setPage(1);
  };

  const handleLimitChange = (nextLimit: number) => {
    setLimit(nextLimit);
    setPage(1);
  };

  const emptyCopy = hasActiveFilterForTab
    ? {
        title: 'نتیجه‌ای مطابق با جستجو یا فیلتر شما یافت نشد',
        description:
          'کد رهگیری، شماره سریال، شماره سند یا فیلتر انتخاب‌شده را تغییر دهید تا سایر رکوردها نمایش داده شوند.',
      }
    : activeTab === 'summary'
      ? {
          title: 'هنوز کالایی در موجودی ثبت نشده است',
          description:
            'پس از ثبت کالا در کاتالوگ (مانند یخچال سایدبای‌ساید اسنوا مدل SN8-2026)، خلاصه موجودی آن اینجا نمایش داده می‌شود.',
        }
      : activeTab === 'items'
        ? {
            title: 'هنوز قلم فیزیکی در انبار ثبت نشده است',
            description:
              'با ثبت بارنامه ورود کالا در بخش «ثبت ورود کالا»، هر دستگاه با کد رهگیری و سریال یکتا اینجا ظاهر می‌شود.',
          }
        : {
            title: 'هنوز تراکنش ورود یا خروجی ثبت نشده است',
            description:
              'لاگ تاریخ و ساعت دقیق همه ورودها (بارنامه) و خروج‌ها (حواله) در این بخش نمایش داده می‌شود.',
          };

  return (
    <div className="kube-inv-page">
      <section className="kube-card kube-inv-toolbar" aria-label="تب‌ها و جستجوی موجودی و تاریخچه">
        <div className="kube-tabs" role="tablist" aria-label="بخش‌های موجودی و گزارش">
          <button
            type="button"
            role="tab"
            id="tab-summary"
            aria-selected={activeTab === 'summary'}
            aria-controls="panel-inventory"
            className={activeTab === 'summary' ? 'kube-tab kube-tab--active' : 'kube-tab'}
            onClick={() => handleTabChange('summary')}
          >
            <LayoutGrid size={18} aria-hidden="true" />
            <span>موجودی لحظه‌ای</span>
          </button>

          <button
            type="button"
            role="tab"
            id="tab-items"
            aria-selected={activeTab === 'items'}
            aria-controls="panel-inventory"
            className={activeTab === 'items' ? 'kube-tab kube-tab--active' : 'kube-tab'}
            onClick={() => handleTabChange('items')}
          >
            <Package size={18} aria-hidden="true" />
            <span>اقلام فیزیکی انبار</span>
          </button>

          <button
            type="button"
            role="tab"
            id="tab-transactions"
            aria-selected={activeTab === 'transactions'}
            aria-controls="panel-inventory"
            className={activeTab === 'transactions' ? 'kube-tab kube-tab--active' : 'kube-tab'}
            onClick={() => handleTabChange('transactions')}
          >
            <Clock size={18} aria-hidden="true" />
            <span>تاریخچه ورود و خروج</span>
          </button>
        </div>

        <div className="kube-catalog-filters">
          <div className="kube-search-field">
            <Search size={18} className="kube-search-field__icon" aria-hidden="true" />
            <input
              id="inventory-search"
              type="search"
              className="kube-field__input kube-search-field__input"
              placeholder="جستجو بر اساس کد رهگیری، سریال، شماره سند، نام، برند، مدل یا رنگ..."
              aria-label="جستجوی موجودی، اقلام فیزیکی و تاریخچه تراکنش‌ها"
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value);
                setPage(1);
              }}
            />
            {searchInput && (
              <button
                type="button"
                className="kube-search-field__clear"
                onClick={handleClearSearch}
                aria-label="پاک کردن عبارت جستجو"
              >
                <X size={18} aria-hidden="true" />
              </button>
            )}
          </div>

          {activeTab === 'summary' && (
            <div className="kube-select-wrap kube-catalog-filters__category">
              <select
                id="inventory-category-filter"
                className="kube-field__input kube-field__select"
                aria-label="فیلتر بر اساس دسته‌بندی"
                value={categoryId}
                onChange={(e) => {
                  const raw = e.target.value;
                  setCategoryId(raw ? Number(raw) : '');
                  setPage(1);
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
          )}

          {activeTab === 'items' && (
            <div className="kube-select-wrap kube-catalog-filters__category">
              <select
                id="inventory-status-filter"
                className="kube-field__input kube-field__select"
                aria-label="فیلتر بر اساس وضعیت قلم"
                value={itemStatus}
                onChange={(e) => {
                  setItemStatus(e.target.value as ItemStatus | '');
                  setPage(1);
                }}
              >
                <option value="">همه وضعیت‌ها</option>
                <option value="IN_STOCK">موجود در انبار (IN_STOCK)</option>
                <option value="DISPATCHED">خارج‌شده (DISPATCHED)</option>
              </select>
              <ChevronDown size={18} className="kube-select-wrap__icon" aria-hidden="true" />
            </div>
          )}

          {activeTab === 'transactions' && (
            <div className="kube-select-wrap kube-catalog-filters__category">
              <select
                id="inventory-type-filter"
                className="kube-field__input kube-field__select"
                aria-label="فیلتر بر اساس نوع تراکنش"
                value={txType}
                onChange={(e) => {
                  setTxType(e.target.value as TransactionType | '');
                  setPage(1);
                }}
              >
                <option value="">همه تراکنش‌ها</option>
                <option value="INBOUND">ورود / بارنامه (INBOUND)</option>
                <option value="OUTBOUND">خروج / حواله (OUTBOUND)</option>
              </select>
              <ChevronDown size={18} className="kube-select-wrap__icon" aria-hidden="true" />
            </div>
          )}

          {hasActiveFilterForTab && (
            <Button type="button" variant="secondary" onClick={handleClearAllFilters}>
              <RotateCcw size={18} aria-hidden="true" />
              <span>حذف فیلترها</span>
            </Button>
          )}
        </div>
      </section>

      <div
        id="panel-inventory"
        role="tabpanel"
        aria-labelledby={`tab-${activeTab}`}
        className="kube-inv-panel"
      >
        {activeError ? (
          <div className="kube-catalog-error">
            <ApiAlert tone="error" message={activeError} />
            <Button
              type="button"
              variant="secondary"
              onClick={() => setReloadVersion((v) => v + 1)}
            >
              <RotateCcw size={18} aria-hidden="true" />
              <span>تلاش مجدد</span>
            </Button>
          </div>
        ) : showLoading ? (
          <InventorySkeleton />
        ) : currentRowCount === 0 ? (
          <section className="kube-card">
            <EmptyState
              icon={
                activeTab === 'transactions' ? (
                  <Clock size={28} />
                ) : activeTab === 'items' ? (
                  <Package size={28} />
                ) : (
                  <LayoutGrid size={28} />
                )
              }
              title={emptyCopy.title}
              description={emptyCopy.description}
              action={
                hasActiveFilterForTab ? (
                  <Button type="button" variant="secondary" onClick={handleClearAllFilters}>
                    <RotateCcw size={18} aria-hidden="true" />
                    <span>نمایش همه موارد</span>
                  </Button>
                ) : undefined
              }
            />
          </section>
        ) : (
          <>
            {activeTab === 'summary' && <InventorySummaryView items={summaryRows} />}
            {activeTab === 'items' && <PhysicalItemsView items={physicalItems} />}
            {activeTab === 'transactions' && <TransactionLogsView items={transactions} />}

            <section className="kube-card kube-pagination-card">
              <Pagination
                pagination={pagination}
                disabled={showLoading}
                onPageChange={setPage}
                onLimitChange={handleLimitChange}
              />
            </section>
          </>
        )}
      </div>
    </div>
  );
}
