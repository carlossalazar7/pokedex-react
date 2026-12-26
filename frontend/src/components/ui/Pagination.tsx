import type { ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getVisiblePages } from '../../utils/pagination';
import { withPage } from '../../utils/searchParams';
import { Icon } from './Icon';
import styles from './Pagination.module.css';

type PaginationProps = {
  currentPage: number;
  totalPages: number;
};

type PageStepProps = {
  page: number;
  isAvailable: boolean;
  children: ReactNode;
};

function PageStep({ page, isAvailable, children }: PageStepProps) {
  const [searchParams] = useSearchParams();
  if (!isAvailable) return <span className={styles.disabled}>{children}</span>;
  return (
    <Link className={styles.step} to={{ search: withPage(searchParams, page).toString() }}>
      {children}
    </Link>
  );
}

function PageNumbers({ currentPage, totalPages }: PaginationProps) {
  const [searchParams] = useSearchParams();
  const pages = getVisiblePages(currentPage, totalPages);

  return (
    <ol className={styles.numbers}>
      {pages.map((page, index) => {
        const isAfterGap = index > 0 && page - (pages[index - 1] ?? page) > 1;
        return (
          <li key={page} className={isAfterGap ? styles.afterGap : undefined}>
            <Link
              to={{ search: withPage(searchParams, page).toString() }}
              aria-label={`Página ${page}`}
              aria-current={page === currentPage ? 'page' : undefined}
            >
              {page}
            </Link>
          </li>
        );
      })}
    </ol>
  );
}

export function Pagination({ currentPage, totalPages }: PaginationProps) {
  if (totalPages <= 1) return null;
  return (
    <nav className={styles.pagination} aria-label="Paginación">
      <PageStep page={currentPage - 1} isAvailable={currentPage > 1}>
        <Icon name="chevronLeft" />
        Anterior
      </PageStep>
      <PageNumbers currentPage={currentPage} totalPages={totalPages} />
      <PageStep page={currentPage + 1} isAvailable={currentPage < totalPages}>
        Siguiente
        <Icon name="chevronRight" />
      </PageStep>
    </nav>
  );
}
