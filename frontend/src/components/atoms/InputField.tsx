import type { InputHTMLAttributes, Ref } from 'react';
import { AlertCircle } from 'lucide-react';

interface InputFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  error?: string;
  helperText?: string;
  isMono?: boolean;
  ref?: Ref<HTMLInputElement>;
}

export function InputField({
  id,
  label,
  error,
  helperText,
  isMono = false,
  className = '',
  ref,
  ...rest
}: InputFieldProps) {
  const inputClasses = [
    'kube-field__input',
    isMono ? 'mono-ltr' : '',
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
      <input
        ref={ref}
        id={id}
        className={inputClasses}
        aria-invalid={Boolean(error)}
        {...rest}
      />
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