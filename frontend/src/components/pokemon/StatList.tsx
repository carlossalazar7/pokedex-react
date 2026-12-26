import { MAX_BASE_STAT, STAT_LABELS } from '../../constants/stats';
import type { PokemonStat } from '../../models/pokemon';
import { formatName } from '../../utils/format';
import styles from './StatList.module.css';

type StatListProps = {
  stats: readonly PokemonStat[];
};

const PERCENT = 100;

export function StatList({ stats }: StatListProps) {
  const total = stats.reduce((sum, { value }) => sum + value, 0);
  return (
    <dl className={styles.stats}>
      {stats.map(({ name, value }) => (
        <div key={name} className={styles.stat}>
          <dt>{STAT_LABELS[name] ?? formatName(name)}</dt>
          <dd>
            <span className={styles.value}>{value}</span>
            <span className={styles.track} aria-hidden="true">
              <span
                className={styles.bar}
                style={{ width: `${(value / MAX_BASE_STAT) * PERCENT}%` }}
              />
            </span>
          </dd>
        </div>
      ))}
      <div className={styles.total}>
        <dt>Total</dt>
        <dd>{total}</dd>
      </div>
    </dl>
  );
}
