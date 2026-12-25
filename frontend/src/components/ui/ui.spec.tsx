import { fireEvent, render, screen } from '@testing-library/react';
import { Alert, Badge, Button, DurationPicker, TimePicker } from './index';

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

  it('opens TimePicker popover and selects AM/PM hour and minute', () => {
    const onChange = vi.fn();
    render(<TimePicker value="09:00" onChange={onChange} ariaLabel="Start time" />);

    fireEvent.click(screen.getByRole('button', { name: 'Start time' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'PM' }));
    expect(onChange).toHaveBeenCalledWith('21:00');

    fireEvent.click(screen.getByRole('button', { name: '02' }));
    expect(onChange).toHaveBeenCalledWith('02:00');
  });

  it('increments hours and minutes with DurationPicker', () => {
    const onChange = vi.fn();
    render(<DurationPicker valueMinutes={90} minuteStep={15} onChange={onChange} />);

    expect(screen.getByText('1h')).toBeInTheDocument();
    expect(screen.getByText('30m')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Increase hours' }));
    expect(onChange).toHaveBeenCalledWith(150);

    fireEvent.click(screen.getByRole('button', { name: 'Increase minutes' }));
    expect(onChange).toHaveBeenCalledWith(105);
  });
});
