import { useSearchParams } from 'react-router-dom';
import { AbilityList } from '../components/ability/AbilityList';
import { AbilitySearchForm } from '../components/ability/AbilitySearchForm';
import { PagedView } from '../components/ui/PagedView';
import { PageHeading } from '../components/ui/PageHeading';
import { QueryView } from '../components/ui/QueryView';
import { Skeleton } from '../components/ui/Skeleton';
import { StateMessage } from '../components/ui/StateMessage';
import { ABILITY_PAGE_SIZE } from '../constants/pagination';
import { SEARCH_PARAMS } from '../constants/routes';
import { useAbilities } from '../hooks/useAbilityQueries';
import { parsePageParam } from '../utils/pagination';

const ITEM_LABELS = { one: 'habilidad', other: 'habilidades' };

export function AbilitiesPage() {
  const [searchParams] = useSearchParams();
  const query = useAbilities(parsePageParam(searchParams.get(SEARCH_PARAMS.page)));

  return (
    <>
      <PageHeading title="Habilidades">
        Consulta el listado o abre una habilidad directamente por su identificador.
      </PageHeading>
      <AbilitySearchForm />
      <QueryView
        query={query}
        skeleton={
          <Skeleton label="Cargando habilidades" variant="tiles" count={ABILITY_PAGE_SIZE} />
        }
        errorTitle="No se pudieron cargar las habilidades"
      >
        {(page) => (
          <PagedView
            page={page}
            itemLabels={ITEM_LABELS}
            empty={<StateMessage title="No hay habilidades disponibles" />}
          >
            {(items) => <AbilityList abilities={items} />}
          </PagedView>
        )}
      </QueryView>
    </>
  );
}
