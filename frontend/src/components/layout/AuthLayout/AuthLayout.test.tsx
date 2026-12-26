import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AuthLayout } from './AuthLayout';

describe('AuthLayout (M6)', () => {
  it('não exibe links para páginas que ainda não existem', () => {
    render(<AuthLayout>conteúdo</AuthLayout>);

    const links = screen.getAllByRole('link');
    expect(links).toHaveLength(1);
    expect(links[0]).toHaveAttribute('href', '/');
    expect(screen.queryByRole('navigation', { name: 'Links institucionais' })).not.toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toHaveTextContent('Kairo Labs Ltda.');
  });
});
