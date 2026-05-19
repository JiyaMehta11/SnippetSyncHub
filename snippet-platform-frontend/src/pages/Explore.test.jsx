import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Explore from './Explore';
import { renderWithRouter } from '../test/testUtils';

vi.mock('../api/apiService', () => ({
  default: {
    get: vi.fn(),
  },
}));

import api from '../api/apiService';

const mockSnippets = [
  {
    id: 1,
    title: 'Public JS Snippet',
    language: 'javascript',
    isPrivate: false,
    User: { username: 'alice' },
  },
  {
    id: 2,
    title: 'Public Python Snippet',
    language: 'python',
    isPrivate: false,
    User: { username: 'bob' },
  },
];

describe('Explore page (integration)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.get.mockResolvedValue({ data: mockSnippets });
  });

  it('loads and displays all public snippets from the API', async () => {
    renderWithRouter(<Explore />);

    expect(api.get).toHaveBeenCalledWith('/snippets/public');

    await waitFor(() => {
      expect(screen.getByText('Public JS Snippet')).toBeInTheDocument();
      expect(screen.getByText('Public Python Snippet')).toBeInTheDocument();
    });

    expect(screen.getByText(/2 total/)).toBeInTheDocument();
  });

  it('filters snippets by search term', async () => {
    const userEvt = userEvent.setup();

    renderWithRouter(<Explore />);

    await waitFor(() => {
      expect(screen.getByText('Public JS Snippet')).toBeInTheDocument();
    });

    const searchInput = screen.getByPlaceholderText('Search by title...');
    await userEvt.type(searchInput, 'Python');

    expect(screen.queryByText('Public JS Snippet')).not.toBeInTheDocument();
    expect(screen.getByText('Public Python Snippet')).toBeInTheDocument();
  });

  it('shows error message when API fails', async () => {
    api.get.mockRejectedValueOnce({
      response: { data: { message: 'Network error' } },
    });

    renderWithRouter(<Explore />);

    await waitFor(() => {
      expect(screen.getByText('Network error')).toBeInTheDocument();
    });
  });
});
