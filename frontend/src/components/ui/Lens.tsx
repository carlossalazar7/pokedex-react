import styles from './Lens.module.css';

type LensProps = {
  tone?: 'brand' | 'muted';
};

export function Lens({ tone = 'brand' }: LensProps) {
  return (
    <svg className={`${styles.lens} ${styles[tone]}`} viewBox="0 0 26 26" aria-hidden="true">
      <circle className={styles.shell} cx="13" cy="13" r="12" />
      <circle className={styles.glass} cx="13" cy="13" r="8" />
      <circle className={styles.glint} cx="10.4" cy="10" r="2.2" />
    </svg>
  );
}
