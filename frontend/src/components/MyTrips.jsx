import { useEffect, useState } from 'react';
import { getUserTrips } from '../api/users.js';
import TripList from './TripList.jsx';

// "Your hosted trips" for the Create Travel Plan page, so earlier plans are one click away.
export default function MyTrips({ userId }) {
  const [hosted, setHosted] = useState(null);

  useEffect(() => {
    let cancelled = false;
    getUserTrips(userId)
      .then((d) => !cancelled && setHosted(d.hosted))
      .catch(() => !cancelled && setHosted([]));
    return () => {
      cancelled = true;
    };
  }, [userId]);

  if (hosted === null) return null;
  return (
    <section aria-label="Your hosted trips" className="mt-8">
      <h2 className="mb-2 text-lg font-bold">Your hosted trips</h2>
      <TripList plans={hosted} empty="You haven't hosted a trip yet. Your first one will show up here." />
    </section>
  );
}
