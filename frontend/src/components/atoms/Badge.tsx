import type { ReactNode } from 'react';

interface BadgeProps {
  tone?: 'success' | 'warning' | 'error' | 'neutral';
  className?: string;
  children: ReactNode;
}

export function Badge({ tone = 'neutral', className = '', children }: BadgeProps) {
  const classes = ['kube-badge', `kube-badge--${tone}`, className].filter(Boolean).join(' ');
  return <span className={classes}>{children}</span>;
}