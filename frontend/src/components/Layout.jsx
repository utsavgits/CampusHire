import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';

import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { initials, timeAgo } from '../utils/format';
import {
  BellIcon,
  BriefcaseIcon,
  BuildingIcon,
  ChevronDownIcon,
  CloseIcon,
  FileIcon,
  GridIcon,
  LogoMark,
  LogoutIcon,
  MenuIcon,
  PlusIcon,
  UserIcon,
  UsersIcon,
} from './Icons';

const navConfig = {
  student: [
    { label: 'Overview', to: '/student', icon: GridIcon, end: true },
    { label: 'Browse jobs', to: '/student/jobs', icon: BriefcaseIcon },
    { label: 'My applications', to: '/student/applications', icon: FileIcon },
    { label: 'My profile', to: '/student/profile', icon: UserIcon },
  ],
  company: [
    { label: 'Overview', to: '/company', icon: GridIcon, end: true },
    { label: 'Post a job', to: '/company/post-job', icon: PlusIcon },
  ],
  admin: [
    { label: 'Overview', to: '/admin', icon: GridIcon, end: true },
    { label: 'Companies', to: '/admin/companies', icon: BuildingIcon },
  ],
};

const roleLabel = {
  student: 'Student',
  company: 'Recruiter',
  admin: 'Placement cell',
};

function useClickOutside(ref, handler) {
  useEffect(() => {
    function listener(event) {
      if (!ref.current || ref.current.contains(event.target)) return;
      handler();
    }
    document.addEventListener('mousedown', listener);
    return () => document.removeEventListener('mousedown', listener);
  }, [ref, handler]);
}

function SidebarContent({ items, user, onNavigate }) {
  return (
    <div className="flex h-full flex-col bg-ink-950">
      <div className="flex items-center gap-3 px-5 pb-6 pt-6">
        <LogoMark size={38} />
        <div>
          <p className="font-display text-[17px] font-extrabold leading-none text-white">
            CampusHire
          </p>
          <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-ink-400">
            Placement suite
          </p>
        </div>
      </div>

      <div className="px-3">
        <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-ink-500">
          {roleLabel[user.role]}
        </p>
        <nav className="space-y-1">
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onNavigate}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? 'sidebar-link-active' : ''}`
              }
            >
              <item.icon size={18} />
              {item.label}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="mt-auto p-4">
        <div className="rounded-2xl bg-white/5 p-4 shadow-inset ring-1 ring-white/10">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-xs font-bold text-white">
              {initials(user.name)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">
                {user.name}
              </p>
              <p className="truncate text-xs text-ink-400">{user.email}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const bellRef = useRef(null);
  const menuRef = useRef(null);

  useClickOutside(bellRef, () => setBellOpen(false));
  useClickOutside(menuRef, () => setMenuOpen(false));

  const items = navConfig[user.role] || [];

  useEffect(() => {
    setDrawerOpen(false);
    setBellOpen(false);
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    let ignore = false;

    async function load() {
      try {
        const { data } = await api.get('/notifications');
        if (ignore) return;
        setNotifications(data.notifications || []);
        setUnread(data.unread || 0);
      } catch {
        /* notifications are non-blocking */
      }
    }

    load();
    const timer = setInterval(load, 60000);

    return () => {
      ignore = true;
      clearInterval(timer);
    };
  }, [location.pathname]);

  async function markRead() {
    if (!unread) return;
    setUnread(0);
    setNotifications((current) =>
      current.map((item) => ({ ...item, is_read: 1 }))
    );
    try {
      await api.patch('/notifications/read');
    } catch {
      /* ignore */
    }
  }

  return (
    <div className="min-h-screen bg-ink-50">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[264px] lg:block">
        <SidebarContent items={items} user={user} />
      </aside>

      {drawerOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 animate-fade-in bg-ink-950/60"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 w-[272px] animate-slide-up shadow-pop">
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="absolute right-3 top-5 z-10 rounded-lg p-1.5 text-ink-400 hover:bg-white/10 hover:text-white"
              aria-label="Close menu"
            >
              <CloseIcon size={18} />
            </button>
            <SidebarContent
              items={items}
              user={user}
              onNavigate={() => setDrawerOpen(false)}
            />
          </div>
        </div>
      ) : null}

      <div className="lg:pl-[264px]">
        <header className="sticky top-0 z-30 border-b border-ink-200/80 bg-white/85 backdrop-blur-md">
          <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-2">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="btn btn-secondary btn-sm lg:hidden"
                aria-label="Open menu"
              >
                <MenuIcon size={18} />
              </button>

              <Link to={`/${user.role}`} className="flex items-center gap-2 lg:hidden">
                <LogoMark size={28} />
                <span className="font-display text-base font-extrabold text-ink-950">
                  CampusHire
                </span>
              </Link>

              <div className="hidden min-w-0 lg:block">
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-ink-400">
                  {roleLabel[user.role]} workspace
                </p>
                <p className="truncate text-sm font-semibold text-ink-900">
                  {user.name}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative" ref={bellRef}>
                <button
                  type="button"
                  onClick={() => {
                    setBellOpen((value) => !value);
                    if (!bellOpen) markRead();
                  }}
                  className="btn btn-secondary btn-sm relative"
                  aria-label="Notifications"
                >
                  <BellIcon size={18} />
                  {unread > 0 ? (
                    <span className="absolute -right-1 -top-1 flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-danger-500 px-1 text-[10px] font-bold text-white ring-2 ring-white">
                      {unread > 9 ? '9+' : unread}
                    </span>
                  ) : null}
                </button>

                {bellOpen ? (
                  <div className="absolute right-0 mt-2 w-[340px] max-w-[calc(100vw-2rem)] animate-slide-up overflow-hidden rounded-2xl border border-ink-200 bg-white shadow-pop">
                    <div className="flex items-center justify-between border-b border-ink-100 px-4 py-3">
                      <p className="text-sm font-bold text-ink-900">Notifications</p>
                      <span className="chip">{notifications.length}</span>
                    </div>

                    <div className="max-h-[320px] overflow-y-auto">
                      {notifications.length === 0 ? (
                        <p className="px-4 py-10 text-center text-sm text-ink-400">
                          You have no notifications yet.
                        </p>
                      ) : (
                        notifications.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              setBellOpen(false);
                              if (item.link) navigate(item.link);
                            }}
                            className="flex w-full gap-3 border-b border-ink-100 px-4 py-3 text-left transition last:border-0 hover:bg-ink-50"
                          >
                            <span
                              className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                                item.is_read ? 'bg-ink-200' : 'bg-brand-500'
                              }`}
                            />
                            <span className="min-w-0">
                              <span className="block text-[13px] font-medium leading-snug text-ink-700">
                                {item.message}
                              </span>
                              <span className="mt-1 block text-[11px] text-ink-400">
                                {timeAgo(item.created_at)}
                              </span>
                            </span>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                ) : null}
              </div>

              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setMenuOpen((value) => !value)}
                  className="flex items-center gap-2 rounded-xl border border-ink-200 bg-white py-1.5 pl-1.5 pr-2.5 shadow-sm transition hover:border-ink-300 hover:bg-ink-50"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-ink-950 text-[11px] font-bold text-white">
                    {initials(user.name)}
                  </span>
                  <span className="hidden text-sm font-semibold text-ink-700 sm:block">
                    {user.name.split(' ')[0]}
                  </span>
                  <ChevronDownIcon size={15} className="text-ink-400" />
                </button>

                {menuOpen ? (
                  <div className="absolute right-0 mt-2 w-60 animate-slide-up overflow-hidden rounded-2xl border border-ink-200 bg-white shadow-pop">
                    <div className="border-b border-ink-100 px-4 py-3">
                      <p className="truncate text-sm font-bold text-ink-900">
                        {user.name}
                      </p>
                      <p className="truncate text-xs text-ink-400">{user.email}</p>
                      <span className="mt-2 inline-flex rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-brand-700">
                        {roleLabel[user.role]}
                      </span>
                    </div>

                    {user.role === 'student' ? (
                      <Link
                        to="/student/profile"
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-ink-600 transition hover:bg-ink-50 hover:text-ink-900"
                      >
                        <UserIcon size={16} /> My profile
                      </Link>
                    ) : null}

                    {user.role === 'admin' ? (
                      <Link
                        to="/admin/companies"
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-ink-600 transition hover:bg-ink-50 hover:text-ink-900"
                      >
                        <UsersIcon size={16} /> Manage companies
                      </Link>
                    ) : null}

                    <button
                      type="button"
                      onClick={logout}
                      className="flex w-full items-center gap-2.5 border-t border-ink-100 px-4 py-2.5 text-sm font-semibold text-danger-600 transition hover:bg-danger-50"
                    >
                      <LogoutIcon size={16} /> Sign out
                    </button>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1400px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>

        <footer className="mx-auto w-full max-w-[1400px] px-4 pb-8 sm:px-6 lg:px-8">
          <p className="border-t border-ink-200 pt-5 text-xs text-ink-400">
            CampusHire · College placement management system
          </p>
        </footer>
      </div>
    </div>
  );
}