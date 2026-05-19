import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import { Routes, Route } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import { AuthContext } from '../context/AuthContext';
import { renderWithRouter } from '../test/testUtils';

function renderProtectedRoute(authValue) {
  return renderWithRouter(
    <AuthContext.Provider value={authValue}>
      <Routes>
        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<div>Protected Content</div>} />
        </Route>
        <Route path="/login" element={<div>Login Page</div>} />
      </Routes>
    </AuthContext.Provider>
  );
}

describe('ProtectedRoute (unit)', () => {
  it('shows loading when auth is loading', () => {
    renderProtectedRoute({ user: null, loading: true });

    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });

  it('renders child route when user is authenticated', () => {
    renderProtectedRoute({
      user: { id: 1, username: 'tester' },
      loading: false,
    });

    expect(screen.getByText('Protected Content')).toBeInTheDocument();
  });

  it('redirects to login when user is not authenticated', () => {
    renderProtectedRoute({ user: null, loading: false });

    expect(screen.getByText('Login Page')).toBeInTheDocument();
  });
});
