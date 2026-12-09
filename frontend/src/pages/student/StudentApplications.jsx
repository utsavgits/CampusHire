import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

import api from '../../api/axios';
import EmptyState from '../../components/EmptyState';
import Loader from '../../components/Loader';
import PageHeader from '../../components/PageHeader';
import StatusBadge from '../../components/StatusBadge';
import { FileIcon, SearchIcon } from '../../components/Icons';
import { formatDate, formatPackage } from '../../utils/format';

const tabs = [
  { key: 'all', label: 'All' },
  { key: 'applied', label: 'Applied' },
  { key: 'shortlisted', label: 'Shortlisted' },
  { key: 'selected', label: 'Selected' },
  { key: 'rejected', label: 'Rejected' },
];

export default function StudentApplications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('all');
  const [query, setQuery] = useState('');

  useEffect(() => {
    let ignore = false;
    api
      .get('/applications/mine')
      .then(({ data }) => !ignore && setApplications(data))
      .catch(() => {})
      .finally(() => !ignore && setLoading(false));
    return () => {
      ignore = true;
    };
  }, []);

  const counts = useMemo(() => {
    const result = { all: applications.length };
    applications.forEach((item) => {
      result[item.status] = (result[item.status] || 0) + 1;
    });
    return result;
  }, [applications]);

  const visible = useMemo(() => {
    const text = query.trim().toLowerCase();
    return applications.filter((item) => {
      const matchesTab = tab === 'all' || item.status === tab;
      const matchesText =
        !text ||
        item.title.toLowerCase().includes(text) ||
        item.company_name.toLowerCase().includes(text);
      return matchesTab && matchesText;
    });
  }, [applications, tab, query]);

  if (loading) return <Loader text="Loading your applications" />;

  return (
    <>
      <PageHeader
        eyebrow="Tracking"
        title="My applications"
        subtitle="Every role you have applied to, with its current stage in the hiring process."
      />

      {applications.length === 0 ? (
        <EmptyState
          icon={FileIcon}
          title="You have not applied anywhere yet"
          message="Once you apply to an eligible role, you can follow its progress from applied through to selected."
          action={
            <Link to="/student/jobs" className="btn btn-primary btn-sm">
              Browse eligible jobs
            </Link>
          }
        />
      ) : (
        <>
          <div className="card mb-6 flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap gap-1.5 rounded-xl bg-ink-100 p-1">
              {tabs.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setTab(item.key)}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-[13px] font-semibold transition ${
                    tab === item.key
                      ? 'bg-white text-ink-900 shadow-sm'
                      : 'text-ink-500 hover:text-ink-800'
                  }`}
                >
                  {item.label}
                  <span
                    className={`rounded-full px-1.5 text-[11px] font-bold ${
                      tab === item.key
                        ? 'bg-brand-50 text-brand-700'
                        : 'bg-white/70 text-ink-400'
                    }`}
                  >
                    {counts[item.key] || 0}
                  </span>
                </button>
              ))}
            </div>

            <div className="relative lg:w-72">
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-300">
                <SearchIcon size={18} />
              </span>
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search applications"
                className="input pl-11"
              />
            </div>
          </div>

          {visible.length === 0 ? (
            <EmptyState
              compact
              title="Nothing in this stage"
              message="Switch to another tab to see your other applications."
            />
          ) : (
            <div className="card overflow-hidden">
              <div className="table-wrap hidden sm:block">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Role</th>
                      <th>Company</th>
                      <th>Package</th>
                      <th>Applied on</th>
                      <th>Last update</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visible.map((item) => (
                      <tr key={item.id}>
                        <td>
                          <span className="font-semibold text-ink-900">
                            {item.title}
                          </span>
                          <span className="mt-0.5 block text-xs text-ink-400">
                            {item.job_type === 'internship'
                              ? 'Internship'
                              : 'Full time'}
                          </span>
                        </td>
                        <td>{item.company_name}</td>
                        <td className="whitespace-nowrap font-semibold text-ink-800">
                          {formatPackage(item.package_lpa, item.job_type)}
                        </td>
                        <td className="whitespace-nowrap text-ink-500">
                          {formatDate(item.applied_at)}
                        </td>
                        <td className="whitespace-nowrap text-ink-500">
                          {formatDate(item.updated_at)}
                        </td>
                        <td>
                          <StatusBadge value={item.status} size="sm" />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="divide-y divide-ink-100 sm:hidden">
                {visible.map((item) => (
                  <div key={item.id} className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-bold text-ink-950">{item.title}</p>
                        <p className="text-[13px] text-ink-400">
                          {item.company_name}
                        </p>
                      </div>
                      <StatusBadge value={item.status} size="sm" />
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-3 text-[13px]">
                      <div>
                        <p className="text-ink-400">Package</p>
                        <p className="font-semibold text-ink-800">
                          {formatPackage(item.package_lpa, item.job_type)}
                        </p>
                      </div>
                      <div>
                        <p className="text-ink-400">Applied</p>
                        <p className="font-semibold text-ink-800">
                          {formatDate(item.applied_at)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </>
  );
}