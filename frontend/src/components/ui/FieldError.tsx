import type { ReactNode } from 'react';
import styles from './Field.module.css';
import { Icon } from './Icon';

type FieldErrorProps = {
  id: string;
  role?: 'alert' | 'status';
  children: ReactNode;
};

export function FieldError({ id, role = 'alert', children }: FieldErrorProps) {
  return (
    <div id={id} className={styles.error} role={role}>
      <Icon name="alert" />
      <div>{children}</div>
    </div>
  );
}
