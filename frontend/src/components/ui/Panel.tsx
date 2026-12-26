import { type ReactNode, useId } from 'react';
import styles from './Panel.module.css';

type PanelProps = {
  title: string;
  tone?: 'muted' | 'dark';
  children: ReactNode;
};

export function Panel({ title, tone = 'muted', children }: PanelProps) {
  const titleId = useId();
  return (
    <section className={`${styles.panel} ${styles[tone]}`} aria-labelledby={titleId}>
      <h2 id={titleId}>{title}</h2>
      {children}
    </section>
  );
}
