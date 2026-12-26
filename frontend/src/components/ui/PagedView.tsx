import type { ReactNode } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { Page } from '../../models/common';
import { getTotalPages } from '../../utils/pagination';
import { withPage } from '../../utils/searchParams';
import { ButtonLink } from './Button';
import styles from './PagedView.module.css';
import { Pagination } from './Pagination';
import { StateMessage } from './StateMessage';

type PagedViewProps<T> = {
  page: Page<T>;
  itemLabels: { one: string; other: string };
  empty: ReactNode;
  children: (items: T[]) => ReactNode;
};

export function PagedView<T>({ page, itemLabels, empty, children }: PagedViewProps<T>): ReactNode {
  const [searchParams] = useSearchParams();
  const totalPages = getTotalPages(page.total, page.pageSize);

  const itemLabel = page.total === 1 ? itemLabels.one : itemLabels.other;

  if (page.total === 0) return empty;
  if (page.items.length === 0) {
    const lastPageSearch = withPage(searchParams, totalPages).toString();
    return (
      <StateMessage
        title={`La página ${page.page} no existe`}
        actions={
          <ButtonLink to={{ search: lastPageSearch }}>Ir a la última página</ButtonLink>
        }
      >
        <p>{totalPages === 1 ? 'Solo hay una página.' : `Solo hay ${totalPages} páginas.`}</p>
      </StateMessage>
    );
  }
  return (
    <div className={styles.results}>
      <p className={styles.summary} role="status">
        {page.total} {itemLabel}
        {totalPages > 1 && ` · página ${page.page} de ${totalPages}`}
      </p>
      {children(page.items)}
      <Pagination currentPage={page.page} totalPages={totalPages} />
    </div>
  );
}
