import { ROUTES } from '../../constants/routes';
import { usePokemonSearch } from '../../hooks/usePokemonQueries';
import type { PokemonSearchFilters } from '../../models/pokemon';
import { formatType } from '../../utils/format';
import { ButtonLink } from '../ui/Button';
import { PagedView } from '../ui/PagedView';
import { QueryView } from '../ui/QueryView';
import { Skeleton } from '../ui/Skeleton';
import { StateMessage } from '../ui/StateMessage';
import { PokemonCard } from './PokemonCard';
import styles from './PokemonResults.module.css';

type PokemonResultsProps = {
  filters: PokemonSearchFilters;
};

const ITEM_LABELS = { one: 'Pokémon', other: 'Pokémon' };

function describeFilters({ name, type }: PokemonSearchFilters): string {
  if (name && type) return `que se llame «${name}» y sea de tipo ${formatType(type)}`;
  if (name) return `que se llame exactamente «${name}»`;
  return `de tipo ${formatType(type)}`;
}

function NoPokemon({ filters }: PokemonResultsProps) {
  return (
    <StateMessage
      title="Sin resultados"
      actions={<ButtonLink to={ROUTES.home}>Ver todos los Pokémon</ButtonLink>}
    >
      <p>No hay ningún Pokémon {describeFilters(filters)}.</p>
      {filters.name && (
        <p>
          Escribe el nombre completo. Algunos solo existen con su forma, como «deoxys-normal».
        </p>
      )}
    </StateMessage>
  );
}

export function PokemonResults({ filters }: PokemonResultsProps) {
  const query = usePokemonSearch(filters);
  const skeleton = (
    <Skeleton label="Cargando Pokémon" variant="cards" count={filters.name ? 1 : undefined} />
  );

  return (
    <QueryView query={query} skeleton={skeleton} errorTitle="No se pudieron cargar los Pokémon">
      {(page) => (
        <PagedView page={page} itemLabels={ITEM_LABELS} empty={<NoPokemon filters={filters} />}>
          {(items) => (
            <ul className={styles.grid} aria-label="Pokémon">
              {items.map((pokemon) => (
                <li key={pokemon.id}>
                  <PokemonCard pokemon={pokemon} />
                </li>
              ))}
            </ul>
          )}
        </PagedView>
      )}
    </QueryView>
  );
}
