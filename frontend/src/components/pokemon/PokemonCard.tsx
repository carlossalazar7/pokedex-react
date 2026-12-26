import { Link, useLocation } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';
import type { Pokemon } from '../../models/pokemon';
import { formatName, formatPokemonNumber } from '../../utils/format';
import type { ListState } from '../../utils/searchParams';
import styles from './PokemonCard.module.css';
import { PokemonImage } from './PokemonImage';
import { TypeBadge } from './TypeBadge';

type PokemonCardProps = {
  pokemon: Pokemon;
};

export function PokemonCard({ pokemon }: PokemonCardProps) {
  const { search } = useLocation();
  const listState: ListState = { listSearch: search };

  return (
    <article className={styles.card} data-type={pokemon.types[0]}>
      <p className={styles.number}>{formatPokemonNumber(pokemon.id)}</p>
      <div className={styles.artwork}>
        <PokemonImage name={pokemon.name} imageUrl={pokemon.imageUrl} />
      </div>
      <h2 className={styles.name}>
        <Link to={ROUTES.pokemon(pokemon.name)} state={listState}>
          {formatName(pokemon.name)}
        </Link>
      </h2>
      <ul className={styles.types} aria-label="Tipos">
        {pokemon.types.map((type) => (
          <li key={type}>
            <TypeBadge type={type} />
          </li>
        ))}
      </ul>
    </article>
  );
}
