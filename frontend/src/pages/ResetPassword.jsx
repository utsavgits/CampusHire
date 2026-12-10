
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  LockKeyhole,
  LoaderCircle,
  CheckCircle2,
  ArrowLeft,
} from 'lucide-react';

import api from '../api/axios';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();

    setError('');

    if (!token) {
      setError('Invalid or missing password reset link.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (!/(?=.*[A-Z])(?=.*\d).{8,}/.test(password)) {
      setError(
        'Password must contain at least 8 characters, one uppercase letter and one number.'
      );
      return;
    }

    setSubmitting(true);

    try {
      await api.post('/auth/reset-password', {
        token,
        password,
      });

      setSuccess(true);
      setPassword('');
      setConfirmPassword('');
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to reset password. Your link may have expired.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <Link to="/login" className="inline-flex items-center gap-2">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-600 text-white shadow-lg shadow-brand-600/20">
              <LockKeyhole size={22} />
            </div>

            <span className="text-2xl font-extrabold tracking-tight text-slate-900">
              Campus<span className="text-brand-600">Hire</span>
            </span>
          </Link>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-xl shadow-slate-200/50 sm:p-9">
          {success ? (
            <div className="text-center">
              <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-green-50 text-green-600">
                <CheckCircle2 size={30} />
              </div>

              <h1 className="text-2xl font-bold text-slate-900">
                Password updated!
              </h1>

              <p className="mt-3 text-sm leading-6 text-slate-500">
                Your password has been changed successfully. You can now log
                in using your new password.
              </p>

              <Link
                to="/login"
                className="mt-7 flex w-full items-center justify-center rounded-xl bg-brand-600 px-4 py-3 font-semibold text-white transition hover:bg-brand-700"
              >
                Back to login
              </Link>
            </div>
          ) : (
            <>
              <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
                <LockKeyhole size={27} />
              </div>

              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Create a new password
              </h1>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Choose a strong password for your CampusHire account.
              </p>

              <form onSubmit={handleSubmit} className="mt-7 space-y-5">
                <div>
                  <label
                    htmlFor="password"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    New password
                  </label>

                  <input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter new password"
                    required
                    minLength={8}
                    autoComplete="new-password"
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10"
                  />
                </div>

                <div>
                  <label
                    htmlFor="confirmPassword"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Confirm new password
                  </label>

                  <input
                    id="confirmPassword"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    required
                    minLength={8}
                    autoComplete="new-password"
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10"
                  />
                </div>

                <p className="text-xs leading-5 text-slate-500">
                  Password must contain at least 8 characters, one uppercase
                  letter and one number.
                </p>

                {error && (
                  <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting || !token}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-3 font-semibold text-white shadow-lg shadow-brand-600/20 transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <LoaderCircle size={19} className="animate-spin" />
                      Updating password...
                    </>
                  ) : (
                    'Reset password'
                  )}
                </button>
              </form>

              {!token && (
                <p className="mt-4 text-center text-sm text-red-600">
                  This reset link is invalid or incomplete.
                </p>
              )}

              <div className="mt-7 border-t border-slate-100 pt-6">
                <Link
                  to="/login"
                  className="flex items-center justify-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-brand-600"
                >
                  <ArrowLeft size={16} />
                  Back to login
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
