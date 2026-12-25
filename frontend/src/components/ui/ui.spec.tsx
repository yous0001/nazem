import { render, screen } from '@testing-library/react';
import { Alert, Badge, Button } from './index';

describe('UI base components', () => {
  it('renders Button with loading state disabled', () => {
    render(<Button loading>Save</Button>);
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();
  });

  it('renders Badge and Alert variants', () => {
    render(
      <>
        <Badge variant="success">Done</Badge>
        <Alert variant="warning">Conflict detected</Alert>
      </>,
    );
    expect(screen.getByText('Done')).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('Conflict detected');
  });
});
