const SKELETON_ROWS = [1, 2, 3, 4];

export function CatalogSkeleton() {
  return (
    <div className="kube-skeleton-container" role="status" aria-label="در حال بارگذاری کاتالوگ کالاها">
      <div className="kube-catalog-cards">
        {SKELETON_ROWS.map((row) => (
          <div key={row} className="kube-card kube-skeleton-card">
            <div className="kube-skeleton-card__top">
              <div className="kube-skeleton kube-skeleton--title" />
              <div className="kube-skeleton kube-skeleton--badge" />
            </div>
            <div className="kube-skeleton kube-skeleton--line" />
            <div className="kube-skeleton kube-skeleton--line-short" />
            <div className="kube-skeleton-card__actions">
              <div className="kube-skeleton kube-skeleton--btn" />
              <div className="kube-skeleton kube-skeleton--btn" />
            </div>
          </div>
        ))}
      </div>

      <div className="kube-card kube-catalog-table-card">
        <div className="kube-skeleton-table">
          <div className="kube-skeleton kube-skeleton--header" />
          {SKELETON_ROWS.map((row) => (
            <div key={row} className="kube-skeleton-table__row">
              <div className="kube-skeleton kube-skeleton--cell-lg" />
              <div className="kube-skeleton kube-skeleton--cell" />
              <div className="kube-skeleton kube-skeleton--cell" />
              <div className="kube-skeleton kube-skeleton--cell" />
              <div className="kube-skeleton kube-skeleton--cell-sm" />
              <div className="kube-skeleton kube-skeleton--badge" />
              <div className="kube-skeleton kube-skeleton--actions" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
