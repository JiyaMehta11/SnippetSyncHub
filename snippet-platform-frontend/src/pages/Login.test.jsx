import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import Login from './Login';
import { AuthContext } from '../context/AuthContext';

vi.mock('../api/apiService', () => ({
  default: {
    post: vi.fn(),
  },
}));

import api from '../api/apiService';

const mockLogin = vi.fn();

function renderLogin() {
  return render(
    <MemoryRouter>
      <AuthContext.Provider
        value={{
          user: null,
          loading: false,
          login: mockLogin,
          logout: vi.fn(),
        }}
      >
        <Login />
      </AuthContext.Provider>
    </MemoryRouter>
  );
}

describe('Login page (integration)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('submits credentials and calls login on success', async () => {
    api.post.mockResolvedValueOnce({
      data: {
        token: 'fake-token',
        id: 1,
        username: 'tester',
      },
    });

    const user = userEvent.setup();
    renderLogin();

    await user.type(screen.getByPlaceholderText('Email'), 'test@example.com');
    await user.type(screen.getByPlaceholderText('Password'), 'Password1!');
    await user.click(screen.getByRole('button', { name: 'Login' }));

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith('/auth/login', {
        email: 'test@example.com',
        password: 'Password1!',
      });
      expect(mockLogin).toHaveBeenCalledWith({
        token: 'fake-token',
        id: 1,
        username: 'tester',
      });
    });
  });

  it('shows error message on failed login', async () => {
    api.post.mockRejectedValueOnce({
      response: { data: { message: 'Invalid email or password' } },
    });

    const user = userEvent.setup();
    renderLogin();

    await user.type(screen.getByPlaceholderText('Email'), 'wrong@test.com');
    await user.type(screen.getByPlaceholderText('Password'), 'Password1!');
    await user.click(screen.getByRole('button', { name: 'Login' }));

    await waitFor(() => {
      expect(screen.getByText('Invalid email or password')).toBeInTheDocument();
    });
  });
});
