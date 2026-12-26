import { Link, type LinkProps } from 'react-router-dom';
import { Icon } from './Icon';

type BackLinkProps = Pick<LinkProps, 'to' | 'children'>;

/** `data-back-link` ajusta el espaciado en `Layout`. */
export function BackLink({ to, children }: BackLinkProps) {
  return (
    <p data-back-link>
      <Link to={to} className="tap-target">
        <Icon name="chevronLeft" />
        {children}
      </Link>
    </p>
  );
}
