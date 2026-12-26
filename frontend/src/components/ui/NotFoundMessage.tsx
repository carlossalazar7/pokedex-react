import type { ReactNode } from 'react';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { StateMessage } from './StateMessage';

type NotFoundMessageProps = {
  title: string;
  actions: ReactNode;
  children: ReactNode;
};

export function NotFoundMessage({ title, actions, children }: NotFoundMessageProps) {
  useDocumentTitle(title);
  return (
    <StateMessage title={title} headingLevel="h1" actions={actions}>
      <p>{children}</p>
    </StateMessage>
  );
}
