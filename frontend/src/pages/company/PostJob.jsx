import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import api from '../../api/axios';
import PageHeader from '../../components/PageHeader';
import StatusBadge from '../../components/StatusBadge';
import { useToast } from '../../context/ToastContext';
import {
  AlertIcon,
  ArrowLeftIcon,
  BriefcaseIcon,
  CalendarIcon,
  GraduationIcon,
  MapPinIcon,
  PlusIcon,
  RupeeIcon,
} from '../../components/Icons';

const initial = {
  title: '',
  description: '',
  job_type: 'full_time',
  package_lpa: '',
  location: '',
  min_cgpa: '7',
  eligible_year: '4',
  deadline: '',
  branch_ids: [],
};

export default function PostJob() {
  const toast = useToast();
  const [branches, setBranches] = useState([]);
  const [company, setCompany] = useState(null);
  const [form, setForm] = useState(initial);
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    let ignore = false;

    async function load() {
      try {
        const [branchRes, companyRes] = await Promise.all([
          api.get('/students/branches'),
          api.get('/companies/me'),
        ]);
        if (ignore) return;
        setBranches(branchRes.data);
        setCompany(companyRes.data);
      } catch {
        toast.error('Could not load posting form.');
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    load();
    return () => {
      ignore = true;
    };
  }, [toast]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function toggleBranch(id) {
    setForm((current) => {
      const exists = current.branch_ids.includes(id);
      return {
        ...current,
        branch_ids: exists
          ? current.branch_ids.filter((item) => item !== id)
          : [...current.branch_ids, id],
      };
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (form.branch_ids.length === 0) {
      toast.error('Select at least one eligible branch.');
      return;
    }

    setPosting(true);
    try {
      const { data } = await api.post('/jobs', {
        title: form.title.trim(),
        description: form.description.trim(),
        job_type: form.job_type,
        package_lpa: Number(form.package_lpa),
        location: form.location.trim() || null,
        min_cgpa: Number(form.min_cgpa),
        eligible_year: Number(form.eligible_year),
        deadline: form.deadline,
        branch_ids: form.branch_ids,
      });

      toast.success(
        `Job posted. ${data.notified_students || 0} eligible students notified.`
      );
      setForm(initial);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not post job.');
    } finally {
      setPosting(false);
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Recruiting"
        title="Post a campus job"
        subtitle="Create a role, define eligibility and notify matching students automatically."
        actions={
          <Link to="/company" className="btn btn-secondary btn-sm">
            <ArrowLeftIcon size={15} /> Back to dashboard
          </Link>
        }
      />

      {!loading && !company?.is_approved ? (
        <div className="card flex items-start gap-4 border-warn-200 bg-warn-50 p-5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-warn-600 text-white">
            <AlertIcon size={20} />
          </span>
          <div>
            <h2 className="text-base font-bold text-warn-800">
              Posting is locked
            </h2>
            <p className="mt-1 text-sm text-warn-700">
              Your company account needs placement cell approval before you can
              publish jobs.
            </p>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="grid gap-6 xl:grid-cols-[1fr_360px]">
          <section className="card card-pad">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Job title" icon={BriefcaseIcon}>
                <input
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  required
                  placeholder="Software Engineer"
                  className="input"
                />
              </Field>

              <Field label="Job type">
                <select
                  name="job_type"
                  value={form.job_type}
                  onChange={handleChange}
                  className="input"
                >
                  <option value="full_time">Full time</option>
                  <option value="internship">Internship</option>
                </select>
              </Field>

              <Field label="Package / stipend" icon={RupeeIcon}>
                <input
                  name="package_lpa"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.package_lpa}
                  onChange={handleChange}
                  required
                  placeholder="8.5"
                  className="input"
                />
              </Field>

              <Field label="Location" icon={MapPinIcon}>
                <input
                  name="location"
                  value={form.location}
                  onChange={handleChange}
                  placeholder="Bengaluru / Remote"
                  className="input"
                />
              </Field>

              <Field label="Minimum CGPA" icon={GraduationIcon}>
                <input
                  name="min_cgpa"
                  type="number"
                  min="0"
                  max="10"
                  step="0.1"
                  value={form.min_cgpa}
                  onChange={handleChange}
                  required
                  className="input"
                />
              </Field>

              <Field label="Eligible year">
                <select
                  name="eligible_year"
                  value={form.eligible_year}
                  onChange={handleChange}
                  className="input"
                >
                  {[1, 2, 3, 4].map((year) => (
                    <option key={year} value={year}>
                      Year {year} and above
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Application deadline" icon={CalendarIcon}>
                <input
                  name="deadline"
                  type="date"
                  value={form.deadline}
                  onChange={handleChange}
                  required
                  className="input"
                />
              </Field>

              <div className="sm:col-span-2">
                <Field label="Job description">
                  <textarea
                    name="description"
                    rows="8"
                    value={form.description}
                    onChange={handleChange}
                    required
                    placeholder="Responsibilities, required skills, selection process and joining details."
                    className="input resize-y"
                  />
                </Field>
              </div>
            </div>
          </section>

          <aside className="space-y-6">
            <section className="card card-pad">
              <h2 className="text-base font-bold">Eligible branches</h2>
              <p className="mt-1 text-[13px] text-ink-400">
                Students from selected branches are notified if they also meet
                CGPA and year rules.
              </p>

              <div className="mt-4 grid grid-cols-2 gap-2">
                {branches.map((branch) => {
                  const active = form.branch_ids.includes(branch.id);
                  return (
                    <button
                      key={branch.id}
                      type="button"
                      onClick={() => toggleBranch(branch.id)}
                      className={`rounded-xl border px-3 py-2 text-left transition ${
                        active
                          ? 'border-brand-300 bg-brand-50 text-brand-800'
                          : 'border-ink-200 bg-white text-ink-600 hover:border-ink-300'
                      }`}
                    >
                      <span className="block text-sm font-bold">{branch.code}</span>
                      <span className="block truncate text-[11px] opacity-70">
                        {branch.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="card card-pad bg-ink-950">
              <h2 className="font-display text-base font-bold text-white">
                Posting preview
              </h2>
              <div className="mt-4 rounded-2xl bg-white p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-bold text-ink-950">
                      {form.title || 'Job title'}
                    </p>
                    <p className="text-xs text-ink-400">
                      {company?.company_name || 'Company'}
                    </p>
                  </div>
                  <StatusBadge value={form.job_type} size="sm" />
                </div>
                <div className="mt-4 space-y-2 text-[13px] text-ink-600">
                  <p>Package: {form.package_lpa || '—'} LPA</p>
                  <p>Min CGPA: {form.min_cgpa || '—'}</p>
                  <p>Branches: {form.branch_ids.length || 0} selected</p>
                </div>
              </div>

              <button
                type="submit"
                disabled={posting || loading || !company?.is_approved}
                className="btn btn-primary mt-5 w-full"
              >
                <PlusIcon size={16} />
                {posting ? 'Posting…' : 'Publish job'}
              </button>
            </section>
          </aside>
        </form>
      )}
    </>
  );
}

function Field({ label, icon: Icon, children }) {
  return (
    <div>
      <label className="label flex items-center gap-1.5">
        {Icon ? <Icon size={14} className="text-ink-400" /> : null}
        {label}
      </label>
      {children}
    </div>
  );
}