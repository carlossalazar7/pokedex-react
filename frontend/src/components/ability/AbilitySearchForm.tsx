import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';
import { parseAbilityId } from '../../utils/pokeUrl';
import { Button } from '../ui/Button';
import { FilterPanel } from '../ui/FilterPanel';
import { Icon } from '../ui/Icon';
import { TextField } from '../ui/TextField';

const INVALID_ID_MESSAGE = 'Escribe un número entero mayor que cero, por ejemplo 65.';

export function AbilitySearchForm() {
  const navigate = useNavigate();
  const [rawId, setRawId] = useState('');
  const [hasError, setHasError] = useState(false);

  const handleSubmit = (): void => {
    const id = parseAbilityId(rawId.trim());
    setHasError(id === null);
    if (id !== null) void navigate(ROUTES.ability(id));
  };

  return (
    <FilterPanel
      label="Buscar habilidad por ID"
      width="narrow"
      submit={
        <Button type="submit" size="large">
          <Icon name="search" />
          Buscar
        </Button>
      }
      onSubmit={handleSubmit}
    >
      <TextField
        label="ID de la habilidad"
        variant="segment"
        inputMode="numeric"
        autoComplete="off"
        placeholder="Por ejemplo, 65"
        value={rawId}
        error={hasError ? INVALID_ID_MESSAGE : undefined}
        onChange={(event) => setRawId(event.target.value)}
      />
    </FilterPanel>
  );
}
