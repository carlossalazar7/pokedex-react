import { useLocation, useParams } from 'react-router-dom';
import { PokemonProfile } from '../components/pokemon/PokemonProfile';
import { BackLink } from '../components/ui/BackLink';
import { ButtonLink } from '../components/ui/Button';
import { NotFoundMessage } from '../components/ui/NotFoundMessage';
import { PageSkeleton } from '../components/ui/PageSkeleton';
import { QueryView } from '../components/ui/QueryView';
import { ROUTES } from '../constants/routes';
import { usePokemon } from '../hooks/usePokemonQueries';
import { formatName, normalizeName } from '../utils/format';
import { readListSearch } from '../utils/searchParams';

const DETAIL_BLOCKS = 2;

export function PokemonPage() {
  const params = useParams();
  const location = useLocation();
  const name = normalizeName(params.name ?? '');
  const query = usePokemon(name);

  return (
    <>
      <BackLink to={{ pathname: ROUTES.home, search: readListSearch(location.state) }}>
        Volver a los Pokémon
      </BackLink>
      <QueryView
        query={query}
        skeleton={
          <PageSkeleton
            documentTitle={formatName(name)}
            label="Cargando Pokémon"
            variant="detail"
            count={DETAIL_BLOCKS}
          />
        }
        errorTitle="No se pudo cargar el Pokémon"
        notFound={
          <NotFoundMessage
            title="Pokémon no encontrado"
            actions={<ButtonLink to={ROUTES.home}>Buscar otro Pokémon</ButtonLink>}
          >
            No existe ningún Pokémon llamado «{name}».
          </NotFoundMessage>
        }
      >
        {(pokemon) => <PokemonProfile pokemon={pokemon} />}
      </QueryView>
    </>
  );
}
