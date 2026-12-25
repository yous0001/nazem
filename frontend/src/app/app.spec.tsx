import { render, screen } from '@testing-library/react';
import { App } from './app';
import '../lib/i18n';

describe('App', () => {
  it('renders the Nazem landing page at root', () => {
    render(<App />);

    expect(screen.getAllByText('Nazem').length).toBeGreaterThan(0);
    expect(screen.getByRole('link', { name: 'Features' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Pricing' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Today' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Tasks' })).toBeInTheDocument();
  });
});
