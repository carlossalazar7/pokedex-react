import { ButtonLink } from '../components/ui/Button';
import { NotFoundMessage } from '../components/ui/NotFoundMessage';
import { ROUTES } from '../constants/routes';

export function NotFoundPage() {
  return (
    <NotFoundMessage
      title="Página no encontrada"
      actions={<ButtonLink to={ROUTES.home}>Ir al inicio</ButtonLink>}
    >
      La dirección no corresponde a ninguna página de la Pokédex.
    </NotFoundMessage>
  );
}
