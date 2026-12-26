import { useParams } from 'react-router-dom';
import { AbilityProfile } from '../components/ability/AbilityProfile';
import { BackLink } from '../components/ui/BackLink';
import { ButtonLink } from '../components/ui/Button';
import { NotFoundMessage } from '../components/ui/NotFoundMessage';
import { PageSkeleton } from '../components/ui/PageSkeleton';
import { QueryView } from '../components/ui/QueryView';
import { ROUTES } from '../constants/routes';
import { useAbility } from '../hooks/useAbilityQueries';
import { parseAbilityId } from '../utils/pokeUrl';

type AbilityContentProps = {
  id: number;
};

const backToList = <ButtonLink to={ROUTES.abilities}>Ver todas las habilidades</ButtonLink>;

function AbilityContent({ id }: AbilityContentProps) {
  const query = useAbility(id);

  return (
    <QueryView
      query={query}
      skeleton={
        <PageSkeleton
          documentTitle={`Habilidad ${id}`}
          label="Cargando habilidad"
          variant="rows"
        />
      }
      errorTitle="No se pudo cargar la habilidad"
      notFound={
        <NotFoundMessage title="Habilidad no encontrada" actions={backToList}>
          El ID {id} es válido, pero ninguna habilidad lo usa.
        </NotFoundMessage>
      }
    >
      {(ability) => <AbilityProfile ability={ability} />}
    </QueryView>
  );
}

export function AbilityPage() {
  const params = useParams();
  // PokéAPI también acepta nombres en esta ruta; aquí solo se admite el identificador.
  const id = parseAbilityId(params.id);

  if (id === null) {
    return (
      <NotFoundMessage title="ID de habilidad no válido" actions={backToList}>
        «{params.id}» no es un identificador. Debe ser un número entero mayor que cero.
      </NotFoundMessage>
    );
  }
  return (
    <>
      <BackLink to={ROUTES.abilities}>Volver a las habilidades</BackLink>
      <AbilityContent id={id} />
    </>
  );
}
