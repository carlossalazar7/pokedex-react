import { type SubmitEvent, useEffect, useRef, useState } from 'react';
import { z } from 'zod';
import { useHistoryRepository } from '../../context/historyRepositoryContext';
import { useUserSession } from '../../context/userContext';
import { type StoredUser, storedUserSchema } from '../../models/user';
import { Button } from '../ui/Button';
import { Notice } from '../ui/Notice';
import { TextField } from '../ui/TextField';
import styles from './UserForm.module.css';

type UserFormProps = {
  onDone: () => void;
};

type FieldErrors = Partial<Record<keyof StoredUser, string[]>>;

export function UserForm({ onDone }: UserFormProps) {
  const { scope } = useHistoryRepository();
  const { user, identify, forget } = useUserSession();
  const [username, setUsername] = useState(user?.username ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [isSessionOnly, setIsSessionOnly] = useState(false);
  const usernameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    usernameRef.current?.focus();
  }, []);

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const result = storedUserSchema.safeParse({ username, email });
    if (!result.success) {
      setErrors(z.flattenError(result.error).fieldErrors);
      return;
    }
    setErrors({});
    const isSaved = identify(result.data);
    setIsSessionOnly(!isSaved);
    if (isSaved) onDone();
  };

  const handleForget = (): void => {
    forget();
    onDone();
  };

  return (
    <form className={styles.form} aria-label="Identificación" onSubmit={handleSubmit} noValidate>
      <p className={styles.intro}>
        Sin contraseña: solo sirve para poner nombre a tus búsquedas en el historial.
        {scope === 'shared' && ' Cualquiera que lo abra podrá ver tu usuario y tu correo.'}
      </p>
      <TextField
        ref={usernameRef}
        label="Usuario"
        autoComplete="username"
        value={username}
        error={errors.username?.[0]}
        onChange={(event) => setUsername(event.target.value)}
      />
      <TextField
        label="Correo (opcional)"
        type="email"
        autoComplete="email"
        value={email}
        error={errors.email?.[0]}
        onChange={(event) => setEmail(event.target.value)}
      />
      {isSessionOnly && (
        <Notice tone="warning">
          Tu navegador no permite guardar datos: se te recordará solo hasta cerrar o recargar.
        </Notice>
      )}
      <div className={styles.actions}>
        <Button type="submit">Guardar</Button>
        {user && (
          <Button variant="secondary" onClick={handleForget}>
            Usar como invitado
          </Button>
        )}
      </div>
    </form>
  );
}
