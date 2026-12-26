import { Link } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';
import type { AbilitySummary } from '../../models/ability';
import { formatName } from '../../utils/format';
import styles from './AbilityList.module.css';

type AbilityListProps = {
  abilities: readonly AbilitySummary[];
};

export function AbilityList({ abilities }: AbilityListProps) {
  return (
    <ul className={styles.list} aria-label="Habilidades">
      {abilities.map(({ id, name }) => (
        <li key={id}>
          <Link to={ROUTES.ability(id)}>
            <span>{formatName(name)}</span>
            <span className={styles.id}>ID {id}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
