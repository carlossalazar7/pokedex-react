import { Link } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';
import type { Pokemon } from '../../models/pokemon';
import { formatName, formatPokemonNumber } from '../../utils/format';
import { buildFilterParams } from '../../utils/searchParams';
import { Icon } from '../ui/Icon';
import { PageHeading } from '../ui/PageHeading';
import { Panel } from '../ui/Panel';
import { PokemonImage } from './PokemonImage';
import styles from './PokemonProfile.module.css';
import { StatList } from './StatList';
import { TypeBadge } from './TypeBadge';

type PokemonProfileProps = {
  pokemon: Pokemon;
};

type PokemonAbilitiesProps = Pick<Pokemon, 'abilities'>;

const measureFormatter = new Intl.NumberFormat('es', { maximumFractionDigits: 1 });

function PokemonSummary({ pokemon }: PokemonProfileProps) {
  return (
    <section className={styles.summary} aria-label="Resumen">
      <p className={styles.number}>{formatPokemonNumber(pokemon.id)}</p>
      <div className={styles.artwork}>
        <PokemonImage name={pokemon.name} imageUrl={pokemon.imageUrl} loading="eager" />
      </div>
      <PageHeading title={formatName(pokemon.name)} />
      <ul className={styles.types} aria-label="Tipos">
        {pokemon.types.map((type) => {
          const search = buildFilterParams({ name: '', type }).toString();
          return (
            <li key={type}>
              <Link to={{ pathname: ROUTES.home, search }}>
                <TypeBadge type={type} />
              </Link>
            </li>
          );
        })}
      </ul>
      <dl className={styles.measures}>
        <div>
          <dt>Altura</dt>
          <dd>{measureFormatter.format(pokemon.heightMeters)} m</dd>
        </div>
        <div>
          <dt>Peso</dt>
          <dd>{measureFormatter.format(pokemon.weightKilograms)} kg</dd>
        </div>
      </dl>
    </section>
  );
}

function PokemonAbilities({ abilities }: PokemonAbilitiesProps) {
  return (
    <Panel title="Habilidades">
      {abilities.length === 0 && <p>PokéAPI no indica habilidades para este Pokémon.</p>}
      <ul className={styles.abilities}>
        {abilities.map(({ id, name, isHidden }) => (
          <li key={`${id}-${isHidden}`}>
            <Link to={ROUTES.ability(id)}>{formatName(name)}</Link>
            {isHidden && <span className={styles.tag}>Oculta</span>}
            <span className={styles.arrow}>
              <Icon name="chevronRight" />
            </span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

export function PokemonProfile({ pokemon }: PokemonProfileProps) {
  return (
    <article className={styles.profile} data-type={pokemon.types[0]}>
      <PokemonSummary pokemon={pokemon} />
      <div className={styles.details}>
        <Panel title="Estadísticas base" tone="dark">
          <StatList stats={pokemon.stats} />
        </Panel>
        <PokemonAbilities abilities={pokemon.abilities} />
      </div>
    </article>
  );
}
