import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { ApiError } from '../../services/api/apiClient';
import { deleteProduct } from '../../services/api/catalogApi';
import type { Product } from '../../services/api/catalogApi';
import { Button } from '../atoms/Button';
import { ApiAlert } from '../molecules/ApiAlert';
import { Modal } from '../molecules/Modal';

interface DeleteProductModalProps {
  product: Product;
  onClose: () => void;
  onDeleted: (message: string) => void;
}

export function DeleteProductModal({
  product,
  onClose,
  onDeleted,
}: DeleteProductModalProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleConfirmDelete = async () => {
    if (isDeleting) return;
    setIsDeleting(true);
    setErrorMessage('');

    try {
      const result = await deleteProduct(product.id);
      onDeleted(result.message);
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMessage(err.message);
      } else if (err instanceof Error) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage('حذف کالا با خطا مواجه شد.');
      }
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Modal
      isOpen
      size="sm"
      title="تایید حذف کالا"
      onClose={onClose}
      closeDisabled={isDeleting}
      footer={
        <div className="kube-modal__actions">
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
            disabled={isDeleting}
          >
            انصراف
          </Button>
          <Button
            type="button"
            variant="danger"
            onClick={() => void handleConfirmDelete()}
            isLoading={isDeleting}
            loadingText="در حال حذف..."
          >
            <Trash2 size={18} aria-hidden="true" />
            <span>حذف کالا</span>
          </Button>
        </div>
      }
    >
      <div className="kube-delete-content">
        <p className="kube-card__text">
          آیا از حذف کالای زیر از کاتالوگ اطمینان دارید؟
        </p>

        <div className="kube-delete-summary">
          <div className="kube-delete-summary__title">{product.name}</div>
          <div className="kube-delete-summary__meta">
            <span>{product.brand}</span>
            <span aria-hidden="true">·</span>
            <span className="mono-ltr">{product.model}</span>
            <span aria-hidden="true">·</span>
            <span>{product.color}</span>
          </div>
          <div className="kube-delete-summary__meta">
            <span>موجودی فعلی:</span>
            <strong>{product.stock_count} عدد</strong>
          </div>
        </div>

        {product.stock_count > 0 && !errorMessage && (
          <ApiAlert
            tone="warning"
            message="این کالا دارای موجودی فعال است و سرور اجازه حذف آن را نخواهد داد."
          />
        )}

        {errorMessage && <ApiAlert tone="error" message={errorMessage} />}
      </div>
    </Modal>
  );
}
