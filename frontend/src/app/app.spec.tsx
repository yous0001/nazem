import { render, screen } from '@testing-library/react';
import { App } from './app';
import '../lib/i18n';

describe('App', () => {
  it('renders the Nazem shell and navigation links', () => {
    render(<App />);

    expect(screen.getAllByText('Nazem').length).toBeGreaterThan(0);
    expect(screen.getByRole('link', { name: 'Today' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Tasks' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Focus' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Settings' })).toBeInTheDocument();
  });
});
