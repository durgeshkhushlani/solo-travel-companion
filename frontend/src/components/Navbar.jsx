import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useNotifications } from '../context/NotificationContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { unread } = useNotifications();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/login');
  }

  return (
    <nav className="sticky top-0 z-10 flex flex-wrap items-center gap-2 bg-gradient-to-r from-violet-700 via-fuchsia-600 to-orange-400 px-6 py-3 shadow-lg">
      <Link to="/" className="mr-4 flex items-center gap-2 font-display text-xl font-bold tracking-wide text-white">
        <span aria-hidden="true" className="flex h-9 w-9 items-center justify-center rounded-full bg-white shadow">🧭</span>
        STC
      </Link>
      <NavLink to="/explore" className="nav-link">Explore</NavLink>
      {user && (
        <>
          <NavLink to="/plans/new" className="nav-link">Create Travel Plan</NavLink>
          <NavLink to="/friends" className="nav-link">Friends</NavLink>
          <NavLink to="/chat" className="nav-link">
            Chat
            {unread > 0 && (
              <span
                aria-label={`${unread} unread messages`}
                className="ml-1.5 inline-flex min-w-[1.25rem] items-center justify-center rounded-full bg-lime-300 px-1.5 text-xs font-bold text-slate-900"
              >
                {unread > 9 ? '9+' : unread}
              </span>
            )}
          </NavLink>
          <NavLink to="/assistant" className="nav-link">Travel Assistant</NavLink>
          {user.role === 'ADMIN' && <NavLink to="/admin" className="nav-link">Admin Panel</NavLink>}
        </>
      )}
      <span className="ml-auto flex items-center gap-3">
        {user ? (
          <>
            <NavLink to={`/profile/${user.id}`} className="nav-link">{user.name}</NavLink>
            <button type="button" onClick={handleLogout} className="rounded-full border border-white/60 px-4 py-1.5 text-sm font-semibold text-white hover:bg-white/15">
              Log out
            </button>
          </>
        ) : (
          <>
            <NavLink to="/login" className="nav-link">Log in</NavLink>
            <NavLink to="/register" className="nav-cta">Register</NavLink>
          </>
        )}
      </span>
    </nav>
  );
}
