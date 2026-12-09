import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

import api from '../../api/axios';
import EmptyState from '../../components/EmptyState';
import Loader from '../../components/Loader';
import PageHeader from '../../components/PageHeader';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import {
  AlertIcon,
  BriefcaseIcon,
  BuildingIcon,
  CheckCircleIcon,
  ChevronRightIcon,
  FileIcon,
  PlusIcon,
  UsersIcon,
} from '../../components/Icons';
import { formatDate, formatPackage } from '../../utils/format';

export default function CompanyDashboard() {
  const [profile, setProfile] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [applicantCounts, setApplicantCounts] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;

    async function load() {
      try {
        const [profileRes, jobsRes] = await Promise.all([
          api.get('/companies/me'),
          api.get('/jobs/mine'),
        ]);
        if (ignore) return;

        setProfile(profileRes.data);
        setJobs(jobsRes.data);

        const counts = {};
        await Promise.all(
          jobsRes.data.slice(0, 6).map(async (job) => {
            try {
              const { data } = await api.get(`/applications/job/${job.id}`);
              counts[job.id] = data.applicants.length;
            } catch {
              counts[job.id] = Number(job.applicant_count || 0);
            }
          })
        );
        if (!ignore) setApplicantCounts(counts);
      } catch {
        /* interceptor handles auth */
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    load();
    return () => {
      ignore = true;
    };
  }, []);

  const stats = useMemo(() => {
    const open = jobs.filter((job) => job.status === 'open').length;
    const applicants = jobs.reduce(
      (sum, job) => sum + Number(applicantCounts[job.id] ?? job.applicant_count ?? 0),
      0
    );
    const avgPackage =
      jobs.length > 0
        ? jobs.reduce((sum, job) => sum + Number(job.package_lpa || 0), 0) / jobs.length
        : 0;

    return { open, applicants, avgPackage };
  }, [jobs, applicantCounts]);

  if (loading) return <Loader text="Loading recruiter dashboard" />;

  return (
    <>
      <PageHeader
        eyebrow="Recruiter workspace"
        title={profile?.company_name || 'Company dashboard'}
        subtitle="Manage campus job postings and move candidates through your hiring funnel."
        actions={
          <Link to="/company/post-job" className="btn btn-primary btn-sm">
            <PlusIcon size={16} /> Post job
          </Link>
        }
        meta={
          <>
            <StatusBadge value={Boolean(profile?.is_approved)} />
            {profile?.location ? (
              <span className="chip">
                <BuildingIcon size={14} /> {profile.location}
              </span>
            ) : null}
          </>
        }
      />

      {!profile?.is_approved ? (
        <div className="card mb-6 flex items-start gap-4 border-warn-200 bg-warn-50 p-5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-warn-600 text-white">
            <AlertIcon size={20} />
          </span>
          <div>
            <h2 className="text-base font-bold text-warn-800">
              Approval pending
            </h2>
            <p className="mt-1 text-sm text-warn-700">
              The placement cell must approve your company before you can post
              jobs. You can still view your profile while waiting.
            </p>
          </div>
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total jobs"
          value={jobs.length}
          hint={`${stats.open} currently open`}
          icon={BriefcaseIcon}
        />
        <StatCard
          label="Applications"
          value={stats.applicants}
          hint="Across visible postings"
          icon={UsersIcon}
          tone="ink"
        />
        <StatCard
          label="Approval"
          value={profile?.is_approved ? 'Live' : 'Pending'}
          hint={profile?.is_approved ? 'Posting enabled' : 'Posting locked'}
          icon={CheckCircleIcon}
          tone={profile?.is_approved ? 'success' : 'warn'}
        />
        <StatCard
          label="Avg package"
          value={jobs.length ? `₹${stats.avgPackage.toFixed(1)} LPA` : '—'}
          hint="Across all postings"
          icon={FileIcon}
          tone="brand"
        />
      </div>

      <div className="card mt-6 overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-ink-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-bold">Your job postings</h2>
            <p className="text-[13px] text-ink-400">
              Track status, deadlines and applicant counts.
            </p>
          </div>
          <Link to="/company/post-job" className="btn btn-secondary btn-sm">
            <PlusIcon size={15} /> New posting
          </Link>
        </div>

        {jobs.length === 0 ? (
          <div className="p-5">
            <EmptyState
              icon={BriefcaseIcon}
              title="No jobs posted yet"
              message={
                profile?.is_approved
                  ? 'Create your first campus role and eligible students will be notified.'
                  : 'Your company must be approved before posting jobs.'
              }
              action={
                profile?.is_approved ? (
                  <Link to="/company/post-job" className="btn btn-primary btn-sm">
                    Post first job
                  </Link>
                ) : null
              }
            />
          </div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Role</th>
                  <th>Package</th>
                  <th>Deadline</th>
                  <th>Applicants</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {jobs.map((job) => (
                  <tr key={job.id}>
                    <td>
                      <p className="font-semibold text-ink-900">{job.title}</p>
                      <p className="text-xs text-ink-400">
                        {job.branches || 'All eligible branches'}
                      </p>
                    </td>
                    <td className="whitespace-nowrap font-semibold text-ink-800">
                      {formatPackage(job.package_lpa, job.job_type)}
                    </td>
                    <td className="whitespace-nowrap text-ink-500">
                      {formatDate(job.deadline)}
                    </td>
                    <td className="font-semibold text-ink-800">
                      {applicantCounts[job.id] ?? job.applicant_count ?? 0}
                    </td>
                    <td>
                      <StatusBadge value={job.status} size="sm" />
                    </td>
                    <td className="text-right">
                      <Link
                        to={`/company/jobs/${job.id}/applicants`}
                        className="btn btn-ghost btn-sm text-brand-600"
                      >
                        Applicants <ChevronRightIcon size={15} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}