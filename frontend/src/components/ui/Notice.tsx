import type { ReactNode } from 'react';
import { Icon } from './Icon';
import styles from './Notice.module.css';

type NoticeProps = {
  tone?: 'info' | 'warning';
  onDismiss?: () => void;
  children: ReactNode;
};

export function Notice({ tone = 'info', onDismiss, children }: NoticeProps) {
  const isWarning = tone === 'warning';
  return (
    <div className={`${styles.notice} ${isWarning ? styles.warning : ''}`} role="status">
      <div className={styles.content}>
        {isWarning && <Icon name="alert" />}
        <p>{children}</p>
      </div>
      {onDismiss && (
        <button type="button" className={`tap-target ${styles.dismiss}`} onClick={onDismiss}>
          Cerrar aviso
        </button>
      )}
    </div>
  );
}
