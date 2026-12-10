import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';

import { useAuth } from '../context/AuthContext';
import {
  AwardIcon,
  BuildingIcon,
  CheckIcon,
  GraduationIcon,
  LogoMark,
  ShieldIcon,
  TrendingUpIcon,
} from '../components/Icons';

const demoAccounts = [
  { label: 'Student', email: 'aarav@college.edu', icon: GraduationIcon },
  { label: 'Recruiter', email: 'hr@technova.com', icon: BuildingIcon },
  { label: 'Placement cell', email: 'admin@campushire.com', icon: ShieldIcon },
];

export default function Login() {
  const navigate = useNavigate();
  const { login, isAuthenticated, initializing, user, roleHome } = useAuth();

  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!initializing && isAuthenticated && user) {
    return <Navigate to={roleHome[user.role]} replace />;
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const data = await login(form.email.trim(), form.password);
      navigate(roleHome[data.user.role] || '/login', { replace: true });
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          'Unable to sign in. Check your email and password.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-white lg:grid lg:grid-cols-[1.05fr_1fr]">
      <section className="relative hidden overflow-hidden bg-ink-950 p-12 lg:flex lg:flex-col lg:justify-between">
        <div
          className="pointer-events-none absolute -left-24 -top-24 h-[420px] w-[420px] rounded-full opacity-40 blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(99,91,255,0.55) 0%, rgba(11,15,29,0) 70%)',
          }}
        />
        <div
          className="pointer-events-none absolute -bottom-32 -right-20 h-[380px] w-[380px] rounded-full opacity-35 blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(16,185,129,0.4) 0%, rgba(11,15,29,0) 70%)',
          }}
        />

        <div className="relative flex items-center gap-3">
          <LogoMark size={40} />
          <div>
            <p className="font-display text-lg font-extrabold text-white">
              CampusHire
            </p>
            <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-ink-400">
              Placement suite
            </p>
          </div>
        </div>

        <div className="relative max-w-xl">
          <h1 className="font-display text-[44px] font-extrabold leading-[1.08] text-white">
            Every placement, from job post to offer, in one workspace.
          </h1>
          <p className="mt-5 text-[15px] leading-7 text-ink-300">
            Students see only the roles they qualify for. Recruiters manage
            candidates through a clear hiring funnel. The placement cell tracks
            outcomes in real time.
          </p>

          <ul className="mt-8 space-y-3">
            {[
              'Automatic eligibility by branch, CGPA and year',
              'Role-based access with JWT authentication',
              'Live placement analytics and recruiter reports',
            ].map((item) => (
              <li key={item} className="flex items-center gap-3 text-sm text-ink-200">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand-600/20 text-brand-300">
                  <CheckIcon size={13} />
                </span>
                {item}
              </li>
            ))}
          </ul>

          <div className="mt-10 grid grid-cols-3 gap-3">
            {[
              { icon: GraduationIcon, value: 'Students', hint: 'Apply + track' },
              { icon: TrendingUpIcon, value: 'Recruiters', hint: 'Hire faster' },
              { icon: AwardIcon, value: 'Admin', hint: 'Full oversight' },
            ].map((item) => (
              <div
                key={item.value}
                className="rounded-2xl border border-white/10 bg-white/5 p-4 shadow-inset"
              >
                <item.icon size={18} className="text-brand-300" />
                <p className="mt-3 text-sm font-bold text-white">{item.value}</p>
                <p className="text-xs text-ink-400">{item.hint}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="relative text-xs text-ink-500">
          React · Node.js · Express · MySQL · JWT
        </p>
      </section>

      <main className="flex min-h-screen items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-[420px] animate-slide-up">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <LogoMark size={36} />
            <span className="font-display text-xl font-extrabold text-ink-950">
              CampusHire
            </span>
          </div>

          <h2 className="text-[26px] font-extrabold">Sign in to your account</h2>
          <p className="mt-2 text-sm text-ink-400">
            Use your credentials, or load a demo role to explore the portal.
          </p>

          <div className="mt-6 grid grid-cols-3 gap-2">
            {demoAccounts.map((account) => (
              <button
                key={account.email}
                type="button"
                onClick={() => {
                  setForm({ email: account.email, password: 'Password@123' });
                  setError('');
                }}
                className={`flex flex-col items-center gap-1.5 rounded-xl border px-2 py-3 text-[11px] font-bold transition ${
                  form.email === account.email
                    ? 'border-brand-300 bg-brand-50 text-brand-700'
                    : 'border-ink-200 bg-white text-ink-500 hover:border-ink-300 hover:bg-ink-50 hover:text-ink-800'
                }`}
              >
                <account.icon size={18} />
                {account.label}
              </button>
            ))}
          </div>

          <div className="my-6 flex items-center gap-3">
            <span className="h-px flex-1 bg-ink-200" />
            <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-400">
              or continue manually
            </span>
            <span className="h-px flex-1 bg-ink-200" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="label">
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={form.email}
                onChange={handleChange}
                placeholder="you@college.edu"
                className={`input ${error ? 'input-error' : ''}`}
              />
            </div>

            
<div className="flex justify-end">
  <Link
    to="/forgot-password"
    className="text-sm font-semibold text-brand-600 transition hover:text-brand-700"
  >
    Forgot password?
  </Link>
</div>

            <div>
              <label htmlFor="password" className="label">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={form.password}
                onChange={handleChange}
                placeholder="••••••••"
                className={`input ${error ? 'input-error' : ''}`}
              />
            </div>

            {error ? (
              <div className="rounded-xl border border-danger-200 bg-danger-50 px-3.5 py-3 text-[13px] font-medium text-danger-700">
                {error}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={submitting}
              className="btn btn-primary w-full py-3"
            >
              {submitting ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-ink-400">
            New to CampusHire?{' '}
            <Link to="/signup" className="font-bold text-brand-600 hover:text-brand-700">
              Create an account
            </Link>
          </p>

          <div className="mt-6 rounded-xl border border-ink-200 bg-ink-50 px-4 py-3 text-center text-xs text-ink-500">
            Demo password for all seeded accounts:{' '}
            <span className="font-bold text-ink-800">Password@123</span>
          </div>
        </div>
      </main>
    </div>
  );
}