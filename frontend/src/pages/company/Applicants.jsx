import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import api from '../../api/axios';
import EmptyState from '../../components/EmptyState';
import Loader from '../../components/Loader';
import Modal from '../../components/Modal';
import PageHeader from '../../components/PageHeader';
import StatusBadge from '../../components/StatusBadge';
import { useToast } from '../../context/ToastContext';
import {
  ArrowLeftIcon,
  AwardIcon,
  FileIcon,
  GraduationIcon,
  LinkIcon,
  MailIcon,
  PhoneIcon,
  SearchIcon,
  UsersIcon,
} from '../../components/Icons';
import { formatDate } from '../../utils/format';

const transitions = {
  applied: [
    { value: 'shortlisted', label: 'Shortlist', className: 'btn-primary' },
    { value: 'rejected', label: 'Reject', className: 'btn-danger-soft' },
  ],
  shortlisted: [
    { value: 'selected', label: 'Select', className: 'btn-success' },
    { value: 'rejected', label: 'Reject', className: 'btn-danger-soft' },
  ],
  selected: [],
  rejected: [],
};

export default function Applicants() {
  const { jobId } = useParams();
  const toast = useToast();

  const [job, setJob] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [funnel, setFunnel] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  async function load() {
    try {
      const { data } = await api.get(`/applications/job/${jobId}`);
      setJob(data.job);
      setApplicants(data.applicants || []);
      setFunnel(data.funnel || []);
    } catch {
      toast.error('Could not load applicants.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jobId]);

  const visible = useMemo(() => {
    const text = query.trim().toLowerCase();
    return applicants.filter((item) => {
      if (!text) return true;
      return (
        item.name.toLowerCase().includes(text) ||
        item.email.toLowerCase().includes(text) ||
        item.roll_no.toLowerCase().includes(text) ||
        item.branch_code.toLowerCase().includes(text)
      );
    });
  }, [applicants, query]);

  async function updateStatus(applicant, status) {
    setUpdatingId(applicant.id);
    try {
      await api.patch(`/applications/${applicant.id}/status`, { status });
      toast.success(`${applicant.name} marked as ${status}`);
      await load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not update status.');
    } finally {
      setUpdatingId(null);
    }
  }

  if (loading) return <Loader text="Loading applicants" />;

  return (
    <>
      <PageHeader
        eyebrow="Applicant pipeline"
        title={job?.title || 'Applicants'}
        subtitle={`${job?.company_name || 'Company'} · Review candidates and update selection status.`}
        actions={
          <Link to="/company" className="btn btn-secondary btn-sm">
            <ArrowLeftIcon size={15} /> Back to jobs
          </Link>
        }
        meta={
          <>
            <StatusBadge value={job?.status || 'open'} />
            <span className="chip">{applicants.length} applicants</span>
          </>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-4">
        {['applied', 'shortlisted', 'selected', 'rejected'].map((status) => {
          const row = funnel.find((item) => item.status === status);
          return (
            <div key={status} className="card p-4">
              <StatusBadge value={status} size="sm" />
              <p className="mt-3 font-display text-3xl font-extrabold text-ink-950">
                {row?.count || 0}
              </p>
            </div>
          );
        })}
      </div>

      <div className="card mb-6 p-4">
        <div className="relative">
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-300">
            <SearchIcon size={18} />
          </span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by name, email, roll number or branch"
            className="input pl-11"
          />
        </div>
      </div>

      {visible.length === 0 ? (
        <EmptyState
          icon={UsersIcon}
          title="No applicants found"
          message="Adjust search filters or wait for eligible students to apply."
        />
      ) : (
        <div className="card overflow-hidden">
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Candidate</th>
                  <th>Branch</th>
                  <th>CGPA</th>
                  <th>Applied</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((applicant) => (
                  <tr key={applicant.id}>
                    <td>
                      <button
                        type="button"
                        onClick={() => setSelected(applicant)}
                        className="text-left"
                      >
                        <p className="font-semibold text-ink-900 hover:text-brand-600">
                          {applicant.name}
                        </p>
                        <p className="text-xs text-ink-400">{applicant.email}</p>
                      </button>
                    </td>
                    <td>
                      <p className="font-semibold text-ink-800">
                        {applicant.branch_code}
                      </p>
                      <p className="text-xs text-ink-400">{applicant.roll_no}</p>
                    </td>
                    <td className="font-semibold text-ink-800">
                      {Number(applicant.cgpa).toFixed(2)}
                    </td>
                    <td className="whitespace-nowrap text-ink-500">
                      {formatDate(applicant.applied_at)}
                    </td>
                    <td>
                      <StatusBadge value={applicant.status} size="sm" />
                    </td>
                    <td>
                      <div className="flex flex-wrap gap-1.5">
                        {(transitions[applicant.status] || []).length === 0 ? (
                          <span className="text-xs font-semibold text-ink-400">
                            Final
                          </span>
                        ) : (
                          transitions[applicant.status].map((action) => (
                            <button
                              key={action.value}
                              type="button"
                              disabled={updatingId === applicant.id}
                              onClick={() => updateStatus(applicant, action.value)}
                              className={`btn btn-sm ${action.className}`}
                            >
                              {action.label}
                            </button>
                          ))
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.name || 'Candidate profile'}
        description={selected ? `${selected.roll_no} · ${selected.branch_name}` : ''}
      >
        {selected ? (
          <div className="space-y-5">
            <div className="grid gap-3 sm:grid-cols-2">
              <Info icon={MailIcon} label="Email" value={selected.email} />
              <Info icon={PhoneIcon} label="Phone" value={selected.phone || '—'} />
              <Info
                icon={GraduationIcon}
                label="CGPA"
                value={Number(selected.cgpa).toFixed(2)}
              />
              <Info
                icon={AwardIcon}
                label="Placement"
                value={selected.is_placed ? 'Placed' : 'Not placed'}
              />
            </div>

            <div>
              <p className="label">Skills</p>
              <p className="rounded-xl bg-ink-50 p-3 text-sm text-ink-600">
                {selected.skills || 'No skills added.'}
              </p>
            </div>

            <div>
              <p className="label">Bio</p>
              <p className="rounded-xl bg-ink-50 p-3 text-sm text-ink-600">
                {selected.bio || 'No bio added.'}
              </p>
            </div>

            {selected.resume_url ? (
              <a
                href={selected.resume_url}
                target="_blank"
                rel="noreferrer"
                className="btn btn-primary w-full"
              >
                <LinkIcon size={16} /> Open resume
              </a>
            ) : (
              <div className="rounded-xl border border-warn-200 bg-warn-50 p-3 text-sm text-warn-700">
                Resume link not added by candidate.
              </div>
            )}
          </div>
        ) : null}
      </Modal>
    </>
  );
}

function Info({ icon: Icon, label, value }) {
  return (
    <div className="rounded-xl border border-ink-200 bg-white p-3">
      <div className="flex items-center gap-2 text-xs font-semibold text-ink-400">
        <Icon size={14} /> {label}
      </div>
      <p className="mt-1 text-sm font-semibold text-ink-900">{value}</p>
    </div>
  );
}