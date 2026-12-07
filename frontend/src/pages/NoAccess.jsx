import { Link } from 'react-router-dom';

// Shown when someone is logged in but the page needs a role they do not have.
export default function NoAccess() {
  return (
    <main className="mx-auto max-w-md p-6 text-center">
      <div className="panel p-8">
        <p className="text-5xl" aria-hidden="true">🚧</p>
        <h1 className="mt-3 text-2xl font-bold">You can't go in there</h1>
        <p className="mt-2 text-slate-700">This page is for admins only, and your account isn't one.</p>
        <Link to="/" className="mt-6 inline-block rounded-full bg-teal-700 px-6 py-2.5 font-semibold text-white">
          Take me home
        </Link>
      </div>
    </main>
  );
}
