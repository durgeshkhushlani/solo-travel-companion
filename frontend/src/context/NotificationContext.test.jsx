import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import { NotificationProvider } from './NotificationContext.jsx';
import { AuthContext } from './AuthContext.jsx';
import * as messagesApi from '../api/messages.js';

vi.mock('../api/messages.js');

const show = (user) =>
  render(
    <AuthContext.Provider value={{ user, loading: false, logout: () => {} }}>
      <NotificationProvider>
        <MemoryRouter><Navbar /></MemoryRouter>
      </NotificationProvider>
    </AuthContext.Provider>
  );

describe('Chat link in the top bar', () => {
  beforeEach(() => vi.resetAllMocks());

  it('is_named_chat_and_shows_the_total_unread_count_before_the_chat_is_opened', async () => {
    messagesApi.listConversations.mockResolvedValue({
      items: [{ user: { id: 'a' }, unread: 2 }, { user: { id: 'b' }, unread: 1 }],
    });

    show({ id: 'u1', name: 'Dee', role: 'USER' });

    expect(await screen.findByLabelText('3 unread messages')).toHaveTextContent('3');
    expect(screen.getByRole('link', { name: /^Chat/ })).toHaveAttribute('href', '/chat');
    expect(screen.queryByText('Private Chat')).not.toBeInTheDocument();
  });

  it('shows_no_badge_when_everything_is_read', async () => {
    messagesApi.listConversations.mockResolvedValue({ items: [{ user: { id: 'a' }, unread: 0 }] });

    show({ id: 'u1', name: 'Dee', role: 'USER' });

    await waitFor(() => expect(messagesApi.listConversations).toHaveBeenCalled());
    expect(screen.queryByLabelText(/unread messages/)).not.toBeInTheDocument();
  });

  it('does_not_ask_for_conversations_when_logged_out', () => {
    show(null);

    expect(messagesApi.listConversations).not.toHaveBeenCalled();
  });
});
