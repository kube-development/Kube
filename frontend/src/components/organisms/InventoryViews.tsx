import type {
  InventorySummaryItem,
  PhysicalInventoryItem,
  TransactionLogItem,
} from '../../services/api/inventoryApi';
import { formatPersianDateTime } from '../../utils/date';
import { isLatinSpecPair, specsToDisplayList } from '../../utils/specs';
import { Badge } from '../atoms/Badge';

function formatRoleLabel(role: string): string {
  return role.trim().toUpperCase() === 'ADMIN' ? 'مدیر' : 'انباردار';
}

export function InventorySummaryView({ items }: { items: InventorySummaryItem[] }) {
  return (
    <>
      <div className="kube-inv-cards" aria-label="لیست موجودی لحظه‌ای (نمای موبایل)">
        {items.map((item) => {
          const specs = specsToDisplayList(item.specs_json);
          return (
            <article key={item.id} className="kube-card kube-inv-card">
              <div className="kube-inv-card__header">
                <div className="kube-inv-card__title-group">
                  <h2 className="kube-inv-card__title">{item.name}</h2>
                  <span className="kube-inv-card__subtitle">{item.category_title}</span>
                </div>
                <Badge tone={item.stock_count > 0 ? 'success' : 'neutral'}>
                  <span>موجودی:</span>
                  <span className="mono-ltr">{item.stock_count}</span>
                </Badge>
              </div>

              <dl className="kube-inv-card__meta-grid">
                <div className="kube-inv-card__field">
                  <dt>برند</dt>
                  <dd>{item.brand}</dd>
                </div>
                <div className="kube-inv-card__field">
                  <dt>مدل</dt>
                  <dd className="kube-inv-code-val">
                    <span className="mono-14 kube-mono-nowrap">{item.model}</span>
                  </dd>
                </div>
                <div className="kube-inv-card__field">
                  <dt>رنگ</dt>
                  <dd>{item.color}</dd>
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
            </article>
          );
        })}
      </div>

      <div className="kube-card kube-inv-table-card">
        <div className="kube-table-wrap">
          <table className="kube-table">
            <thead>
              <tr>
                <th scope="col">نام کالا</th>
                <th scope="col">دسته‌بندی</th>
                <th scope="col">برند</th>
                <th scope="col">مدل</th>
                <th scope="col">رنگ</th>
                <th scope="col">موجودی زنده</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => {
                const specs = specsToDisplayList(item.specs_json);
                return (
                  <tr key={item.id}>
                    <td>
                      <div className="kube-table__product-name">{item.name}</div>
                      {specs.length > 0 && (
                        <div className="kube-specs-chips kube-specs-chips--compact">
                          {specs.map((spec) => {
                            const isLatin = isLatinSpecPair(spec.key, spec.value);
                            return (
                              <span
                                key={spec.key}
                                className={
                                  isLatin ? 'kube-spec-chip kube-spec-chip--ltr' : 'kube-spec-chip'
                                }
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
                      <Badge tone="neutral">{item.category_title}</Badge>
                    </td>
                    <td>{item.brand}</td>
                    <td>
                      <span className="mono-14 kube-mono-nowrap">{item.model}</span>
                    </td>
                    <td>{item.color}</td>
                    <td>
                      <Badge tone={item.stock_count > 0 ? 'success' : 'neutral'}>
                        <span className="mono-ltr">{item.stock_count}</span>
                        <span>عدد</span>
                      </Badge>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

export function PhysicalItemsView({ items }: { items: PhysicalInventoryItem[] }) {
  return (
    <>
      <div className="kube-inv-cards" aria-label="لیست اقلام فیزیکی (نمای موبایل)">
        {items.map((item) => {
          const isInStock = item.status === 'IN_STOCK';
          return (
            <article key={item.id} className="kube-card kube-inv-card">
              <div className="kube-inv-card__header">
                <div className="kube-inv-card__title-group">
                  <h2 className="kube-inv-card__title">{item.product_name}</h2>
                  <span className="kube-inv-card__subtitle">
                    {item.brand} · <span className="mono-14 kube-mono-nowrap">{item.model}</span> ·{' '}
                    {item.color}
                  </span>
                </div>
                <Badge tone={isInStock ? 'success' : 'warning'}>
                  <span>{isInStock ? 'موجود' : 'خارج‌شده'}</span>
                </Badge>
              </div>

              <dl className="kube-inv-card__codes">
                <div className="kube-inv-card__code-row">
                  <dt>کد رهگیری</dt>
                  <dd className="kube-inv-code-val">
                    <span className="mono-14 kube-mono-nowrap">{item.tracking_code}</span>
                  </dd>
                </div>
                <div className="kube-inv-card__code-row">
                  <dt>شماره سریال</dt>
                  <dd className="kube-inv-code-val">
                    <span className="mono-14 kube-mono-nowrap">{item.serial_number}</span>
                  </dd>
                </div>
                <div className="kube-inv-card__code-row">
                  <dt>بارنامه ورود</dt>
                  <dd className="kube-inv-code-val">
                    <span className="mono-14 kube-mono-nowrap">{item.waybill_number}</span>
                  </dd>
                </div>
                <div className="kube-inv-card__code-row">
                  <dt>زمان ورود</dt>
                  <dd>{formatPersianDateTime(item.received_at)}</dd>
                </div>
                {item.voucher_number && (
                  <>
                    <div className="kube-inv-card__code-row">
                      <dt>حواله خروج</dt>
                      <dd className="kube-inv-code-val">
                        <span className="mono-14 kube-mono-nowrap">{item.voucher_number}</span>
                      </dd>
                    </div>
                    <div className="kube-inv-card__code-row">
                      <dt>زمان خروج</dt>
                      <dd>{formatPersianDateTime(item.dispatched_at)}</dd>
                    </div>
                  </>
                )}
              </dl>
            </article>
          );
        })}
      </div>

      <div className="kube-card kube-inv-table-card">
        <div className="kube-table-wrap">
          <table className="kube-table">
            <thead>
              <tr>
                <th scope="col">کالا</th>
                <th scope="col">کد رهگیری</th>
                <th scope="col">شماره سریال</th>
                <th scope="col">وضعیت</th>
                <th scope="col">بارنامه / زمان ورود</th>
                <th scope="col">حواله / زمان خروج</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => {
                const isInStock = item.status === 'IN_STOCK';
                return (
                  <tr key={item.id}>
                    <td>
                      <div className="kube-table__product-name">{item.product_name}</div>
                      <div className="kube-table__submeta">
                        <span>{item.brand}</span>
                        <span aria-hidden="true">·</span>
                        <span className="mono-14 kube-mono-nowrap">{item.model}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.color}</span>
                      </div>
                    </td>
                    <td>
                      <span className="mono-14 kube-mono-nowrap">{item.tracking_code}</span>
                    </td>
                    <td>
                      <span className="mono-14 kube-mono-nowrap">{item.serial_number}</span>
                    </td>
                    <td>
                      <Badge tone={isInStock ? 'success' : 'warning'}>
                        <span className="mono-ltr">{item.status}</span>
                      </Badge>
                    </td>
                    <td>
                      <div>
                        <span className="mono-14 kube-mono-nowrap">{item.waybill_number}</span>
                      </div>
                      <div className="kube-table__submeta">
                        {formatPersianDateTime(item.received_at)}
                      </div>
                    </td>
                    <td>
                      {item.voucher_number ? (
                        <>
                          <div>
                            <span className="mono-14 kube-mono-nowrap">{item.voucher_number}</span>
                          </div>
                          <div className="kube-table__submeta">
                            {formatPersianDateTime(item.dispatched_at)}
                          </div>
                        </>
                      ) : (
                        <span className="kube-table__submeta">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

export function TransactionLogsView({ items }: { items: TransactionLogItem[] }) {
  return (
    <>
      <div className="kube-inv-cards" aria-label="تاریخچه تراکنش‌ها (نمای موبایل)">
        {items.map((tx) => {
          const isInbound = tx.type === 'INBOUND';
          return (
            <article key={tx.id} className="kube-card kube-inv-card">
              <div className="kube-inv-card__header">
                <div className="kube-inv-card__title-group">
                  <h2 className="kube-inv-card__title">{tx.product_name}</h2>
                  <span className="kube-inv-card__subtitle">
                    {tx.brand} · <span className="mono-14 kube-mono-nowrap">{tx.model}</span> ·{' '}
                    {tx.color}
                  </span>
                </div>
                <Badge tone={isInbound ? 'success' : 'warning'}>
                  <span>{isInbound ? 'ورود' : 'خروج'}</span>
                </Badge>
              </div>

              <dl className="kube-inv-card__codes">
                <div className="kube-inv-card__code-row">
                  <dt>شماره سند</dt>
                  <dd className="kube-inv-code-val">
                    <span className="mono-14 kube-mono-nowrap">{tx.document_ref}</span>
                  </dd>
                </div>
                <div className="kube-inv-card__code-row">
                  <dt>کد رهگیری</dt>
                  <dd className="kube-inv-code-val">
                    <span className="mono-14 kube-mono-nowrap">{tx.tracking_code}</span>
                  </dd>
                </div>
                <div className="kube-inv-card__code-row">
                  <dt>شماره سریال</dt>
                  <dd className="kube-inv-code-val">
                    <span className="mono-14 kube-mono-nowrap">{tx.serial_number}</span>
                  </dd>
                </div>
                <div className="kube-inv-card__code-row">
                  <dt>ثبت‌کننده</dt>
                  <dd className="kube-inv-user-cell">
                    <span>{tx.user_name}</span>
                    <Badge
                      tone={tx.user_role.trim().toUpperCase() === 'ADMIN' ? 'success' : 'neutral'}
                    >
                      {formatRoleLabel(tx.user_role)}
                    </Badge>
                  </dd>
                </div>
                <div className="kube-inv-card__code-row">
                  <dt>تاریخ و ساعت</dt>
                  <dd>{formatPersianDateTime(tx.created_at)}</dd>
                </div>
              </dl>
            </article>
          );
        })}
      </div>

      <div className="kube-card kube-inv-table-card">
        <div className="kube-table-wrap">
          <table className="kube-table">
            <thead>
              <tr>
                <th scope="col">نوع تراکنش</th>
                <th scope="col">شماره سند</th>
                <th scope="col">کالا</th>
                <th scope="col">کد رهگیری</th>
                <th scope="col">شماره سریال</th>
                <th scope="col">ثبت‌کننده</th>
                <th scope="col">تاریخ و ساعت ثبت</th>
              </tr>
            </thead>
            <tbody>
              {items.map((tx) => {
                const isInbound = tx.type === 'INBOUND';
                return (
                  <tr key={tx.id}>
                    <td>
                      <Badge tone={isInbound ? 'success' : 'warning'}>
                        <span className="mono-ltr">{tx.type}</span>
                      </Badge>
                    </td>
                    <td>
                      <span className="mono-14 kube-mono-nowrap">{tx.document_ref}</span>
                    </td>
                    <td>
                      <div className="kube-table__product-name">{tx.product_name}</div>
                      <div className="kube-table__submeta">
                        <span>{tx.brand}</span>
                        <span aria-hidden="true">·</span>
                        <span className="mono-14 kube-mono-nowrap">{tx.model}</span>
                        <span aria-hidden="true">·</span>
                        <span>{tx.color}</span>
                      </div>
                    </td>
                    <td>
                      <span className="mono-14 kube-mono-nowrap">{tx.tracking_code}</span>
                    </td>
                    <td>
                      <span className="mono-14 kube-mono-nowrap">{tx.serial_number}</span>
                    </td>
                    <td>
                      <div className="kube-inv-user-cell">
                        <span>{tx.user_name}</span>
                        <Badge
                          tone={
                            tx.user_role.trim().toUpperCase() === 'ADMIN' ? 'success' : 'neutral'
                          }
                        >
                          {formatRoleLabel(tx.user_role)}
                        </Badge>
                      </div>
                    </td>
                    <td className="kube-table__date-cell">
                      {formatPersianDateTime(tx.created_at)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
