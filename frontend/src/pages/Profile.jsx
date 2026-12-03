import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getUser, getUserTrips, updateMe } from '../api/users.js';
import * as friendsApi from '../api/friends.js';
import { errorMessage } from '../api/errors.js';
import { useAuth } from '../context/AuthContext.jsx';
import FormField, { ErrorText } from '../components/FormField.jsx';
import Avatar from '../components/Avatar.jsx';
import TagList from '../components/TagList.jsx';
import TagPicker from '../components/TagPicker.jsx';
import TripList from '../components/TripList.jsx';
import { useConfirm } from '../components/Confirm.jsx';
import { INTERESTS } from '../utils/interests.js';

// Interests saved before tags were fixed may be free text; only known tags can be kept.
const knownTags = (tags) => tags.filter((t) => INTERESTS.some((i) => i.value === t));

function ProfileEditor({ profile, onSaved }) {
  const [form, setForm] = useState({
    name: profile.name, bio: profile.bio ?? '', travelStyle: profile.travelStyle ?? '',
    photoUrl: profile.photoUrl ?? '', interests: knownTags(profile.interests),
  });
  const [error, setError] = useState('');
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function save(e) {
    e.preventDefault();
    try {
      const { user } = await updateMe({
        name: form.name, bio: form.bio, travelStyle: form.travelStyle || undefined,
        photoUrl: form.photoUrl || undefined, interests: form.interests,
      });
      onSaved(user);
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  return (
    <form onSubmit={save} className="panel space-y-4 p-6">
      <ErrorText>{error}</ErrorText>
      <FormField label="Name" id="name" name="name" value={form.name} onChange={change} />
      <FormField label="Bio" id="bio" name="bio" as="textarea" rows={3} value={form.bio} onChange={change} />
      <TagPicker value={form.interests} onChange={(interests) => setForm({ ...form, interests })} />
      <FormField label="Travel Style" id="travelStyle" name="travelStyle" value={form.travelStyle} onChange={change} />
      <FormField label="Photo URL" id="photoUrl" name="photoUrl" value={form.photoUrl} onChange={change} />
      <button type="submit" className="rounded-full bg-teal-700 px-5 py-2 font-semibold text-white">Save profile</button>
    </form>
  );
}

// Friend, Friend Request and Block controls for someone else's Profile.
function SocialButtons({ userId, name }) {
  const confirm = useConfirm();
  const [isFriend, setIsFriend] = useState(false);
  const [isBlocked, setIsBlocked] = useState(false);
  const [requested, setRequested] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([friendsApi.listFriends(), friendsApi.listBlocks()])
      .then(([f, b]) => {
        setIsFriend(f.items.some((x) => x.user.id === userId));
        setIsBlocked(b.items.some((x) => x.id === userId));
      })
      .catch((err) => setError(errorMessage(err)));
  }, [userId]);

  const run = (fn, after, ask) => async () => {
    setError('');
    if (ask && !(await confirm(ask))) return;
    try {
      await fn();
      after();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const pill = 'rounded-full px-5 py-2 text-sm font-semibold';
  return (
    <div className="space-y-2">
      <ErrorText>{error}</ErrorText>
      <div className="flex flex-wrap gap-2">
        {isFriend ? (
          <button type="button" className={`${pill} border border-slate-300 bg-white`} onClick={run(() => friendsApi.unfriend(userId), () => setIsFriend(false), {
            title: `Unfriend ${name}?`, message: 'You will not be able to chat until you are friends again.', confirmLabel: 'Unfriend',
          })}>Unfriend</button>
        ) : requested ? (
          <span className="self-center text-sm text-slate-700">Friend Request sent</span>
        ) : (
          <button type="button" className={`${pill} bg-teal-700 text-white`} onClick={run(() => friendsApi.sendFriendRequest(userId), () => setRequested(true))}>Add Friend</button>
        )}
        {isBlocked ? (
          <button type="button" className={`${pill} border border-slate-300 bg-white`} onClick={run(() => friendsApi.unblockUser(userId), () => setIsBlocked(false))}>Unblock</button>
        ) : (
          <button type="button" className={`${pill} border border-red-700 bg-white text-red-700`} onClick={run(() => friendsApi.blockUser(userId), () => setIsBlocked(true), {
            title: `Block ${name}?`, message: `${name} will not be able to message you, send Friend Requests or ask to join your trips.`, confirmLabel: 'Block',
          })}>Block</button>
        )}
      </div>
    </div>
  );
}

export default function Profile() {
  const { id } = useParams();
  const { user: me, setUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [trips, setTrips] = useState({ hosted: [], joined: [] });
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    getUser(id).then((d) => setProfile(d.user)).catch((err) => setError(errorMessage(err)));
    getUserTrips(id).then(setTrips).catch(() => setTrips({ hosted: [], joined: [] }));
  }, [id]);
  useEffect(load, [load]);

  if (!profile) return error ? <ErrorText>{error}</ErrorText> : <p className="p-6">Loading...</p>;
  const isSelf = me?.id === profile.id;

  function saved(user) {
    setProfile(user);
    setUser?.(user);
    setEditing(false);
  }

  return (
    <main className="mx-auto max-w-3xl space-y-6 p-6">
      <header className="panel overflow-hidden">
        <div className="h-28 bg-gradient-to-r from-violet-500 via-fuchsia-500 to-orange-400" aria-hidden="true" />
        <div className="px-6 pb-6">
          <div className="-mt-12 flex flex-wrap items-end justify-between gap-3">
            <Avatar name={profile.name} photoUrl={profile.photoUrl} />
            {isSelf && !editing && (
              <button type="button" onClick={() => setEditing(true)} className="rounded-full border border-slate-300 bg-white px-5 py-2 text-sm font-semibold">
                Edit profile
              </button>
            )}
            {me && !isSelf && <SocialButtons userId={profile.id} name={profile.name} />}
          </div>
          <h1 className="mt-3 font-display text-3xl font-bold">{profile.name}</h1>
          {profile.travelStyle && (
            <p className="mt-1 inline-block rounded-full bg-orange-100 px-3 py-0.5 text-sm font-semibold text-orange-800">
              🧳 {profile.travelStyle} traveler
            </p>
          )}
          <p className="mt-3 text-slate-800">{profile.bio || 'No bio yet.'}</p>
          <div className="mt-3">
            <TagList tags={profile.interests} empty="No interests yet." />
          </div>
          <dl className="mt-4 flex gap-6 text-sm">
            <div><dt className="text-slate-600">Trips hosted</dt><dd className="text-xl font-bold">{trips.hosted.length}</dd></div>
            <div><dt className="text-slate-600">Trips joined</dt><dd className="text-xl font-bold">{trips.joined.length}</dd></div>
          </dl>
        </div>
      </header>

      {isSelf && editing && <ProfileEditor profile={profile} onSaved={saved} />}

      <section aria-label="Trips hosted">
        <h2 className="mb-2 font-display text-xl font-bold">Trips hosted</h2>
        <TripList plans={trips.hosted} empty="No trips hosted yet." />
      </section>
      <section aria-label="Trips joined">
        <h2 className="mb-2 font-display text-xl font-bold">Trips joined</h2>
        <TripList plans={trips.joined} empty="No trips joined yet." />
      </section>
    </main>
  );
}
