import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TextField } from './TextField';

describe('TextField', () => {
  it('sin ayuda ni error no tiene descripción ni se marca como no válido', () => {
    render(<TextField label="Usuario" />);
    const input = screen.getByRole('textbox', { name: 'Usuario' });
    expect(input).toBeValid();
    expect(input).not.toHaveAttribute('aria-describedby');
  });

  it('conserva la ayuda externa cuando además hay un error', () => {
    render(
      <>
        <TextField label="Usuario" variant="segment" describedBy="ayuda" error="Falta el usuario." />
        <p id="ayuda">ID o nombre.</p>
      </>,
    );
    const input = screen.getByRole('textbox', { name: 'Usuario' });
    expect(input).toBeInvalid();
    expect(input).toHaveAccessibleDescription('ID o nombre. Falta el usuario.');
    expect(screen.getByRole('alert')).toHaveTextContent('Falta el usuario.');
  });
});
