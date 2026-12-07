import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

// Waypoints as fractions of the screen; the plane wanders through them and loops.
const POINTS = [
  [0.08, 0.25], [0.35, 0.65], [0.62, 0.2], [0.92, 0.35], [0.75, 0.85],
  [0.48, 0.45], [0.22, 0.9], [0.06, 0.6],
];

// A smooth closed curve through every waypoint (Catmull-Rom written as Bezier segments).
function flightPath(width, height) {
  const p = POINTS.map(([x, y]) => [x * width, y * height]);
  const at = (i) => p[(i + p.length) % p.length];
  const curves = p.map((_, i) => {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const c1 = [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6];
    const c2 = [c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6];
    return `C ${c1} ${c2} ${c}`;
  });
  return `M ${p[0]} ${curves.join(' ')} Z`;
}

export default function FlyingPlane() {
  const [size, setSize] = useState([window.innerWidth, window.innerHeight]);

  // Where to show the question; null while the plane is flying.
  const [popup, setPopup] = useState(null);

  // Keep the whole pop-up on screen, wherever the plane stopped.
  // After the cursor leaves, wait a moment before flying on. Coming back cancels the wait,
  // so there is time to move from the plane to the pop-up.
  const timer = useRef();
  const stay = () => clearTimeout(timer.current);
  const leave = () => {
    stay();
    timer.current = setTimeout(() => setPopup(null), 2000);
  };
  useEffect(() => () => clearTimeout(timer.current), []);

  function ask(e) {
    stay();
    if (popup) return;
    const plane = e.currentTarget.getBoundingClientRect();
    setPopup({
      left: Math.max(8, Math.min(plane.left - 100, window.innerWidth - 272)),
      top: Math.max(76, Math.min(plane.bottom, window.innerHeight - 270)),
    });
  }

  useEffect(() => {
    const resize = () => setSize([window.innerWidth, window.innerHeight]);
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-20 hidden motion-safe:block">
      <span
        aria-hidden="true"
        onMouseEnter={ask}
        onMouseLeave={leave}
        onClick={ask}
        className="wander pointer-events-auto absolute left-0 top-0 w-fit cursor-pointer p-2 text-4xl"
        style={{
          offsetPath: `path('${flightPath(...size)}')`,
          animationPlayState: popup ? 'paused' : 'running',
        }}
      >
        ✈️
      </span>
      {popup && (
        <div role="dialog" onMouseEnter={stay} onMouseLeave={leave} aria-label="Travel question" className="panel rise pointer-events-auto absolute w-64 p-4 text-center" style={popup}>
          <p className="text-3xl">🧳✨</p>
          <p className="mt-1 font-bold">Psst… any trip on your mind?</p>
          <p className="text-sm text-slate-700">Your next adventure buddy could be one click away.</p>
          <Link to="/plans/new" className="mt-3 block rounded-full bg-teal-700 py-2 text-sm font-semibold text-white">
            Yes, I have a plan!
          </Link>
          <Link to="/explore" className="mt-2 block rounded-full border border-teal-700 py-2 text-sm font-semibold text-teal-800">
            Not yet, show me ideas
          </Link>
          <button type="button" onClick={() => setPopup(null)} className="mt-2 text-sm text-slate-600 underline">
            Keep flying
          </button>
        </div>
      )}
    </div>
  );
}
