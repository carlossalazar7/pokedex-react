import styles from './Skeleton.module.css';

type SkeletonProps = {
  label: string;
  variant: 'cards' | 'tiles' | 'rows' | 'detail';
  count?: number;
};

const DEFAULT_COUNT = 6;

export function Skeleton({ label, variant, count = DEFAULT_COUNT }: SkeletonProps) {
  const placeholders = Array.from({ length: count }, (_, index) => index);
  return (
    <div role="status">
      <span className="visually-hidden">{label}</span>
      <div className={styles[variant]} aria-hidden="true">
        {placeholders.map((placeholder) => (
          <span key={placeholder} className={styles.block} />
        ))}
      </div>
    </div>
  );
}
