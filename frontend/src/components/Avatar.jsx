// A round avatar: the photo when there is one, otherwise the initials on a colour picked from
// the name, so the same person always gets the same colour.
const COLORS = [
  'from-violet-500 to-fuchsia-500',
  'from-orange-400 to-pink-500',
  'from-lime-400 to-emerald-500',
  'from-sky-400 to-indigo-500',
  'from-amber-400 to-rose-500',
];

const initialsOf = (name) =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');

export default function Avatar({ name, photoUrl, size = 'h-24 w-24 text-3xl' }) {
  const color = COLORS[[...name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % COLORS.length];
  if (photoUrl) {
    return <img src={photoUrl} alt={`${name}'s photo`} className={`${size} rounded-full border-4 border-white object-cover shadow-lg`} />;
  }
  return (
    <span
      role="img"
      aria-label={`${name}'s avatar`}
      className={`${size} flex items-center justify-center rounded-full border-4 border-white bg-gradient-to-br ${color} font-display font-bold text-white shadow-lg`}
    >
      {initialsOf(name)}
    </span>
  );
}
