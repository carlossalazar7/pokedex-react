import type { ReactNode } from 'react';
import { Icon } from './Icon';
import { Lens } from './Lens';
import styles from './StateMessage.module.css';

type StateMessageProps = {
  title: string;
  role?: 'status' | 'alert';
  headingLevel?: 'h1' | 'h2';
  children?: ReactNode;
  actions?: ReactNode;
};

export function StateMessage(props: StateMessageProps) {
  const { title, role = 'status', headingLevel: Heading = 'h2', children, actions } = props;
  return (
    <section className={styles.message} role={role}>
      <span className={styles.symbol}>
        {role === 'alert' ? <Icon name="alert" /> : <Lens tone="muted" />}
      </span>
      <Heading>{title}</Heading>
      {children && <div className={styles.body}>{children}</div>}
      {actions && <div className={styles.actions}>{actions}</div>}
    </section>
  );
}
