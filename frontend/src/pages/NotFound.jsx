import { Link } from 'react-router-dom';

import { useAuth } from '../context/AuthContext';
import { ArrowLeftIcon, LogoMark } from '../components/Icons';

export default function NotFound() {
  const { user, roleHome } = useAuth();
  const destination = user ? roleHome[user.role] || '/login' : '/login';

  return (
    <div className="flex min-h-screen items-center justify-center bg-ink-950 px-4">
      <div className="w-full max-w-md animate-slide-up rounded-3xl bg-white p-8 text-center shadow-pop">
        <LogoMark size={44} className="mx-auto" />
        <p className="mt-6 text-[11px] font-bold uppercase tracking-[0.25em] text-brand-600">
          Error 404
        </p>
        <h1 className="mt-3 text-3xl font-extrabold">Page not found</h1>
        <p className="mt-3 text-sm text-ink-400">
          This page does not exist, or your role does not have access to it.
        </p>
        <Link to={destination} className="btn btn-primary mt-7 w-full py-3">
          <ArrowLeftIcon size={16} />
          {user ? 'Back to dashboard' : 'Go to sign in'}
        </Link>
      </div>
    </div>
  );
}