import { Suspense, useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate, Link } from 'react-router-dom';
import { LayoutDashboard, Inbox, UserCheck, HandCoins, HeartHandshake, CircleHelp, Settings, UserCog, Users, LogOut, Menu, X, ExternalLink, IndianRupee, Landmark, Image, Home, Info, HandHeart, Mail, Images, Eye } from 'lucide-react';
import Brand from '../components/ui/Logo.jsx';
import Seo from '../components/Seo.jsx';
import { Loading } from '../components/ui/States.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { AdminMetaProvider } from './components/AdminMeta.jsx';

const STAFF = ['superadmin', 'admin'];
const NAV = [
  { group: 'Overview', items: [{ to: '/admin', end: true, label: 'Dashboard', icon: LayoutDashboard, roles: STAFF }] },
  {
    group: 'Website',
    items: [
      { to: '/admin/pages/home', label: 'Home Page', icon: Home },
      { to: '/admin/pages/about', label: 'About Page', icon: Info },
      { to: '/admin/pages/get-involved', label: 'Get Involved', icon: HandHeart },
      { to: '/admin/pages/contact', label: 'Contact Page', icon: Mail },
      { to: '/admin/services', label: 'Services Management', icon: HeartHandshake },
      { to: '/admin/faqs', label: 'FAQs', icon: CircleHelp },
      { to: '/admin/media', label: 'Media Library', icon: Images },
      { to: '/admin/images', label: 'Page Photos', icon: Image },
      { to: '/admin/content', label: 'General Website Settings', icon: Settings },
      { href: '/?preview=draft', label: 'Preview Website', icon: Eye },
    ],
  },
  {
    group: 'Submissions',
    items: [
      { to: '/admin/enquiries', label: 'Enquiries', icon: Inbox, roles: STAFF },
      { to: '/admin/volunteers', label: 'Volunteers', icon: UserCheck, roles: STAFF },
      { to: '/admin/donations', label: 'Donation Enquiries', icon: HandCoins, roles: STAFF },
    ],
  },
  {
    group: 'Donations',
    items: [
      { to: '/admin/donation-payments', label: 'Donations', icon: IndianRupee, roles: STAFF },
      { to: '/admin/donation-settings', label: 'Donation Settings', icon: Landmark, roles: ['superadmin'] },
    ],
  },
  {
    group: 'Account',
    items: [
      { to: '/admin/users', label: 'Administrators', icon: Users, roles: ['superadmin'] },
      { to: '/admin/profile', label: 'My Profile', icon: UserCog },
    ],
  },
];

export default function AdminLayout() {
  const { admin, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();

  useEffect(() => setOpen(false), [pathname]);

  const doLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  const initials = admin.name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();

  return (
    <AdminMetaProvider>
      <Seo title="Admin" noindex />
      <div className="admin">
        <a href="#admin-main" className="skip-link">Skip to content</a>
        <aside className={`admin-sidebar ${open ? 'is-open' : ''}`} aria-label="Admin navigation">
          <Link to="/admin" className="brand" aria-label="Shuleen Welfare Foundation – Admin dashboard"><Brand /></Link>
          <nav>
            {NAV.map((g) => {
              const items = g.items.filter((i) => !i.roles || i.roles.includes(admin.role));
              if (!items.length) return null;
              return (
                <div key={g.group}>
                  <p className="admin-nav-label">{g.group}</p>
                  <ul>
                    {items.map(({ to, href, end, label, icon: I }) => (
                      <li key={to || href}>
                        {href
                          ? <a href={href} target="_blank" rel="noopener noreferrer"><I aria-hidden="true" /> {label}<span className="sr-only"> (opens in a new tab)</span></a>
                          : <NavLink to={to} end={end}><I aria-hidden="true" /> {label}</NavLink>}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </nav>
          <div className="admin-sidebar__foot">
            <a href="/" target="_blank" rel="noopener noreferrer"><ExternalLink aria-hidden="true" /> View website</a>
          </div>
        </aside>
        {open && <button type="button" className="admin-backdrop" aria-label="Close menu" onClick={() => setOpen(false)} />}

        <div className="admin-main">
          <header className="admin-topbar">
            <button type="button" className="menu-toggle" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
              {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
            </button>
            <div className="admin-user">
              <span className="avatar" aria-hidden="true">{initials}</span>
              <div>
                <strong>{admin.name}</strong>
                <small>{admin.role}</small>
              </div>
              <button type="button" className="btn btn--outline btn--sm" onClick={doLogout}><LogOut aria-hidden="true" /> Sign out</button>
            </div>
          </header>
          <main id="admin-main" className="admin-content" tabIndex={-1}>
            <Suspense fallback={<Loading />}>
              <Outlet />
            </Suspense>
          </main>
        </div>
      </div>
    </AdminMetaProvider>
  );
}
