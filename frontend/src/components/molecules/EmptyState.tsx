import type { ReactNode } from 'react';

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="kube-empty-state">
      <div className="kube-empty-state__icon" aria-hidden="true">
        {icon}
      </div>
      <h2 className="kube-card__title">{title}</h2>
      <p className="kube-card__text kube-empty-state__text">{description}</p>
      {action && <div className="kube-empty-state__action">{action}</div>}
    </div>
  );
}
