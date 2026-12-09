import { useEffect, useState } from 'react';

import api from '../../api/axios';
import Loader from '../../components/Loader';
import PageHeader from '../../components/PageHeader';
import StatusBadge from '../../components/StatusBadge';
import { useToast } from '../../context/ToastContext';
import {
  AwardIcon,
  CheckCircleIcon,
  GraduationIcon,
  LinkIcon,
  MailIcon,
  PhoneIcon,
  UserIcon,
} from '../../components/Icons';

export default function StudentProfile() {
  const toast = useToast();
  const [branches, setBranches] = useState([]);
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let ignore = false;

    async function load() {
      try {
        const [profileRes, branchRes] = await Promise.all([
          api.get('/students/me'),
          api.get('/students/branches'),
        ]);
        if (ignore) return;
        setBranches(branchRes.data);
        setForm({
          name: profileRes.data.name || '',
          email: profileRes.data.email || '',
          roll_no: profileRes.data.roll_no || '',
          branch_id: String(profileRes.data.branch_id || ''),
          year: String(profileRes.data.year || '4'),
          cgpa: String(profileRes.data.cgpa || ''),
          phone: profileRes.data.phone || '',
          skills: profileRes.data.skills || '',
          resume_url: profileRes.data.resume_url || '',
          bio: profileRes.data.bio || '',
          is_placed: Boolean(profileRes.data.is_placed),
          branch_code: profileRes.data.branch_code,
        });
      } catch {
        toast.error('Could not load your profile.');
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

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);

    try {
      const { data } = await api.put('/students/me', {
        name: form.name.trim(),
        branch_id: Number(form.branch_id),
        year: Number(form.year),
        cgpa: Number(form.cgpa),
        phone: form.phone.trim() || null,
        skills: form.skills.trim() || null,
        resume_url: form.resume_url.trim() || null,
        bio: form.bio.trim() || null,
      });

      setForm((current) => ({
        ...current,
        ...data.student,
        branch_id: String(data.student.branch_id),
        year: String(data.student.year),
        cgpa: String(data.student.cgpa),
      }));

      toast.success('Profile updated successfully');
    } catch (error) {
      const response = error.response?.data;
      toast.error(
        response?.errors?.length
          ? response.errors.map((item) => item.message).join(' ')
          : response?.message || 'Could not update profile.'
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading || !form) return <Loader text="Loading profile" />;

  const completed = [
    form.phone,
    form.skills,
    form.resume_url,
    form.bio,
  ].filter(Boolean).length;

  return (
    <>
      <PageHeader
        eyebrow="Profile"
        title="Student profile"
        subtitle="Keep your academic and contact details current. Recruiters see this information in applicant lists."
        meta={
          <>
            <span className="chip">
              <GraduationIcon size={14} /> {form.roll_no}
            </span>
            <span className="chip">{form.branch_code}</span>
            <StatusBadge value={form.is_placed ? 'placed' : 'applied'} />
          </>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <form onSubmit={handleSubmit} className="card card-pad">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Full name" icon={UserIcon}>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                required
                className="input"
              />
            </Field>

            <Field label="Email address" icon={MailIcon}>
              <input value={form.email} disabled className="input" />
            </Field>

            <Field label="Roll number" icon={GraduationIcon}>
              <input value={form.roll_no} disabled className="input" />
            </Field>

            <Field label="Branch">
              <select
                name="branch_id"
                value={form.branch_id}
                onChange={handleChange}
                required
                className="input"
              >
                {branches.map((branch) => (
                  <option key={branch.id} value={branch.id}>
                    {branch.code} — {branch.name}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Current year">
              <select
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

            <Field label="CGPA">
              <input
                name="cgpa"
                type="number"
                min="0"
                max="10"
                step="0.01"
                value={form.cgpa}
                onChange={handleChange}
                required
                className="input"
              />
            </Field>

            <Field label="Phone number" icon={PhoneIcon}>
              <input
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="+91 98765 43210"
                className="input"
              />
            </Field>

            <Field label="Resume URL" icon={LinkIcon}>
              <input
                name="resume_url"
                type="url"
                value={form.resume_url}
                onChange={handleChange}
                placeholder="https://drive.google.com/..."
                className="input"
              />
            </Field>

            <div className="sm:col-span-2">
              <Field label="Skills">
                <textarea
                  name="skills"
                  rows="3"
                  value={form.skills}
                  onChange={handleChange}
                  placeholder="React, Node.js, MySQL, Java, Data Structures"
                  className="input resize-y"
                />
              </Field>
            </div>

            <div className="sm:col-span-2">
              <Field label="Short bio">
                <textarea
                  name="bio"
                  rows="4"
                  value={form.bio}
                  onChange={handleChange}
                  placeholder="A short introduction for recruiters."
                  className="input resize-y"
                />
              </Field>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3 border-t border-ink-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[13px] text-ink-400">
              Changes are visible to recruiters immediately.
            </p>
            <button type="submit" disabled={saving} className="btn btn-primary">
              {saving ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        </form>

        <aside className="space-y-6">
          <div className="card card-pad">
            <h2 className="text-base font-bold">Profile readiness</h2>
            <p className="mt-1 text-[13px] text-ink-400">
              Add contact, skills, resume and bio to improve recruiter screening.
            </p>

            <div className="mt-5 flex items-end justify-between">
              <span className="font-display text-4xl font-extrabold text-ink-950">
                {Math.round(((completed + 4) / 8) * 100)}%
              </span>
              <span className="text-xs font-semibold text-ink-400">
                {completed + 4}/8 complete
              </span>
            </div>

            <div className="mt-3 h-2 overflow-hidden rounded-full bg-ink-100">
              <div
                className="h-full rounded-full bg-brand-600"
                style={{ width: `${Math.round(((completed + 4) / 8) * 100)}%` }}
              />
            </div>

            <ul className="mt-5 space-y-2.5">
              {[
                ['Basic academic details', true],
                ['Phone number', form.phone],
                ['Skills', form.skills],
                ['Resume URL', form.resume_url],
                ['Bio', form.bio],
              ].map(([label, done]) => (
                <li key={label} className="flex items-center gap-2 text-[13px]">
                  <CheckCircleIcon
                    size={15}
                    className={done ? 'text-success-600' : 'text-ink-300'}
                  />
                  <span className={done ? 'text-ink-700' : 'text-ink-400'}>
                    {label}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="card card-pad bg-ink-950">
            <AwardIcon size={22} className="text-brand-300" />
            <h2 className="mt-4 font-display text-lg font-bold text-white">
              Placement status
            </h2>
            <p className="mt-2 text-sm text-ink-400">
              Your placement status is updated automatically when a recruiter
              marks an application as selected.
            </p>
            <div className="mt-4">
              <StatusBadge value={form.is_placed ? 'placed' : 'applied'} />
            </div>
          </div>
        </aside>
      </div>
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