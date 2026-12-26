import { useSearchParams } from 'react-router-dom';
import { HistoryFilterForm } from '../components/history/HistoryFilterForm';
import { HistoryTable } from '../components/history/HistoryTable';
import { ButtonLink } from '../components/ui/Button';
import { Notice } from '../components/ui/Notice';
import { PagedView } from '../components/ui/PagedView';
import { PageHeading } from '../components/ui/PageHeading';
import { QueryView } from '../components/ui/QueryView';
import { Skeleton } from '../components/ui/Skeleton';
import { StateMessage } from '../components/ui/StateMessage';
import { ROUTES, SEARCH_PARAMS } from '../constants/routes';
import { useHistoryRepository } from '../context/historyRepositoryContext';
import { useSearchHistory } from '../hooks/useHistoryQueries';
import { parsePageParam } from '../utils/pagination';
import { buildUserParams } from '../utils/searchParams';

const ITEM_LABELS = { one: 'búsqueda', other: 'búsquedas' };

type NoSearchesProps = {
  user: string;
};

function NoSearches({ user }: NoSearchesProps) {
  if (!user) {
    return (
      <StateMessage
        title="Aún no hay búsquedas"
        actions={<ButtonLink to={ROUTES.home}>Buscar un Pokémon</ButtonLink>}
      />
    );
  }
  return (
    <StateMessage
      title="Sin búsquedas de este usuario"
      actions={<ButtonLink to={ROUTES.history}>Ver todo el historial</ButtonLink>}
    >
      <p>
        No hay búsquedas de «{user}». El ID, el nombre o el correo deben coincidir por completo.
      </p>
    </StateMessage>
  );
}

export function HistoryPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { scope } = useHistoryRepository();
  const user = searchParams.get(SEARCH_PARAMS.user)?.trim() ?? '';
  const page = parsePageParam(searchParams.get(SEARCH_PARAMS.page));
  const query = useSearchHistory({ user, page });

  return (
    <>
      <PageHeading title="Historial">Búsquedas de Pokémon realizadas en la aplicación.</PageHeading>
      {scope === 'browser' && (
        <Notice>
          <strong>Modo demostración.</strong> Este historial solo está en tu navegador: no se
          comparte con otros usuarios e incluye algunos registros de ejemplo.
        </Notice>
      )}
      <HistoryFilterForm
        user={user}
        onFilter={(nextUser) => setSearchParams(buildUserParams(nextUser))}
      />
      <QueryView
        query={query}
        skeleton={<Skeleton label="Cargando historial" variant="rows" />}
        errorTitle="No se pudo cargar el historial"
      >
        {(results) => (
          <PagedView page={results} itemLabels={ITEM_LABELS} empty={<NoSearches user={user} />}>
            {(items) => <HistoryTable records={items} />}
          </PagedView>
        )}
      </QueryView>
    </>
  );
}
