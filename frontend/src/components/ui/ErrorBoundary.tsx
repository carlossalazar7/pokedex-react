import { Component, type ErrorInfo, type ReactNode } from 'react';
import { logger } from '../../errors/logger';
import { Button } from './Button';
import { StateMessage } from './StateMessage';

type ErrorBoundaryProps = {
  children: ReactNode;
};

type ErrorBoundaryState = {
  hasError: boolean;
};

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  override state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  override componentDidCatch(error: Error, info: ErrorInfo): void {
    logger.error(`Error al mostrar la página ${info.componentStack ?? ''}`, error);
  }

  private readonly handleRetry = (): void => {
    this.setState({ hasError: false });
  };

  // Un módulo `lazy` que no se descargó queda en caché como fallido: solo se arregla recargando.
  private readonly handleReload = (): void => {
    window.location.reload();
  };

  override render(): ReactNode {
    if (!this.state.hasError) return this.props.children;
    return (
      <StateMessage
        title="Esta página no se pudo mostrar"
        role="alert"
        actions={
          <>
            <Button onClick={this.handleRetry}>Reintentar</Button>
            <Button variant="secondary" onClick={this.handleReload}>
              Recargar la página
            </Button>
          </>
        }
      >
        <p>Ocurrió un error inesperado. El resto de la aplicación sigue disponible desde el menú.</p>
      </StateMessage>
    );
  }
}
