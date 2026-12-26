import { useId } from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';
import { useHistoryUsers } from '../../hooks/useHistoryQueries';
import { useSyncedDraft } from '../../hooks/useSyncedDraft';
import type { HistoryUser } from '../../models/history';
import { Button } from '../ui/Button';
import { FilterPanel } from '../ui/FilterPanel';
import { TextField } from '../ui/TextField';

type HistoryFilterFormProps = {
  user: string;
  onFilter: (user: string) => void;
};

function describeUser({ id, email, searchCount }: HistoryUser): string {
  const searches = searchCount === 1 ? '1 búsqueda' : `${searchCount} búsquedas`;
  return [`ID ${id}`, email, searches].filter(Boolean).join(' · ');
}

export function HistoryFilterForm({ user, onFilter }: HistoryFilterFormProps) {
  const hintId = useId();
  const suggestionsId = useId();
  const [draft, setDraft] = useSyncedDraft(user);
  const { data: users = [], isError } = useHistoryUsers();

  const hintText = isError
    ? 'ID, nombre de usuario o correo. Las sugerencias no están disponibles ahora.'
    : 'ID, nombre de usuario o correo.';

  return (
    <FilterPanel
      label="Filtrar historial por usuario"
      width="narrow"
      hint={{ id: hintId, text: hintText }}
      footer={
        user && (
          <>
            <p>
              Mostrando solo las búsquedas de <strong>{user}</strong>.
            </p>
            <Link className="tap-target" to={ROUTES.history}>
              Ver todos los usuarios
            </Link>
          </>
        )
      }
      submit={
        <Button type="submit" size="large">
          Filtrar
        </Button>
      }
      onSubmit={() => onFilter(draft.trim())}
    >
      <TextField
        label="Usuario"
        variant="segment"
        describedBy={hintId}
        placeholder="Cualquier usuario"
        list={suggestionsId}
        value={draft}
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        onChange={(event) => setDraft(event.target.value)}
      />
      <datalist id={suggestionsId}>
        {users.map((historyUser) => (
          <option key={historyUser.id} value={historyUser.username}>
            {describeUser(historyUser)}
          </option>
        ))}
      </datalist>
    </FilterPanel>
  );
}
