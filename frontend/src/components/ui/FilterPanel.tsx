import type { ReactNode, SubmitEvent } from 'react';
import styles from './FilterPanel.module.css';

type FilterPanelProps = {
  label: string;
  onSubmit: () => void;
  submit: ReactNode;
  hint?: { id: string; text: string };
  footer?: ReactNode;
  width?: 'full' | 'narrow';
  children: ReactNode;
};

export function FilterPanel(props: FilterPanelProps) {
  const { label, onSubmit, submit, hint, footer, width = 'full', children } = props;

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>): void => {
    event.preventDefault();
    onSubmit();
  };

  return (
    <form
      className={`${styles.panel} ${width === 'narrow' ? styles.narrow : ''}`}
      role="search"
      aria-label={label}
      onSubmit={handleSubmit}
      noValidate
    >
      <div className={styles.bar}>
        <div className={styles.fields}>{children}</div>
        <div className={styles.submit}>{submit}</div>
      </div>
      {(hint ?? footer) && (
        <div className={styles.notes}>
          {hint && (
            <p id={hint.id} className={styles.hint}>
              {hint.text}
            </p>
          )}
          {footer && <div className={styles.footer}>{footer}</div>}
        </div>
      )}
    </form>
  );
}
