import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

import api from '../../api/axios';
import EmptyState from '../../components/EmptyState';
import PageHeader from '../../components/PageHeader';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import { SkeletonGrid } from '../../components/Loader';
import {
  AwardIcon,
  BriefcaseIcon,
  CalendarIcon,
  CheckCircleIcon,
  ChevronRightIcon,
  FileIcon,
  MapPinIcon,
  RupeeIcon,
  SparkIcon,
  TrendingUpIcon,
} from '../../components/Icons';
import { daysLeft, formatDate, formatPackage } from '../../utils/format';
import { useAuth } from '../../context/AuthContext';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;

    async function load() {
      try {
        const [profileRes, jobsRes, appsRes] = await Promise.all([
          api.get('/students/me'),
          api.get('/jobs/eligible'),
          api.get('/applications/mine'),
        ]);
        if (ignore) return;
        setProfile(profileRes.data);
        setJobs(jobsRes.data);
        setApplications(appsRes.data);
      } catch {
        /* handled by interceptor */
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    load();
    return () => {
      ignore = true;
    };
  }, []);

  const counts = useMemo(() => {
    const byStatus = { applied: 0, shortlisted: 0, selected: 0, rejected: 0 };
    applications.forEach((item) => {
      byStatus[item.status] = (byStatus[item.status] || 0) + 1;
    });
    return byStatus;
  }, [applications]);

  const openToApply = jobs.filter((job) => !job.has_applied);

  const completeness = useMemo(() => {
    if (!profile) return 0;
    const fields = ['phone', 'skills', 'resume_url', 'bio'];
    const filled = fields.filter((field) => Boolean(profile[field])).length;
    return Math.round(((filled + 4) / (fields.length + 4)) * 100);
  }, [profile]);

  if (loading) {
    return (
      <>
        <PageHeader title="Overview" subtitle="Loading your placement activity" />
        <SkeletonGrid />
      </>
    );
  }

  return (
    <>
      <PageHeader
        eyebrow="Student workspace"
        title={`Welcome back, ${user.name.split(' ')[0]}`}
        subtitle="Your eligibility, open opportunities and application progress in one view."
        actions={
          <Link to="/student/jobs" className="btn btn-primary btn-sm">
            <BriefcaseIcon size={16} /> Browse jobs
          </Link>
        }
        meta={
          profile ? (
            <>
              <span className="chip">{profile.roll_no}</span>
              <span className="chip">
                {profile.branch_code} · Year {profile.year}
              </span>
              <span className="chip">CGPA {Number(profile.cgpa).toFixed(2)}</span>
              <StatusBadge value={profile.is_placed ? 'placed' : 'applied'} />
            </>
          ) : null
        }
      />

      {profile?.is_placed ? (
        <div className="card mb-6 flex items-start gap-4 border-success-200 bg-success-50/70 p-5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-success-600 text-white">
            <AwardIcon size={20} />
          </span>
          <div>
            <h3 className="text-base font-bold text-success-700">
              You have been placed
            </h3>
            <p className="mt-1 text-sm text-success-700/80">
              Congratulations. Your placement status is recorded with the
              placement cell. You can still track past applications below.
            </p>
          </div>
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Eligible jobs"
          value={jobs.length}
          hint={`${openToApply.length} still open for you`}
          icon={BriefcaseIcon}
        />
        <StatCard
          label="Applications"
          value={applications.length}
          hint={`${counts.applied} awaiting review`}
          icon={FileIcon}
          tone="ink"
        />
        <StatCard
          label="Shortlisted"
          value={counts.shortlisted}
          hint="Interview stage"
          icon={TrendingUpIcon}
          tone="warn"
        />
        <StatCard
          label="Offers"
          value={counts.selected}
          hint={counts.rejected ? `${counts.rejected} closed` : 'Keep applying'}
          icon={CheckCircleIcon}
          tone="success"
        />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <section className="xl:col-span-2">
          <div className="card">
            <div className="flex items-center justify-between gap-3 border-b border-ink-100 px-5 py-4">
              <div>
                <h2 className="text-base font-bold">Recommended for you</h2>
                <p className="text-[13px] text-ink-400">
                  Roles matching your branch, CGPA and year
                </p>
              </div>
              <Link
                to="/student/jobs"
                className="btn btn-ghost btn-sm text-brand-600"
              >
                View all <ChevronRightIcon size={15} />
              </Link>
            </div>

            {openToApply.length === 0 ? (
              <div className="p-5">
                <EmptyState
                  compact
                  icon={SparkIcon}
                  title="No new openings right now"
                  message="You have applied to every role you currently qualify for. New postings will appear here automatically."
                />
              </div>
            ) : (
              <div className="divide-y divide-ink-100">
                {openToApply.slice(0, 4).map((job) => {
                  const left = daysLeft(job.deadline);
                  return (
                    <Link
                      key={job.id}
                      to="/student/jobs"
                      className="flex items-start gap-4 px-5 py-4 transition hover:bg-ink-50"
                    >
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-sm font-extrabold text-brand-700 ring-1 ring-brand-100">
                        {job.company_name.slice(0, 2).toUpperCase()}
                      </span>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="truncate text-sm font-bold text-ink-900">
                            {job.title}
                          </p>
                          <StatusBadge value={job.job_type} size="sm" />
                        </div>
                        <p className="mt-0.5 text-[13px] text-ink-400">
                          {job.company_name}
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-500">
                          <span className="inline-flex items-center gap-1.5">
                            <RupeeIcon size={14} />
                            {formatPackage(job.package_lpa, job.job_type)}
                          </span>
                          {job.location ? (
                            <span className="inline-flex items-center gap-1.5">
                              <MapPinIcon size={14} /> {job.location}
                            </span>
                          ) : null}
                          <span className="inline-flex items-center gap-1.5">
                            <CalendarIcon size={14} /> {formatDate(job.deadline)}
                          </span>
                        </div>
                      </div>

                      <span
                        className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                          left !== null && left <= 5
                            ? 'bg-danger-50 text-danger-600'
                            : 'bg-ink-100 text-ink-500'
                        }`}
                      >
                        {left !== null && left >= 0 ? `${left}d left` : 'Closing'}
                      </span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          <div className="card mt-6">
            <div className="flex items-center justify-between gap-3 border-b border-ink-100 px-5 py-4">
              <h2 className="text-base font-bold">Recent applications</h2>
              <Link
                to="/student/applications"
                className="btn btn-ghost btn-sm text-brand-600"
              >
                View all <ChevronRightIcon size={15} />
              </Link>
            </div>

            {applications.length === 0 ? (
              <div className="p-5">
                <EmptyState
                  compact
                  icon={FileIcon}
                  title="No applications yet"
                  message="Apply to an eligible role and it will be tracked here."
                  action={
                    <Link to="/student/jobs" className="btn btn-primary btn-sm">
                      Browse jobs
                    </Link>
                  }
                />
              </div>
            ) : (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Role</th>
                      <th>Company</th>
                      <th>Applied</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {applications.slice(0, 5).map((item) => (
                      <tr key={item.id}>
                        <td className="font-semibold text-ink-900">{item.title}</td>
                        <td>{item.company_name}</td>
                        <td className="whitespace-nowrap text-ink-500">
                          {formatDate(item.applied_at)}
                        </td>
                        <td>
                          <StatusBadge value={item.status} size="sm" />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>

        <aside className="space-y-6">
          <div className="card card-pad">
            <h2 className="text-base font-bold">Profile strength</h2>
            <p className="mt-1 text-[13px] text-ink-400">
              Recruiters see this information with every application.
            </p>

            <div className="mt-5 flex items-end justify-between">
              <span className="font-display text-4xl font-extrabold text-ink-950">
                {completeness}%
              </span>
              <span className="text-xs font-semibold text-ink-400">complete</span>
            </div>

            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-ink-100">
              <div
                className="h-full rounded-full bg-brand-600 transition-all duration-700"
                style={{ width: `${completeness}%` }}
              />
            </div>

            <ul className="mt-5 space-y-2.5">
              {[
                ['Phone number', profile?.phone],
                ['Skills', profile?.skills],
                ['Resume link', profile?.resume_url],
                ['Short bio', profile?.bio],
              ].map(([label, value]) => (
                <li
                  key={label}
                  className="flex items-center justify-between text-[13px]"
                >
                  <span className="text-ink-500">{label}</span>
                  {value ? (
                    <span className="inline-flex items-center gap-1 font-semibold text-success-600">
                      <CheckCircleIcon size={15} /> Added
                    </span>
                  ) : (
                    <span className="font-semibold text-warn-600">Missing</span>
                  )}
                </li>
              ))}
            </ul>

            <Link to="/student/profile" className="btn btn-secondary btn-sm mt-5 w-full">
              Update profile
            </Link>
          </div>

          <div className="card card-pad bg-ink-950 text-white">
            <h2 className="font-display text-base font-bold text-white">
              Eligibility snapshot
            </h2>
            <p className="mt-1 text-[13px] text-ink-400">
              Jobs are filtered against these values automatically.
            </p>

            <dl className="mt-5 space-y-3">
              {[
                ['Branch', profile?.branch_name || '—'],
                ['Year of study', profile ? `Year ${profile.year}` : '—'],
                ['CGPA', profile ? Number(profile.cgpa).toFixed(2) : '—'],
                [
                  'Placement status',
                  profile?.is_placed ? 'Placed' : 'Actively applying',
                ],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex items-center justify-between border-b border-white/10 pb-2.5 last:border-0 last:pb-0"
                >
                  <dt className="text-[13px] text-ink-400">{label}</dt>
                  <dd className="text-[13px] font-semibold text-white">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </aside>
      </div>
    </>
  );
}