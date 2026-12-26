import { toAppError } from '../../errors/AppError';
import { Button } from './Button';
import { StateMessage } from './StateMessage';

type ErrorStateProps = {
  title: string;
  error: unknown;
  isRetrying: boolean;
  onRetry: () => void;
};

export function ErrorState({ title, error, isRetrying, onRetry }: ErrorStateProps) {
  return (
    <StateMessage
      title={title}
      role="alert"
      actions={<Button onClick={onRetry}>{isRetrying ? 'Reintentando…' : 'Reintentar'}</Button>}
    >
      <p>{toAppError(error).message}</p>
    </StateMessage>
  );
}
