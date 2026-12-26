import { type ComponentPropsWithRef, useId } from 'react';
import styles from './Field.module.css';
import { FieldError } from './FieldError';

type TextFieldProps = Omit<ComponentPropsWithRef<'input'>, 'id' | 'className' | 'aria-describedby'> & {
  label: string;
  variant?: 'box' | 'segment';
  error?: string;
  describedBy?: string;
};

export function TextField(props: TextFieldProps) {
  const { label, variant = 'box', error, describedBy, type = 'text', ...inputProps } = props;
  const id = useId();
  const errorId = `${id}-error`;
  const descriptions = [describedBy, error && errorId].filter(Boolean).join(' ');

  return (
    <div className={styles[variant]}>
      <label htmlFor={id}>{label}</label>
      <input
        {...inputProps}
        id={id}
        type={type}
        aria-invalid={error ? true : undefined}
        aria-describedby={descriptions || undefined}
      />
      {error && <FieldError id={errorId}>{error}</FieldError>}
    </div>
  );
}
