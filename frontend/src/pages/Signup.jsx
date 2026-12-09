import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';

import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  AlertIcon,
  ArrowLeftIcon,
  BuildingIcon,
  GraduationIcon,
  LogoMark,
} from '../components/Icons';

const initialForm = {
  role: 'student',
  name: '',
  email: '',
  password: '',
  roll_no: '',
  branch_id: '',
  year: '4',
  cgpa: '',
  company_name: '',
  website: '',
  location: '',
  description: '',
};

function Field({ label, name, hint, children }) {
  return (
    <div>
      <label htmlFor={name} className="label">
        {label}
      </label>
      {children}
      {hint ? <p className="hint">{hint}</p> : null}
    </div>
  );
}

export default function Signup() {
  const navigate = useNavigate();
  const toast = useToast();
  const { signup, isAuthenticated, initializing, user, roleHome } = useAuth();

  const [form, setForm] = useState(initialForm);
  const [branches, setBranches] = useState([]);
  const [loadingBranches, setLoadingBranches] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let ignore = false;
    api
      .get('/students/branches')
      .then(({ data }) => !ignore && setBranches(data))
      .catch(() => !ignore && setError('Unable to load the branch list.'))
      .finally(() => !ignore && setLoadingBranches(false));
    return () => {
      ignore = true;
    };
  }, []);

  if (!initializing && isAuthenticated && user) {
    return <Navigate to={roleHome[user.role]} replace />;
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setError('');
  }

  function changeRole(role) {
    setForm((current) => ({
      ...initialForm,
      role,
      name: current.name,
      email: current.email,
      password: current.password,
    }));
    setError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const payload =
        form.role === 'student'
          ? {
              role: 'student',
              name: form.name.trim(),
              email: form.email.trim(),
              password: form.password,
              roll_no: form.roll_no.trim(),
              branch_id: Number(form.branch_id),
              year: Number(form.year),
              cgpa: Number(form.cgpa),
            }
          : {
              role: 'company',
              name: form.name.trim(),
              email: form.email.trim(),
              password: form.password,
              company_name: form.company_name.trim(),
              website: form.website.trim() || null,
              location: form.location.trim() || null,
              description: form.description.trim() || null,
            };

      const data = await signup(payload);
      toast.success('Account created successfully');
      navigate(roleHome[data.user.role] || '/login', { replace: true });
    } catch (requestError) {
      const response = requestError.response?.data;
      setError(
        response?.errors?.length
          ? response.errors.map((item) => item.message).join(' ')
          : response?.message || 'Unable to create your account.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  const roles = [
    {
      key: 'student',
      title: 'Student',
      copy: 'Apply to eligible roles and track every stage.',
      icon: GraduationIcon,
    },
    {
      key: 'company',
      title: 'Recruiter',
      copy: 'Post roles and shortlist candidates on campus.',
      icon: BuildingIcon,
    },
  ];

  return (
    <div className="min-h-screen bg-ink-50 px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto w-full max-w-3xl">
        <div className="mb-7 flex items-center justify-between">
          <Link to="/login" className="flex items-center gap-2.5">
            <LogoMark size={34} />
            <span className="font-display text-lg font-extrabold text-ink-950">
              CampusHire
            </span>
          </Link>
          <Link to="/login" className="btn btn-secondary btn-sm">
            <ArrowLeftIcon size={15} /> Back to sign in
          </Link>
        </div>

        <div className="card animate-slide-up overflow-hidden">
          <div className="border-b border-ink-100 p-6 sm:p-7">
            <h1 className="text-2xl font-extrabold">Create your account</h1>
            <p className="mt-1.5 text-sm text-ink-400">
              Choose how you will use CampusHire. You can only hold one role per
              email address.
            </p>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {roles.map((item) => {
                const active = form.role === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => changeRole(item.key)}
                    className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition ${
                      active
                        ? 'border-brand-300 bg-brand-50 shadow-card'
                        : 'border-ink-200 bg-white hover:border-ink-300 hover:bg-ink-50'
                    }`}
                  >
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                        active
                          ? 'bg-brand-600 text-white'
                          : 'bg-ink-100 text-ink-500'
                      }`}
                    >
                      <item.icon size={19} />
                    </span>
                    <span>
                      <span
                        className={`block text-sm font-bold ${
                          active ? 'text-brand-800' : 'text-ink-900'
                        }`}
                      >
                        {item.title}
                      </span>
                      <span className="mt-0.5 block text-xs leading-relaxed text-ink-400">
                        {item.copy}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-6 sm:p-7">
            {form.role === 'company' ? (
              <div className="mb-6 flex gap-3 rounded-2xl border border-warn-200 bg-warn-50 p-4">
                <span className="mt-0.5 shrink-0 text-warn-600">
                  <AlertIcon size={18} />
                </span>
                <p className="text-[13px] leading-relaxed text-warn-700">
                  Recruiter accounts need placement cell approval before job
                  posting is unlocked. You can sign in and complete your company
                  profile straight away.
                </p>
              </div>
            ) : null}

            <div className="grid gap-5 sm:grid-cols-2">
              <Field
                label={form.role === 'company' ? 'Contact person' : 'Full name'}
                name="name"
              >
                <input
                  id="name"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  autoComplete="name"
                  placeholder={form.role === 'company' ? 'Rahul Nair' : 'Aarav Sharma'}
                  className="input"
                />
              </Field>

              <Field label="Email address" name="email">
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                  autoComplete="email"
                  placeholder="you@example.com"
                  className="input"
                />
              </Field>

              <div className="sm:col-span-2">
                <Field
                  label="Password"
                  name="password"
                  hint="Minimum 8 characters, with at least one uppercase letter and one number."
                >
                  <input
                    id="password"
                    name="password"
                    type="password"
                    value={form.password}
                    onChange={handleChange}
                    required
                    autoComplete="new-password"
                    placeholder="••••••••"
                    className="input"
                  />
                </Field>
              </div>

              {form.role === 'student' ? (
                <>
                  <Field label="Roll number" name="roll_no">
                    <input
                      id="roll_no"
                      name="roll_no"
                      value={form.roll_no}
                      onChange={handleChange}
                      required
                      placeholder="23CSE001"
                      className="input"
                    />
                  </Field>

                  <Field label="Branch" name="branch_id">
                    <select
                      id="branch_id"
                      name="branch_id"
                      value={form.branch_id}
                      onChange={handleChange}
                      required
                      disabled={loadingBranches}
                      className="input"
                    >
                      <option value="">
                        {loadingBranches ? 'Loading branches…' : 'Select branch'}
                      </option>
                      {branches.map((branch) => (
                        <option key={branch.id} value={branch.id}>
                          {branch.code} — {branch.name}
                        </option>
                      ))}
                    </select>
                  </Field>

                  <Field label="Current year" name="year">
                    <select
                      id="year"
                      name="year"
                      value={form.year}
                      onChange={handleChange}
                      required
                      className="input"
                    >
                      {[1, 2, 3, 4].map((year) => (
                        <option key={year} value={year}>
                          Year {year}
                        </option>
                      ))}
                    </select>
                  </Field>

                  <Field label="CGPA" name="cgpa" hint="On a 10 point scale.">
                    <input
                      id="cgpa"
                      name="cgpa"
                      type="number"
                      min="0"
                      max="10"
                      step="0.01"
                      value={form.cgpa}
                      onChange={handleChange}
                      required
                      placeholder="8.50"
                      className="input"
                    />
                  </Field>
                </>
              ) : (
                <>
                  <div className="sm:col-span-2">
                    <Field label="Company name" name="company_name">
                      <input
                        id="company_name"
                        name="company_name"
                        value={form.company_name}
                        onChange={handleChange}
                        required
                        placeholder="TechNova Solutions"
                        className="input"
                      />
                    </Field>
                  </div>

                  <Field label="Website" name="website">
                    <input
                      id="website"
                      name="website"
                      type="url"
                      value={form.website}
                      onChange={handleChange}
                      placeholder="https://company.com"
                      className="input"
                    />
                  </Field>

                  <Field label="Head office location" name="location">
                    <input
                      id="location"
                      name="location"
                      value={form.location}
                      onChange={handleChange}
                      placeholder="Bengaluru"
                      className="input"
                    />
                  </Field>

                  <div className="sm:col-span-2">
                    <Field label="About the company" name="description">
                      <textarea
                        id="description"
                        name="description"
                        rows="4"
                        value={form.description}
                        onChange={handleChange}
                        placeholder="What the company does, team size, tech stack and hiring focus."
                        className="input resize-y"
                      />
                    </Field>
                  </div>
                </>
              )}
            </div>

            {error ? (
              <div className="mt-5 rounded-xl border border-danger-200 bg-danger-50 px-3.5 py-3 text-[13px] font-medium text-danger-700">
                {error}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={submitting || loadingBranches}
              className="btn btn-primary mt-6 w-full py-3"
            >
              {submitting
                ? 'Creating account…'
                : `Create ${form.role === 'student' ? 'student' : 'recruiter'} account`}
            </button>

            <p className="mt-5 text-center text-sm text-ink-400">
              Already registered?{' '}
              <Link to="/login" className="font-bold text-brand-600 hover:text-brand-700">
                Sign in
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}