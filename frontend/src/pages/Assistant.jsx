import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { askAssistant } from '../api/ai.js';
import { useAuth } from '../context/AuthContext.jsx';
import { loadChat, saveChat } from '../utils/assistantChat.js';
import { errorMessage } from '../api/errors.js';
import MessageList from '../components/MessageList.jsx';
import FormattedText from '../components/FormattedText.jsx';
import SendBox from '../components/SendBox.jsx';
import { ErrorText } from '../components/FormField.jsx';

export default function Assistant() {
  const arrivedFromExplore = Boolean(useLocation().state?.fromExplore);
  const { user } = useAuth();
  const [messages, setMessages] = useState(() => loadChat(user?.id));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  // Remember the conversation in this browser, so a refresh does not wipe it.
  useEffect(() => {
    if (user?.id) saveChat(user.id, messages);
  }, [user?.id, messages]);

  // The API is stateless: every call carries the whole conversation so far.
  async function send(content) {
    const next = [...messages, { role: 'user', content }];
    setMessages(next);
    setError('');
    setBusy(true);
    try {
      const { reply } = await askAssistant(next);
      setMessages([...next, { role: 'assistant', content: reply }]);
    } catch (err) {
      setError(
        err?.response?.status === 503
          ? 'The Travel Assistant is not available right now.'
          : errorMessage(err)
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto flex h-[80vh] max-w-2xl flex-col p-6">
      <div className="mb-2 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Travel Assistant</h1>
        {messages.length > 0 && (
          <button type="button" className="rounded-lg border px-3 py-1 text-sm" onClick={() => { setMessages([]); setError(''); }}>
            New chat
          </button>
        )}
      </div>
      <ErrorText>{error}</ErrorText>
      <div className="flex flex-1 flex-col overflow-hidden panel bg-violet-50">
        {arrivedFromExplore && (
          <p className="m-3 rounded-2xl bg-white p-3 text-sm shadow">
            🧭 Couldn't find the right trip? No stress, tell me what you're in the mood for
            (where, when, what vibe) and I'll help you pick one!
          </p>
        )}
        {messages.length === 0 && !arrivedFromExplore && (
          <p className="p-4 text-sm text-slate-500">Ask about Travel Plans: where, when or what vibe.</p>
        )}
        <MessageList messages={messages} mine={(m) => m.role === 'user'} text={(m) => (m.role === 'assistant' ? <FormattedText text={m.content} /> : m.content)}
        />
        {busy && <p className="px-3 pb-2 text-sm text-slate-500">Thinking...</p>}
        <SendBox onSend={send} disabled={busy} label="Ask the Travel Assistant" />
      </div>
    </main>
  );
}
