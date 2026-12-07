import { Link } from 'react-router-dom';
import FlyingPlane from '../components/FlyingPlane.jsx';

const FEATURES = [
  { icon: '🗺️', title: 'Drop your trip', text: 'Post a day-by-day Itinerary and pick how many Companions can roll with you.' },
  { icon: '🤝', title: 'Find your crew', text: 'Send a Join Request. The Host picks who comes along, no awkward group chats.' },
  { icon: '💬', title: 'Chat before you go', text: 'Companions become Friends, so you can plan the trip (and the snacks) early.' },
];

export default function Home() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-12 text-center">
      <FlyingPlane />
      <div className="panel rise relative mx-auto max-w-3xl px-6 py-10">
        <p className="text-5xl" aria-hidden="true">
          {['🌍', '🧳', '🏔️'].map((icon, i) => (
            <span key={icon} className="float mx-2" style={{ animationDelay: `${i * 0.4}s` }}>{icon}</span>
          ))}
        </p>
        <h1 className="mt-6 text-4xl font-bold text-slate-900 sm:text-6xl">
          Connect, Explore, <span className="block bg-gradient-to-r from-violet-600 via-fuchsia-500 to-orange-400 bg-clip-text text-transparent">Travel Together</span>
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-lg font-medium text-slate-800">
          Find a Travel Plan, join a Host and meet your next Companions. Solo trips, never alone. ✌️
        </p>
        <Link
          to="/explore"
          className="mt-8 inline-block rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-500 px-8 py-3 text-lg font-bold text-white shadow-lg transition hover:-translate-y-0.5"
        >
          Open the Explore Feed
        </Link>
      </div>
      <div className="mt-8 grid gap-5 sm:grid-cols-3">
        {FEATURES.map((feature, i) => (
          <section key={feature.title} className="panel rise p-6" style={{ animationDelay: `${0.2 + i * 0.2}s` }}>
            <p className="text-3xl" aria-hidden="true">{feature.icon}</p>
            <h2 className="mt-3 text-lg font-semibold">{feature.title}</h2>
            <p className="mt-1 text-base text-slate-800">{feature.text}</p>
          </section>
        ))}
      </div>
    </main>
  );
}
