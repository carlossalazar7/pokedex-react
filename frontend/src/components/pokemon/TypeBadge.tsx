import { formatType } from '../../utils/format';
import styles from './TypeBadge.module.css';

type TypeBadgeProps = {
  type: string;
};

export function TypeBadge({ type }: TypeBadgeProps) {
  return (
    <span className={styles.badge} data-type={type}>
      {formatType(type)}
    </span>
  );
}
