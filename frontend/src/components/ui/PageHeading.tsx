import type { ReactNode } from 'react';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import styles from './PageHeading.module.css';

type PageHeadingProps = {
  title: string;
  children?: ReactNode;
};

export function PageHeading({ title, children }: PageHeadingProps) {
  useDocumentTitle(title);
  return (
    <header className={styles.heading}>
      <h1>{title}</h1>
      {children && <p>{children}</p>}
    </header>
  );
}
