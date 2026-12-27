const SKELETON_ROWS = [1, 2, 3, 4];

export function InventorySkeleton() {
  return (
    <div className="kube-skeleton-container" role="status" aria-label="در حال بارگذاری اطلاعات">
      <div className="kube-inv-cards">
        {SKELETON_ROWS.map((row) => (
          <div key={row} className="kube-card kube-skeleton-card">
            <div className="kube-skeleton-card__top">
              <div className="kube-skeleton kube-skeleton--title" />
              <div className="kube-skeleton kube-skeleton--badge" />
            </div>
            <div className="kube-skeleton kube-skeleton--line" />
            <div className="kube-skeleton kube-skeleton--line-short" />
          </div>
        ))}
      </div>

      <div className="kube-card kube-inv-table-card">
        <div className="kube-skeleton-table kube-inv-skeleton-table">
          <div className="kube-skeleton kube-skeleton--header" />
          {SKELETON_ROWS.map((row) => (
            <div key={row} className="kube-skeleton-table__row">
              <div className="kube-skeleton kube-skeleton--cell-lg" />
              <div className="kube-skeleton kube-skeleton--cell" />
              <div className="kube-skeleton kube-skeleton--cell" />
              <div className="kube-skeleton kube-skeleton--cell" />
              <div className="kube-skeleton kube-skeleton--badge" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
