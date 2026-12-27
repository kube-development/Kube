import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import type { PaginationMeta } from '../../services/api/inventoryApi';
import { Button } from '../atoms/Button';

const PAGE_SIZE_OPTIONS = [10, 20, 50];

interface PaginationProps {
  pagination: PaginationMeta;
  onPageChange: (nextPage: number) => void;
  onLimitChange: (nextLimit: number) => void;
  disabled?: boolean;
}

export function Pagination({
  pagination,
  onPageChange,
  onLimitChange,
  disabled = false,
}: PaginationProps) {
  const { page, totalPages, total, limit } = pagination;
  const canPrev = !disabled && page > 1;
  const canNext = !disabled && page < totalPages;

  return (
    <nav className="kube-pagination" aria-label="صفحه‌بندی نتایج">
      <div className="kube-pagination__meta">
        <span>
          مجموع: <strong>{total}</strong> مورد
        </span>
        <span aria-hidden="true">·</span>
        <span>
          صفحه <strong>{page}</strong> از <strong>{totalPages}</strong>
        </span>
      </div>

      <div className="kube-pagination__controls">
        <div className="kube-pagination__limit">
          <label htmlFor="pagination-limit" className="kube-pagination__limit-label">
            تعداد در صفحه:
          </label>
          <div className="kube-select-wrap kube-pagination__limit-select">
            <select
              id="pagination-limit"
              className="kube-field__input kube-field__select"
              value={limit}
              disabled={disabled}
              onChange={(e) => onLimitChange(Number(e.target.value))}
            >
              {PAGE_SIZE_OPTIONS.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
            <ChevronDown size={18} className="kube-select-wrap__icon" aria-hidden="true" />
          </div>
        </div>

        <div className="kube-pagination__buttons">
          <Button
            type="button"
            variant="secondary"
            disabled={!canPrev}
            onClick={() => onPageChange(page - 1)}
            aria-label="صفحه قبلی"
          >
            <ChevronRight size={18} aria-hidden="true" />
            <span>قبلی</span>
          </Button>
          <Button
            type="button"
            variant="secondary"
            disabled={!canNext}
            onClick={() => onPageChange(page + 1)}
            aria-label="صفحه بعدی"
          >
            <span>بعدی</span>
            <ChevronLeft size={18} aria-hidden="true" />
          </Button>
        </div>
      </div>
    </nav>
  );
}
