import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import {
  LoadingSpinner,
  Card,
  StatCard,
  ProgressBar,
  Button,
  Input,
  EmptyState,
  BadgePill,
} from '../components/ui/LoadingSpinner';

describe('LoadingSpinner', () => {
  it('renders with default md size', () => {
    render(<LoadingSpinner />);
    const el = screen.getByRole('status');
    expect(el).toBeInTheDocument();
    expect(el).toHaveAttribute('aria-label', 'Loading');
  });

  it('applies correct size classes', () => {
    render(<LoadingSpinner size="lg" />);
    const el = screen.getByRole('status');
    expect(el.className).toContain('w-12');
  });
});

describe('Card', () => {
  it('renders children', () => {
    render(<Card>Test Content</Card>);
    expect(screen.getByText('Test Content')).toBeInTheDocument();
  });

  it('calls onClick when provided', () => {
    let clicked = false;
    render(<Card onClick={() => { clicked = true; }}>Click me</Card>);
    fireEvent.click(screen.getByText('Click me'));
    expect(clicked).toBe(true);
  });
});

describe('StatCard', () => {
  it('renders label and value', () => {
    render(<StatCard label="Total CO₂" value="500kg" />);
    expect(screen.getByText('Total CO₂')).toBeInTheDocument();
    expect(screen.getByText('500kg')).toBeInTheDocument();
  });

  it('renders subValue when provided', () => {
    render(<StatCard label="Test" value="42" subValue="additional info" />);
    expect(screen.getByText('additional info')).toBeInTheDocument();
  });

  it('shows trend arrow when trend provided', () => {
    render(<StatCard label="Test" value="10" trend={5} />);
    expect(screen.getByText(/5%/)).toBeInTheDocument();
  });
});

describe('ProgressBar', () => {
  it('renders with correct aria attributes', () => {
    render(<ProgressBar value={50} max={100} label="Progress" />);
    const bar = screen.getByRole('progressbar');
    expect(bar).toHaveAttribute('aria-valuenow', '50');
    expect(bar).toHaveAttribute('aria-valuemin', '0');
    expect(bar).toHaveAttribute('aria-valuemax', '100');
  });

  it('clamps value at 100%', () => {
    render(<ProgressBar value={150} max={100} />);
    const bar = screen.getByRole('progressbar');
    expect(bar).toHaveAttribute('aria-valuenow', '100');
  });

  it('shows label when provided', () => {
    render(<ProgressBar value={30} label="My Label" />);
    expect(screen.getByText('My Label')).toBeInTheDocument();
  });
});

describe('Button', () => {
  it('renders children', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByRole('button', { name: 'Click me' })).toBeInTheDocument();
  });

  it('disables when isLoading', () => {
    render(<Button isLoading>Loading</Button>);
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('disables when disabled prop set', () => {
    render(<Button disabled>Disabled</Button>);
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('calls onClick when clicked', () => {
    let count = 0;
    render(<Button onClick={() => count++}>Click</Button>);
    fireEvent.click(screen.getByRole('button'));
    expect(count).toBe(1);
  });
});

describe('Input', () => {
  it('renders label', () => {
    render(<Input label="Email" />);
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
  });

  it('shows error message', () => {
    render(<Input label="Email" error="Email is required" />);
    expect(screen.getByRole('alert')).toHaveTextContent('Email is required');
  });

  it('sets aria-invalid when error present', () => {
    render(<Input label="Email" error="Error" />);
    expect(screen.getByRole('textbox')).toHaveAttribute('aria-invalid', 'true');
  });

  it('shows hint text when no error', () => {
    render(<Input label="Email" hint="Use your work email" />);
    expect(screen.getByText('Use your work email')).toBeInTheDocument();
  });
});

describe('EmptyState', () => {
  it('renders title and description', () => {
    render(<EmptyState title="Nothing here" description="Try adding something" />);
    expect(screen.getByText('Nothing here')).toBeInTheDocument();
    expect(screen.getByText('Try adding something')).toBeInTheDocument();
  });

  it('renders action when provided', () => {
    render(
      <EmptyState title="Empty" action={<button>Add Item</button>} />
    );
    expect(screen.getByRole('button', { name: 'Add Item' })).toBeInTheDocument();
  });
});

describe('BadgePill', () => {
  it('renders label text', () => {
    render(<BadgePill label="Easy" />);
    expect(screen.getByText('Easy')).toBeInTheDocument();
  });
});
