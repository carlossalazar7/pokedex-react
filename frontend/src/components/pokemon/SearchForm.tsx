import { useId } from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';
import { GUEST_USERNAME } from '../../constants/user';
import { useUserSession } from '../../context/userContext';
import { useSyncedDraft } from '../../hooks/useSyncedDraft';
import type { SearchFormValues } from '../../models/pokemon';
import { normalizeName } from '../../utils/format';
import { Button } from '../ui/Button';
import { FilterPanel } from '../ui/FilterPanel';
import { Icon } from '../ui/Icon';
import { TextField } from '../ui/TextField';
import { TypeSelect } from './TypeSelect';

/** Límite de la API de historial. */
const MAX_TERM_LENGTH = 100;

type SearchFormProps = {
  filters: SearchFormValues;
  onSearch: (values: SearchFormValues) => void;
};

export function SearchForm({ filters, onSearch }: SearchFormProps) {
  const hintId = useId();
  const { user } = useUserSession();
  const [name, setName] = useSyncedDraft(filters.name);
  const [type, setType] = useSyncedDraft(filters.type);
  const hasFilters = Boolean(filters.name || filters.type);

  const footer = (
    <>
      <p>
        Tus búsquedas se guardan en el historial como{' '}
        <strong>{user?.username ?? GUEST_USERNAME}</strong>.
        {!user && ' Identifícate en la cabecera para usar tu nombre.'}
      </p>
      {hasFilters && (
        <Link className="tap-target" to={ROUTES.home}>
          Quitar filtros
        </Link>
      )}
    </>
  );

  return (
    <FilterPanel
      label="Buscar Pokémon"
      hint={{ id: hintId, text: 'Nombre exacto, por ejemplo pikachu o mr-mime.' }}
      footer={footer}
      submit={
        <Button type="submit" size="large">
          <Icon name="search" />
          Buscar
        </Button>
      }
      onSubmit={() => onSearch({ name: normalizeName(name), type })}
    >
      <TextField
        label="Buscar Pokémon por nombre"
        variant="segment"
        describedBy={hintId}
        placeholder="Cualquier nombre"
        value={name}
        maxLength={MAX_TERM_LENGTH}
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        onChange={(event) => setName(event.target.value)}
      />
      <TypeSelect value={type} onChange={setType} />
    </FilterPanel>
  );
}
