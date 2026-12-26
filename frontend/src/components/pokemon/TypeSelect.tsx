import { useId } from 'react';
import { usePokemonTypes } from '../../hooks/usePokemonQueries';
import { formatType } from '../../utils/format';
import fieldStyles from '../ui/Field.module.css';
import { FieldError } from '../ui/FieldError';
import { Icon } from '../ui/Icon';
import styles from './TypeSelect.module.css';

type TypeSelectProps = {
  value: string;
  onChange: (type: string) => void;
};

export function TypeSelect({ value, onChange }: TypeSelectProps) {
  const id = useId();
  const errorId = `${id}-error`;
  const { data: types = [], isError, refetch } = usePokemonTypes();
  // El tipo puede venir de la URL antes de que cargue la lista (o no estar en ella).
  const options = value && !types.includes(value) ? [value, ...types] : types;

  return (
    <div className={fieldStyles.segment}>
      <label htmlFor={id}>Filtrar por tipo</label>
      <select
        id={id}
        value={value}
        aria-describedby={isError ? errorId : undefined}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="">Todos los tipos</option>
        {options.map((type) => (
          <option key={type} value={type}>
            {formatType(type)}
          </option>
        ))}
      </select>
      <span className={fieldStyles.arrow}>
        <Icon name="chevronDown" />
      </span>
      {isError && (
        <FieldError id={errorId} role="status">
          <p>No se pudieron cargar los tipos.</p>
          <button
            type="button"
            className={`tap-target ${styles.retry}`}
            onClick={() => void refetch()}
          >
            Cargar tipos de nuevo
          </button>
        </FieldError>
      )}
    </div>
  );
}
