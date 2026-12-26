import { Link } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';
import type { AbilityDetail, AbilityPokemon, LocalizedText } from '../../models/ability';
import { formatGeneration, formatName } from '../../utils/format';
import { PageHeading } from '../ui/PageHeading';
import { Panel } from '../ui/Panel';
import styles from './AbilityProfile.module.css';

type AbilityProfileProps = {
  ability: AbilityDetail;
};

type AbilityTextProps = {
  title: string;
  content: LocalizedText | null;
};

type AbilityPokemonListProps = {
  pokemon: readonly AbilityPokemon[];
};

function AbilityText({ title, content }: AbilityTextProps) {
  return (
    <Panel title={title}>
      {content ? (
        <p className={styles.text} lang={content.language}>
          {content.text}
        </p>
      ) : (
        <p>PokéAPI no tiene este texto para la habilidad.</p>
      )}
      {content?.language === 'en' && (
        <p className={styles.note}>Texto en inglés: PokéAPI no lo ofrece en español.</p>
      )}
    </Panel>
  );
}

function AbilityPokemonList({ pokemon }: AbilityPokemonListProps) {
  return (
    <Panel title="Pokémon que la tienen">
      {pokemon.length === 0 && <p>Ningún Pokémon de PokéAPI tiene esta habilidad.</p>}
      <ul className={styles.pokemon}>
        {pokemon.map(({ name, isHidden }) => (
          <li key={name}>
            <Link className="tap-target" to={ROUTES.pokemon(name)}>
              {formatName(name)}
            </Link>
            {isHidden && <span className={styles.note}>(oculta)</span>}
          </li>
        ))}
      </ul>
    </Panel>
  );
}

export function AbilityProfile({ ability }: AbilityProfileProps) {
  return (
    <article className={styles.profile}>
      <PageHeading title={formatName(ability.name)}>
        {ability.spanishName && <>En español: {ability.spanishName} · </>}
        ID {ability.id} · Generación {formatGeneration(ability.generation)}
      </PageHeading>
      <div className={styles.texts}>
        <AbilityText title="Efecto" content={ability.effect} />
        <AbilityText title="Descripción en el juego" content={ability.description} />
      </div>
      <AbilityPokemonList pokemon={ability.pokemon} />
    </article>
  );
}
