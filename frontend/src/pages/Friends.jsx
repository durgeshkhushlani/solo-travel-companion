import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import * as friendsApi from '../api/friends.js';
import { searchUsers } from '../api/users.js';
import { errorMessage } from '../api/errors.js';
import { ErrorText } from '../components/FormField.jsx';
import { useConfirm } from '../components/Confirm.jsx';

function Row({ user, children }) {
  return (
    <li className="flex items-center justify-between gap-2 p-3">
      <Link to={`/profile/${user.id}`} className="text-teal-700 hover:underline">{user.name}</Link>
      <span className="flex gap-2">{children}</span>
    </li>
  );
}

function Section({ title, empty, items, children }) {
  return (
    <section>
      <h2 className="mb-2 text-lg font-semibold">{title}</h2>
      {items.length === 0 ? <p className="text-sm text-slate-500">{empty}</p> : (
        <ul className="panel divide-y">{children}</ul>
      )}
    </section>
  );
}

export default function Friends() {
  const [friends, setFriends] = useState([]);
  const [incoming, setIncoming] = useState([]);
  const [blocked, setBlocked] = useState([]);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [people, setPeople] = useState([]);
  const [searched, setSearched] = useState(false);
  const confirm = useConfirm();

  const load = useCallback(async () => {
    try {
      const [f, r, b] = await Promise.all([
        friendsApi.listFriends(), friendsApi.listFriendRequests(), friendsApi.listBlocks(),
      ]);
      setFriends(f.items);
      setIncoming(r.items);
      setBlocked(b.items);
    } catch (err) {
      setError(errorMessage(err));
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  // People search waits for a pause in typing, and needs two letters.
  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setPeople([]);
      setSearched(false);
      return undefined;
    }
    const timer = setTimeout(async () => {
      try {
        setPeople((await searchUsers(q)).items);
        setSearched(true);
      } catch (err) {
        setError(errorMessage(err));
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  const needle = query.trim().toLowerCase();
  const shownFriends = needle ? friends.filter((f) => f.user.name.toLowerCase().includes(needle)) : friends;

  const act = (fn) => async () => {
    setError('');
    try {
      await fn();
      await load();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <main className="mx-auto max-w-2xl space-y-6 p-6">
      <h1 className="text-2xl font-semibold">Friends</h1>
      <ErrorText>{error}</ErrorText>
      <div>
        <label htmlFor="friend-search" className="mb-1 block text-sm font-medium">Search people</label>
        <input
          id="friend-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Type a name, e.g. Rohan"
          className="w-full rounded-lg border px-3 py-2"
        />
      </div>
      {searched && (
        <Section title="People on STC" empty={`Nobody found for "${query.trim()}".`} items={people}>
          {people.map(({ user, relation }) => (
            <Row key={user.id} user={user}>
              {relation === 'none' && (
                <button type="button" aria-label={`Add ${user.name}`} className="rounded-lg bg-teal-700 px-3 py-1 text-white" onClick={act(async () => {
                  await friendsApi.sendFriendRequest(user.id);
                  setPeople((list) => list.map((p) => (p.user.id === user.id ? { ...p, relation: 'requested' } : p)));
                })}>Add friend</button>
              )}
              {relation === 'requested' && <span className="px-3 py-1 text-sm text-slate-500">Request sent</span>}
              {relation === 'incoming' && <span className="px-3 py-1 text-sm text-slate-500">Sent you a request (see below)</span>}
              {relation === 'friend' && <Link to={`/chat?with=${user.id}`} className="rounded-lg border px-3 py-1">Message</Link>}
            </Row>
          ))}
        </Section>
      )}
      <Section title="Friend Requests" empty="No Friend Requests." items={incoming}>
        {incoming.map((r) => (
          <Row key={r.friendshipId} user={r.user}>
            <button type="button" aria-label={`Accept ${r.user.name}`} className="rounded-lg bg-teal-700 px-3 py-1 text-white" onClick={act(() => friendsApi.acceptFriendRequest(r.friendshipId))}>Accept</button>
          </Row>
        ))}
      </Section>
      <Section title="Your Friends" empty={needle ? 'No Friends match that name.' : 'You have no Friends yet.'} items={shownFriends}>
        {shownFriends.map((f) => (
          <Row key={f.friendshipId} user={f.user}>
            <Link to={`/chat?with=${f.user.id}`} className="rounded-lg border px-3 py-1">Message</Link>
            <button type="button" aria-label={`Unfriend ${f.user.name}`} className="rounded-lg border px-3 py-1" onClick={async () => {
              const sure = await confirm({
                title: `Unfriend ${f.user.name}?`,
                message: 'You will not be able to chat until you are friends again.',
                confirmLabel: 'Unfriend',
              });
              if (sure) await act(() => friendsApi.unfriend(f.user.id))();
            }}>Unfriend</button>
          </Row>
        ))}
      </Section>
      <Section title="Blocked Users" empty="You have not blocked anyone." items={blocked}>
        {blocked.map((u) => (
          <Row key={u.id} user={u}>
            <button type="button" aria-label={`Unblock ${u.name}`} className="rounded-lg border px-3 py-1" onClick={act(() => friendsApi.unblockUser(u.id))}>Unblock</button>
          </Row>
        ))}
      </Section>
    </main>
  );
}
