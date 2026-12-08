// The Travel Assistant conversation is kept in this browser only, one per signed-in User, so a
// refresh or leaving the page does not lose it. Storage can be blocked or full: every call is safe.
const PREFIX = 'stc.assistant.';
export const MAX_SAVED_MESSAGES = 30;

const keyFor = (userId) => `${PREFIX}${userId}`;

export function loadChat(userId) {
  try {
    const parsed = JSON.parse(localStorage.getItem(keyFor(userId)) ?? '[]');
    return Array.isArray(parsed)
      ? parsed.filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
      : [];
  } catch {
    return [];
  }
}

export function saveChat(userId, messages) {
  try {
    const key = keyFor(userId);
    if (messages.length === 0) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(messages.slice(-MAX_SAVED_MESSAGES)));
  } catch {
    // Nothing to do: the chat simply will not be remembered.
  }
}

// On logout, so the next person on this computer never sees it.
export function clearAllChats() {
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith(PREFIX))
      .forEach((k) => localStorage.removeItem(k));
  } catch {
    // ignore
  }
}
