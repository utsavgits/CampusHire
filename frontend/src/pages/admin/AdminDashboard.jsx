import { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import api from '../../api/axios';
import EmptyState from '../../components/EmptyState';
import Loader from '../../components/Loader';
import PageHeader from '../../components/PageHeader';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import {
  AwardIcon,
  BriefcaseIcon,
  BuildingIcon,
  FileIcon,
  GraduationIcon,
  TrendingUpIcon,
  UsersIcon,
} from '../../components/Icons';
import { formatDate } from '../../utils/format';

const COLORS = ['#635bff', '#f59e0b', '#10b981', '#ef4444'];

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;
    api
      .get('/admin/stats')
      .then(({ data }) => !ignore && setStats(data))
      .catch(() => {})
      .finally(() => !ignore && setLoading(false));
    return () => {
      ignore = true;
    };
  }, []);

  if (loading) return <Loader text="Loading placement analytics" />;

  const totals = stats?.totals || {};

  return (
    <>
      <PageHeader
        eyebrow="Placement cell"
        title="Admin dashboard"
        subtitle="A decision view for student placements, company approvals and application movement."
        meta={
          <>
            <span className="chip">Updated live from MySQL</span>
            <span className="chip">{totals.total_applications || 0} applications</span>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Students"
          value={totals.total_students || 0}
          hint={`${totals.placed_students || 0} placed`}
          icon={GraduationIcon}
          progress={totals.placement_rate || 0}
        />
        <StatCard
          label="Placement rate"
          value={`${totals.placement_rate || 0}%`}
          hint="Selected students / total students"
          icon={TrendingUpIcon}
          tone="success"
        />
        <StatCard
          label="Companies"
          value={totals.approved_companies || 0}
          hint={`${totals.pending_companies || 0} pending approval`}
          icon={BuildingIcon}
          tone="warn"
        />
        <StatCard
          label="Highest package"
          value={
            totals.highest_package_lpa
              ? `₹${Number(totals.highest_package_lpa).toFixed(1)} LPA`
              : '—'
          }
          hint={
            totals.avg_package_lpa
              ? `Avg ₹${Number(totals.avg_package_lpa).toFixed(1)} LPA`
              : 'Based on selected students'
          }
          icon={AwardIcon}
          tone="brand"
        />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <section className="card card-pad xl:col-span-2">
          <div className="mb-5">
            <h2 className="text-base font-bold">Branch-wise placement</h2>
            <p className="text-[13px] text-ink-400">
              Placement rate across all seeded branches.
            </p>
          </div>

          <div className="h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.by_branch || []}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e9edf3" />
                <XAxis dataKey="branch" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} />
                <Tooltip
                  cursor={{ fill: '#f5f7fa' }}
                  contentStyle={{
                    borderRadius: 14,
                    border: '1px solid #e9edf3',
                    boxShadow: '0 12px 25px rgba(11,15,29,0.12)',
                  }}
                />
                <Bar dataKey="total_students" fill="#cfd6e4" radius={[8, 8, 0, 0]} />
                <Bar dataKey="placed_students" fill="#635bff" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="card card-pad">
          <div className="mb-5">
            <h2 className="text-base font-bold">Application funnel</h2>
            <p className="text-[13px] text-ink-400">
              Current distribution by stage.
            </p>
          </div>

          {(stats.funnel || []).length === 0 ? (
            <EmptyState compact icon={FileIcon} title="No funnel data" />
          ) : (
            <>
              <div className="h-[230px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={stats.funnel}
                      dataKey="count"
                      nameKey="status"
                      innerRadius={60}
                      outerRadius={90}
                      paddingAngle={4}
                    >
                      {stats.funnel.map((_, index) => (
                        <Cell key={index} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        borderRadius: 14,
                        border: '1px solid #e9edf3',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="mt-2 grid grid-cols-2 gap-2">
                {stats.funnel.map((item, index) => (
                  <div key={item.status} className="rounded-xl bg-ink-50 p-3">
                    <span
                      className="mb-2 block h-2 w-8 rounded-full"
                      style={{ background: COLORS[index % COLORS.length] }}
                    />
                    <p className="text-xs font-semibold capitalize text-ink-500">
                      {item.status}
                    </p>
                    <p className="text-lg font-extrabold text-ink-950">
                      {item.count}
                    </p>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <section className="card overflow-hidden">
          <div className="border-b border-ink-100 px-5 py-4">
            <h2 className="text-base font-bold">Top recruiters</h2>
            <p className="text-[13px] text-ink-400">
              Companies with the most selected candidates.
            </p>
          </div>

          {(stats.top_recruiters || []).length === 0 ? (
            <div className="p-5">
              <EmptyState compact icon={BuildingIcon} title="No selected candidates yet" />
            </div>
          ) : (
            <div className="divide-y divide-ink-100">
              {stats.top_recruiters.map((item, index) => (
                <div key={item.company_name} className="flex items-center gap-4 px-5 py-4">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-sm font-extrabold text-brand-700">
                    {index + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-ink-900">
                      {item.company_name}
                    </p>
                    <p className="text-xs text-ink-400">
                      Highest package ₹{Number(item.highest_package_lpa || 0).toFixed(1)} LPA
                    </p>
                  </div>
                  <span className="rounded-full bg-success-50 px-3 py-1 text-xs font-bold text-success-700">
                    {item.selected_count} selected
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="card overflow-hidden">
          <div className="border-b border-ink-100 px-5 py-4">
            <h2 className="text-base font-bold">Recent applications</h2>
            <p className="text-[13px] text-ink-400">
              Latest movement across the placement system.
            </p>
          </div>

          <div className="divide-y divide-ink-100">
            {(stats.recent_applications || []).map((item) => (
              <div key={item.id} className="flex items-center gap-4 px-5 py-4">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-ink-100 text-ink-500">
                  <UsersIcon size={17} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-ink-900">
                    {item.student_name}
                  </p>
                  <p className="truncate text-xs text-ink-400">
                    {item.title} · {item.company_name}
                  </p>
                </div>
                <div className="text-right">
                  <StatusBadge value={item.status} size="sm" />
                  <p className="mt-1 text-[11px] text-ink-400">
                    {formatDate(item.applied_at)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}