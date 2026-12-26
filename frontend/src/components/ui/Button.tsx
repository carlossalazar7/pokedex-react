import type { ComponentPropsWithRef } from 'react';
import { Link, type LinkProps } from 'react-router-dom';
import styles from './Button.module.css';

type ButtonAppearance = {
  variant?: 'primary' | 'secondary';
  size?: 'compact' | 'regular' | 'large';
};

type ButtonProps = Omit<ComponentPropsWithRef<'button'>, 'className'> & ButtonAppearance;

type ButtonLinkProps = Omit<LinkProps, 'className'> & ButtonAppearance;

function getClassName({ variant = 'primary', size = 'regular' }: ButtonAppearance): string {
  return `${styles.button} ${styles[variant]} ${styles[size]}`;
}

export function Button({ variant, size, type = 'button', ...buttonProps }: ButtonProps) {
  return <button {...buttonProps} type={type} className={getClassName({ variant, size })} />;
}

export function ButtonLink({ variant, size, ...linkProps }: ButtonLinkProps) {
  return <Link {...linkProps} className={getClassName({ variant, size })} />;
}
