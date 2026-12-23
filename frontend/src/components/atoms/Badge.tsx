import type { ReactNode } from 'react';

interface BadgeProps {
  tone?: 'success' | 'warning' | 'error' | 'neutral';
  children: ReactNode;
}

export function Badge({ tone = 'neutral', children }: BadgeProps) {
  return <span className={`kube-badge kube-badge--${tone}`}>{children}</span>;
}