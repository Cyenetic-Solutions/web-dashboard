import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ApiError } from '@/services/http';
import { ErrorState } from './States';

describe('ErrorState', () => {
  it('shows session expired message and Reload page button instead of Retry for expired JWT errors', () => {
    const onRetry = vi.fn();
    render(
      <ErrorState
        error={new ApiError(401, 'Your authentication token (JWT) has expired. Reload the page to sign in again.', 'EXPIRED')}
        onRetry={onRetry}
      />,
    );
    expect(screen.getByText('Session expired')).toBeInTheDocument();
    expect(screen.getByText(/authentication token \(JWT\) has expired/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reload page' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Retry' })).not.toBeInTheDocument();
    expect(screen.queryByText('Request failed')).not.toBeInTheDocument();
  });

  it('shows detailed reason and Reload page button instead of Retry for non-auth errors', () => {
    const onRetry = vi.fn();
    render(<ErrorState error={new ApiError(503, 'Service unavailable')} onRetry={onRetry} />);
    expect(screen.getByText('Request failed')).toBeInTheDocument();
    expect(screen.getByText('The backend service is temporarily unavailable.')).toBeInTheDocument();
    expect(screen.getByText('HTTP 503')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reload page' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Retry' })).not.toBeInTheDocument();
  });
});
