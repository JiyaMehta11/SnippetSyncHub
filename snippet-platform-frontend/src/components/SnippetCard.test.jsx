import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SnippetCard from './SnippetCard';
import { renderWithRouter } from '../test/testUtils';

const mockNavigate = vi.fn();

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

vi.mock('../api/apiService', () => ({
  default: {
    delete: vi.fn(),
  },
}));

const baseSnippet = {
  id: 1,
  title: 'Test Snippet',
  language: 'javascript',
  isPrivate: false,
  UserId: 10,
  User: { username: 'author' },
};

describe('SnippetCard (unit)', () => {
  beforeEach(() => {
    mockNavigate.mockClear();
  });

  it('renders snippet title, language, and author', () => {
    renderWithRouter(<SnippetCard snippet={baseSnippet} />);

    expect(screen.getByText('Test Snippet')).toBeInTheDocument();
    expect(screen.getByText('javascript')).toBeInTheDocument();
    expect(screen.getByText(/author/)).toBeInTheDocument();
    expect(screen.getByText('PUBLIC')).toBeInTheDocument();
  });

  it('shows private badge for private snippets', () => {
    renderWithRouter(
      <SnippetCard snippet={{ ...baseSnippet, isPrivate: true }} />
    );

    expect(screen.getByText('PRIVATE')).toBeInTheDocument();
  });

  it('shows edit and delete for owner', () => {
    const user = { id: 10, username: 'author' };

    renderWithRouter(<SnippetCard snippet={baseSnippet} user={user} />);

    expect(screen.getByRole('button', { name: 'Edit' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Delete' })).toBeInTheDocument();
  });

  it('navigates to edit page when owner clicks Edit', async () => {
    const user = { id: 10, username: 'author' };
    const userEvt = userEvent.setup();

    renderWithRouter(<SnippetCard snippet={baseSnippet} user={user} />);

    await userEvt.click(screen.getByRole('button', { name: 'Edit' }));

    expect(mockNavigate).toHaveBeenCalledWith('/edit/1');
  });
});
