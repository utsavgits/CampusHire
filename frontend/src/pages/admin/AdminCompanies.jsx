import { useEffect, useMemo, useState } from 'react';

import api from '../../api/axios';
import EmptyState from '../../components/EmptyState';
import Loader from '../../components/Loader';
import PageHeader from '../../components/PageHeader';
import StatusBadge from '../../components/StatusBadge';
import { useToast } from '../../context/ToastContext';
import {
  BuildingIcon,
  CheckCircleIcon,
  LinkIcon,
  SearchIcon,
  XCircleIcon,
} from '../../components/Icons';
import { formatDate } from '../../utils/format';

export default function AdminCompanies() {
  const toast = useToast();
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  async function load() {
    try {
      const { data } = await api.get('/companies');
      setCompanies(data);
    } catch {
      toast.error('Could not load companies.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const visible = useMemo(() => {
    const text = query.trim().toLowerCase();
    if (!text) return companies;
    return companies.filter((company) =>
      [
        company.company_name,
        company.name,
        company.email,
        company.location,
      ]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(text))
    );
  }, [companies, query]);

  async function setApproval(company, isApproved) {
    setUpdatingId(company.id);
    try {
      await api.patch(`/companies/${company.id}/approve`, {
        is_approved: isApproved,
      });
      toast.success(
        `${company.company_name} ${isApproved ? 'approved' : 'moved to pending'}`
      );
      await load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not update approval.');
    } finally {
      setUpdatingId(null);
    }
  }

  if (loading) return <Loader text="Loading companies" />;

  const pending = companies.filter((company) => !company.is_approved).length;

  return (
    <>
      <PageHeader
        eyebrow="Company approvals"
        title="Manage recruiters"
        subtitle="Approve recruiter accounts before they can post campus opportunities."
        meta={
          <>
            <span className="chip">{companies.length} total companies</span>
            <span className="chip">{pending} pending review</span>
          </>
        }
      />

      <div className="card mb-6 p-4">
        <div className="relative">
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-300">
            <SearchIcon size={18} />
          </span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by company, contact, email or location"
            className="input pl-11"
          />
        </div>
      </div>

      {visible.length === 0 ? (
        <EmptyState
          icon={BuildingIcon}
          title="No companies found"
          message="Try a different search term."
        />
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {visible.map((company) => (
            <article key={company.id} className="card card-hover p-5">
              <div className="flex items-start gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-ink-950 text-sm font-extrabold text-white">
                  {company.company_name.slice(0, 2).toUpperCase()}
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="truncate text-base font-bold text-ink-950">
                      {company.company_name}
                    </h2>
                    <StatusBadge value={Boolean(company.is_approved)} size="sm" />
                  </div>
                  <p className="mt-1 text-sm text-ink-500">
                    {company.name} · {company.email}
                  </p>
                  <p className="mt-1 text-xs text-ink-400">
                    Registered {formatDate(company.created_at)}
                  </p>
                </div>
              </div>

              {company.description ? (
                <p className="mt-4 line-clamp-2 text-sm leading-relaxed text-ink-500">
                  {company.description}
                </p>
              ) : (
                <p className="mt-4 rounded-xl bg-ink-50 px-3 py-2 text-sm text-ink-400">
                  No company description added.
                </p>
              )}

              <div className="mt-4 flex flex-wrap gap-2">
                {company.location ? (
                  <span className="chip">{company.location}</span>
                ) : null}
                {company.website ? (
                  <a
                    href={company.website}
                    target="_blank"
                    rel="noreferrer"
                    className="chip hover:border-brand-200 hover:text-brand-700"
                  >
                    <LinkIcon size={13} /> Website
                  </a>
                ) : null}
              </div>

              <div className="mt-5 flex flex-wrap gap-2 border-t border-ink-100 pt-4">
                {company.is_approved ? (
                  <button
                    type="button"
                    disabled={updatingId === company.id}
                    onClick={() => setApproval(company, false)}
                    className="btn btn-danger-soft btn-sm"
                  >
                    <XCircleIcon size={15} /> Revoke approval
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={updatingId === company.id}
                    onClick={() => setApproval(company, true)}
                    className="btn btn-success btn-sm"
                  >
                    <CheckCircleIcon size={15} /> Approve company
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}