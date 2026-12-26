import { useSearchParams } from 'react-router-dom';
import { PokemonResults } from '../components/pokemon/PokemonResults';
import { SearchForm } from '../components/pokemon/SearchForm';
import { Notice } from '../components/ui/Notice';
import { PageHeading } from '../components/ui/PageHeading';
import { useRecordSearch } from '../hooks/useRecordSearch';
import type { SearchFormValues } from '../models/pokemon';
import { buildFilterParams, readSearchFilters } from '../utils/searchParams';

export function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { recordSearch, hasFailed, dismissFailure } = useRecordSearch();
  const filters = readSearchFilters(searchParams);

  // El registro ocurre al enviar, no al leer la URL: recargar o paginar no es buscar.
  const handleSearch = (values: SearchFormValues): void => {
    setSearchParams(buildFilterParams(values));
    recordSearch(values);
  };

  return (
    <>
      <PageHeading title="Pokémon">Busca por nombre, por tipo o por ambos a la vez.</PageHeading>
      <SearchForm filters={filters} onSearch={handleSearch} />
      {hasFailed && (
        <Notice tone="warning" onDismiss={dismissFailure}>
          La búsqueda no se guardó en el historial. Los resultados no se ven afectados.
        </Notice>
      )}
      <PokemonResults filters={filters} />
    </>
  );
}
