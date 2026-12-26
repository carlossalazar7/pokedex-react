import { useState } from 'react';
import { formatName } from '../../utils/format';
import styles from './PokemonImage.module.css';

type PokemonImageProps = {
  name: string;
  imageUrl: string | null;
  loading?: 'eager' | 'lazy';
};

const ARTWORK_SIZE = 475;

export function PokemonImage({ name, imageUrl, loading = 'lazy' }: PokemonImageProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  if (!imageUrl || imageUrl === failedUrl) {
    return (
      <div className={styles.fallback} role="img" aria-label={`${formatName(name)}, sin imagen`}>
        Sin imagen
      </div>
    );
  }
  return (
    <img
      className={styles.image}
      src={imageUrl}
      alt={formatName(name)}
      width={ARTWORK_SIZE}
      height={ARTWORK_SIZE}
      loading={loading}
      onError={() => setFailedUrl(imageUrl)}
    />
  );
}
