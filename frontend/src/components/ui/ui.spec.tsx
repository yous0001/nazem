import { fireEvent, render, screen } from '@testing-library/react';
import { Alert, Badge, Button, TimePicker } from './index';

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

  it('opens TimePicker popover and selects a new hour and minute', () => {
    const onChange = vi.fn();
    render(<TimePicker value="09:00" onChange={onChange} ariaLabel="Start time" />);

    fireEvent.click(screen.getByRole('button', { name: 'Start time' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '14' }));
    expect(onChange).toHaveBeenCalledWith('14:00');
  });
});
