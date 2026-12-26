import { type KeyboardEvent, useRef, useState } from 'react';
import { useUserSession } from '../../context/userContext';
import { Button } from '../ui/Button';
import { Icon } from '../ui/Icon';
import { UserForm } from './UserForm';
import styles from './UserMenu.module.css';

const PANEL_ID = 'panel-usuario';

export function UserMenu() {
  const { user } = useUserSession();
  const [isOpen, setIsOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  const handleClose = (): void => {
    setIsOpen(false);
    toggleRef.current?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
    if (event.key === 'Escape' && isOpen) handleClose();
  };

  return (
    <div className={styles.menu} onKeyDown={handleKeyDown}>
      <Button
        ref={toggleRef}
        variant="secondary"
        size="compact"
        aria-expanded={isOpen}
        aria-controls={isOpen ? PANEL_ID : undefined}
        aria-label={user ? `Usuario: ${user.username}. Cambiar` : undefined}
        onClick={() => setIsOpen((wasOpen) => !wasOpen)}
      >
        <Icon name="user" />
        <span className={styles.name}>{user ? user.username : 'Identificarse'}</span>
      </Button>
      {isOpen && (
        <div id={PANEL_ID} className={styles.panel}>
          <UserForm onDone={handleClose} />
        </div>
      )}
    </div>
  );
}
