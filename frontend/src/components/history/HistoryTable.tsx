import { Link } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';
import type { SearchRecord } from '../../models/history';
import { formatDateTime } from '../../utils/format';
import { buildUserParams } from '../../utils/searchParams';
import { TypeBadge } from '../pokemon/TypeBadge';
import styles from './HistoryTable.module.css';

type HistoryTableProps = {
  records: readonly SearchRecord[];
};

type HistoryRowProps = {
  record: SearchRecord;
};

/** Con `display: grid`, algunos navegadores quitan la semántica de tabla; los roles la conservan. */
function HistoryRow({ record }: HistoryRowProps) {
  const { username, term, typeFilter, createdAt } = record;
  const userSearch = buildUserParams(username).toString();
  return (
    <tr role="row">
      <td role="cell" className={styles.user}>
        <Link className="tap-target" to={{ pathname: ROUTES.history, search: userSearch }}>
          {username}
        </Link>
      </td>
      <td role="cell" className={styles.term}>
        {term || <span className={styles.empty}>Sin nombre, solo tipo</span>}
      </td>
      <td role="cell" className={styles.type}>
        {typeFilter ? (
          <TypeBadge type={typeFilter} />
        ) : (
          <span className={styles.empty}>Todos los tipos</span>
        )}
      </td>
      <td role="cell" className={styles.date}>
        <time dateTime={createdAt}>{formatDateTime(createdAt)}</time>
      </td>
    </tr>
  );
}

export function HistoryTable({ records }: HistoryTableProps) {
  return (
    <table className={styles.table} role="table">
      <caption className="visually-hidden">Búsquedas realizadas, de la más reciente a la más antigua</caption>
      <thead role="rowgroup">
        <tr role="row">
          <th role="columnheader" scope="col">Usuario</th>
          <th role="columnheader" scope="col">Término</th>
          <th role="columnheader" scope="col">Tipo</th>
          <th role="columnheader" scope="col">Fecha y hora</th>
        </tr>
      </thead>
      <tbody role="rowgroup">
        {records.map((record) => (
          <HistoryRow key={record.id} record={record} />
        ))}
      </tbody>
    </table>
  );
}
