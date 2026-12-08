import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import userEvent from '@testing-library/user-event';
import Assistant from './Assistant.jsx';
import * as aiApi from '../api/ai.js';
import { AuthContext } from '../context/AuthContext.jsx';
import { renderAt, alice } from '../test/render.jsx';
import { MAX_SAVED_MESSAGES, clearAllChats, loadChat, saveChat } from '../utils/assistantChat.js';

vi.mock('../api/ai.js');

async function ask(text) {
  await userEvent.type(screen.getByLabelText('Ask the Travel Assistant'), text);
  await userEvent.click(screen.getByRole('button', { name: 'Send' }));
}

describe('Assistant page', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    localStorage.clear();
  });

  it('posts_the_user_message_and_shows_the_reply', async () => {
    aiApi.askAssistant.mockResolvedValue({ reply: 'Try Hampi in March', steps: 1 });
    renderAt(<Assistant />);

    await ask('Where to trek?');

    expect(await screen.findByText('Try Hampi in March')).toBeInTheDocument();
    expect(aiApi.askAssistant).toHaveBeenCalledWith([{ role: 'user', content: 'Where to trek?' }]);
  });

  it('sends_the_whole_conversation_on_the_second_question', async () => {
    aiApi.askAssistant.mockResolvedValueOnce({ reply: 'Hampi', steps: 1 }).mockResolvedValueOnce({ reply: 'March', steps: 1 });
    renderAt(<Assistant />);

    await ask('Where?');
    await screen.findByText('Hampi');
    await ask('When?');

    expect(await screen.findByText('March')).toBeInTheDocument();
    expect(aiApi.askAssistant).toHaveBeenLastCalledWith([
      { role: 'user', content: 'Where?' },
      { role: 'assistant', content: 'Hampi' },
      { role: 'user', content: 'When?' },
    ]);
  });

  it('shows_a_friendly_message_when_the_assistant_is_unavailable', async () => {
    aiApi.askAssistant.mockRejectedValue({ response: { status: 503, data: { error: 'no key' } } });
    renderAt(<Assistant />);

    await ask('hello');

    expect(await screen.findByRole('alert')).toHaveTextContent(/not available/i);
  });
});

describe('Assistant page: from Explore and formatting', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    localStorage.clear();
  });

  it('shows_a_friendly_note_when_the_person_came_from_explore', () => {
    render(
      <AuthContext.Provider value={{ user: alice, loading: false }}>
        <MemoryRouter initialEntries={[{ pathname: '/assistant', state: { fromExplore: true } }]}>
          <Assistant />
        </MemoryRouter>
      </AuthContext.Provider>
    );

    expect(screen.getByText(/Couldn't find the right trip/)).toBeInTheDocument();
  });

  it('shows_the_assistants_bold_and_bullets_without_raw_stars', async () => {
    aiApi.askAssistant.mockResolvedValue({ reply: 'One trek:\n* **Title:** Kedarkantha', steps: 2 });
    renderAt(<Assistant />);

    await ask('trek?');

    expect(await screen.findByText('Title:')).toBeInTheDocument();
    expect(document.body).not.toHaveTextContent('**');
  });
});

describe('Assistant page: remembers the conversation', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    localStorage.clear();
  });

  it('shows_the_earlier_conversation_after_the_page_is_opened_again', async () => {
    aiApi.askAssistant.mockResolvedValue({ reply: 'Try Hampi', steps: 1 });
    const first = renderAt(<Assistant />);
    await ask('Where to trek?');
    await screen.findByText('Try Hampi');
    first.unmount();

    renderAt(<Assistant />);

    expect(screen.getByText('Where to trek?')).toBeInTheDocument();
    expect(screen.getByText('Try Hampi')).toBeInTheDocument();
  });

  it('keeps_each_users_conversation_separate', async () => {
    saveChat('someone-else', [{ role: 'user', content: 'Private question' }]);

    renderAt(<Assistant />);

    expect(screen.queryByText('Private question')).not.toBeInTheDocument();
  });

  it('starts_fresh_when_new_chat_is_pressed_and_forgets_it', async () => {
    saveChat(alice.id, [{ role: 'user', content: 'Old question' }]);
    renderAt(<Assistant />);

    await userEvent.click(screen.getByRole('button', { name: 'New chat' }));

    expect(screen.queryByText('Old question')).not.toBeInTheDocument();
    expect(loadChat(alice.id)).toEqual([]);
  });

  it('ignores_damaged_saved_data', () => {
    localStorage.setItem(`stc.assistant.${alice.id}`, '{not json');

    renderAt(<Assistant />);

    expect(screen.getByText(/Ask about Travel Plans/)).toBeInTheDocument();
  });

  it('keeps_only_the_latest_messages', () => {
    const many = Array.from({ length: 40 }, (_, i) => ({ role: 'user', content: `m${i}` }));

    saveChat(alice.id, many);

    expect(loadChat(alice.id)).toHaveLength(MAX_SAVED_MESSAGES);
    expect(loadChat(alice.id).at(-1).content).toBe('m39');
  });

  it('clears_every_saved_conversation_on_logout', () => {
    saveChat('a', [{ role: 'user', content: 'x' }]);
    saveChat('b', [{ role: 'user', content: 'y' }]);

    clearAllChats();

    expect(loadChat('a')).toEqual([]);
    expect(loadChat('b')).toEqual([]);
  });
});
