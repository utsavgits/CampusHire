import { useEffect, useMemo, useState } from 'react';

import api from '../../api/axios';
import EmptyState from '../../components/EmptyState';
import Modal from '../../components/Modal';
import PageHeader from '../../components/PageHeader';
import StatusBadge from '../../components/StatusBadge';
import Loader from '../../components/Loader';
import { useToast } from '../../context/ToastContext';
import {
  BriefcaseIcon,
  CalendarIcon,
  CheckCircleIcon,
  GraduationIcon,
  MapPinIcon,
  RupeeIcon,
  SearchIcon,
  TrendingUpIcon,
} from '../../components/Icons';
import { daysLeft, formatDate, formatPackage } from '../../utils/format';

const filters = [
  { key: 'all', label: 'All roles' },
  { key: 'full_time', label: 'Full time' },
  { key: 'internship', label: 'Internships' },
  { key: 'open', label: 'Not applied' },
];

export default function StudentJobs() {
  const toast = useToast();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [selected, setSelected] = useState(null);
  const [applying, setApplying] = useState(false);

  async function loadJobs() {
    try {
      const { data } = await api.get('/jobs/eligible');
      setJobs(data);
    } catch {
      toast.error('Could not load jobs. Please refresh.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadJobs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const visible = useMemo(() => {
    const text = query.trim().toLowerCase();
    return jobs.filter((job) => {
      const matchesText =
        !text ||
        job.title.toLowerCase().includes(text) ||
        job.company_name.toLowerCase().includes(text) ||
        (job.location || '').toLowerCase().includes(text);

      const matchesFilter =
        filter === 'all' ||
        (filter === 'open' ? !job.has_applied : job.job_type === filter);

      return matchesText && matchesFilter;
    });
  }, [jobs, query, filter]);

  async function confirmApply() {
    if (!selected) return;
    setApplying(true);
    try {
      await api.post('/applications', { job_id: selected.id });
      toast.success(`Applied to ${selected.title}`);
      setSelected(null);
      await loadJobs();
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Could not submit your application.'
      );
    } finally {
      setApplying(false);
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Opportunities"
        title="Browse eligible jobs"
        subtitle="You only see roles that match your branch, CGPA and year of study."
        meta={
          <>
            <span className="chip">
              <BriefcaseIcon size={14} /> {jobs.length} eligible
            </span>
            <span className="chip">
              <CheckCircleIcon size={14} />{' '}
              {jobs.filter((job) => job.has_applied).length} applied
            </span>
          </>
        }
      />

      <div className="card mb-6 flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-300">
            <SearchIcon size={18} />
          </span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by role, company or location"
            className="input pl-11"
          />
        </div>

        <div className="flex flex-wrap gap-1.5 rounded-xl bg-ink-100 p-1">
          {filters.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setFilter(item.key)}
              className={`rounded-lg px-3 py-2 text-[13px] font-semibold transition ${
                filter === item.key
                  ? 'bg-white text-ink-900 shadow-sm'
                  : 'text-ink-500 hover:text-ink-800'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <Loader text="Loading eligible roles" />
      ) : visible.length === 0 ? (
        <EmptyState
          icon={BriefcaseIcon}
          title="No matching jobs"
          message="Try clearing the search box or switching the filter. New roles appear here as soon as recruiters post them."
          action={
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setQuery('');
                setFilter('all');
              }}
            >
              Reset filters
            </button>
          }
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2 2xl:grid-cols-3">
          {visible.map((job) => {
            const left = daysLeft(job.deadline);
            return (
              <article key={job.id} className="card card-hover flex flex-col p-5">
                <div className="flex items-start gap-3">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-ink-950 text-sm font-extrabold text-white">
                    {job.company_name.slice(0, 2).toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-[15px] font-bold text-ink-950">
                      {job.title}
                    </h3>
                    <p className="truncate text-[13px] text-ink-400">
                      {job.company_name}
                    </p>
                  </div>
                  <StatusBadge value={job.job_type} size="sm" />
                </div>

                <p className="mt-4 line-clamp-2 text-[13px] leading-relaxed text-ink-500">
                  {job.description}
                </p>

                <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-ink-100 pt-4 text-[13px]">
                  <div className="flex items-center gap-2 text-ink-600">
                    <RupeeIcon size={15} className="text-ink-300" />
                    <span className="font-semibold">
                      {formatPackage(job.package_lpa, job.job_type)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-ink-600">
                    <MapPinIcon size={15} className="text-ink-300" />
                    <span className="truncate">{job.location || 'Not specified'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-ink-600">
                    <GraduationIcon size={15} className="text-ink-300" />
                    <span>Min CGPA {Number(job.min_cgpa).toFixed(1)}</span>
                  </div>
                  <div className="flex items-center gap-2 text-ink-600">
                    <CalendarIcon size={15} className="text-ink-300" />
                    <span>{formatDate(job.deadline)}</span>
                  </div>
                </dl>

                {job.branches ? (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {job.branches.split(', ').map((code) => (
                      <span
                        key={code}
                        className="rounded-md bg-ink-100 px-2 py-0.5 text-[11px] font-bold text-ink-600"
                      >
                        {code}
                      </span>
                    ))}
                  </div>
                ) : null}

                <div className="mt-5 flex items-center justify-between gap-3 border-t border-ink-100 pt-4">
                  <span
                    className={`text-[12px] font-semibold ${
                      left !== null && left <= 5 ? 'text-danger-600' : 'text-ink-400'
                    }`}
                  >
                    {left !== null && left >= 0
                      ? `Closes in ${left} day${left === 1 ? '' : 's'}`
                      : 'Closing soon'}
                  </span>

                  {job.has_applied ? (
                    <span className="inline-flex items-center gap-1.5 rounded-xl bg-success-50 px-3 py-2 text-[13px] font-bold text-success-700">
                      <CheckCircleIcon size={15} /> Applied
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setSelected(job)}
                      className="btn btn-primary btn-sm"
                    >
                      <TrendingUpIcon size={15} /> Apply now
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <Modal
        open={Boolean(selected)}
        onClose={() => !applying && setSelected(null)}
        title="Confirm your application"
        description="Your profile, CGPA and resume link are shared with the recruiter."
        footer={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setSelected(null)}
              disabled={applying}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={confirmApply}
              disabled={applying}
            >
              {applying ? 'Submitting…' : 'Submit application'}
            </button>
          </>
        }
      >
        {selected ? (
          <div className="space-y-4">
            <div className="rounded-2xl border border-ink-200 bg-ink-50 p-4">
              <p className="text-base font-bold text-ink-950">{selected.title}</p>
              <p className="text-[13px] text-ink-500">{selected.company_name}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <span className="chip">
                  {formatPackage(selected.package_lpa, selected.job_type)}
                </span>
                <span className="chip">{selected.location || 'Location TBD'}</span>
                <span className="chip">Apply by {formatDate(selected.deadline)}</span>
              </div>
            </div>

            <div>
              <p className="label">Role description</p>
              <p className="whitespace-pre-line text-[13px] leading-relaxed text-ink-600">
                {selected.description}
              </p>
            </div>

            <p className="rounded-xl bg-warn-50 px-3.5 py-3 text-[13px] text-warn-700">
              Applications cannot be withdrawn from the portal. Contact the
              placement cell if you need to make a change.
            </p>
          </div>
        ) : null}
      </Modal>
    </>
  );
}