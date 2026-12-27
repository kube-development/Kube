import type { ReactNode, SelectHTMLAttributes } from 'react';
import { AlertCircle, ChevronDown } from 'lucide-react';

interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
  id: string;
  label: string;
  error?: string;
  helperText?: string;
  children: ReactNode;
}

export function SelectField({
  id,
  label,
  error,
  helperText,
  className = '',
  children,
  ...rest
}: SelectFieldProps) {
  const selectClasses = [
    'kube-field__input',
    'kube-field__select',
    error ? 'kube-field__input--error' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="kube-field">
      <label htmlFor={id} className="kube-field__label">
        {label}
      </label>
      <div className="kube-select-wrap">
        <select id={id} className={selectClasses} aria-invalid={Boolean(error)} {...rest}>
          {children}
        </select>
        <ChevronDown size={18} className="kube-select-wrap__icon" aria-hidden="true" />
      </div>
      {error ? (
        <span className="kube-field__error" role="alert">
          <AlertCircle size={16} aria-hidden="true" />
          <span>{error}</span>
        </span>
      ) : helperText ? (
        <span className="kube-field__helper">{helperText}</span>
      ) : null}
    </div>
  );
}
