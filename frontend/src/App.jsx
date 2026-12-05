import { lazy, Suspense } from 'react';
import { Navigate, Outlet, Route, Routes } from 'react-router-dom';
import PublicLayout from './layouts/PublicLayout.jsx';
import Home from './pages/Home.jsx';
import ProtectedRoute from './routes/ProtectedRoute.jsx';
import { Loading } from './components/ui/States.jsx';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';

const About = lazy(() => import('./pages/About.jsx'));
const OurTeam = lazy(() => import('./pages/OurTeam.jsx'));
const Services = lazy(() => import('./pages/Services.jsx'));
const ServiceDetail = lazy(() => import('./pages/ServiceDetail.jsx'));
const Healthcare = lazy(() => import('./pages/Healthcare.jsx'));
const Agecare = lazy(() => import('./pages/Agecare.jsx'));
const Awareness = lazy(() => import('./pages/Awareness.jsx'));
const GetInvolved = lazy(() => import('./pages/GetInvolved.jsx'));
const Contact = lazy(() => import('./pages/Contact.jsx'));
const PrivacyPolicy = lazy(() => import('./pages/Legal.jsx').then((m) => ({ default: m.PrivacyPolicy })));
const Terms = lazy(() => import('./pages/Legal.jsx').then((m) => ({ default: m.Terms })));
const Disclaimer = lazy(() => import('./pages/Legal.jsx').then((m) => ({ default: m.Disclaimer })));
const NotFound = lazy(() => import('./pages/NotFound.jsx'));

// Admin bundle is code-split so public visitors never download it.
const AdminLayout = lazy(() => import('./admin/AdminLayout.jsx'));
const Login = lazy(() => import('./admin/pages/Login.jsx'));
const Dashboard = lazy(() => import('./admin/pages/Dashboard.jsx'));
const SubmissionList = lazy(() => import('./admin/pages/SubmissionList.jsx'));
const SubmissionDetail = lazy(() => import('./admin/pages/SubmissionDetail.jsx'));
const ServicesAdmin = lazy(() => import('./admin/pages/ServicesAdmin.jsx'));
const ImagesAdmin = lazy(() => import('./admin/pages/ImagesAdmin.jsx'));
const MediaLibrary = lazy(() => import('./admin/pages/MediaLibrary.jsx'));
const FaqsAdmin = lazy(() => import('./admin/pages/FaqsAdmin.jsx'));
const TeamAdmin = lazy(() => import('./admin/pages/TeamAdmin.jsx'));
const ActivitiesAdmin = lazy(() => import('./admin/pages/ActivitiesAdmin.jsx'));
const ContentAdmin = lazy(() => import('./admin/pages/ContentAdmin.jsx'));
const Profile = lazy(() => import('./admin/pages/Profile.jsx'));
const Users = lazy(() => import('./admin/pages/Users.jsx'));
const DonationSettingsAdmin = lazy(() => import('./admin/pages/DonationSettingsAdmin.jsx'));

const STAFF = ['superadmin', 'admin'];

function AdminHome() {
  const { admin } = useAuth();
  return admin.role === 'editor' ? <Navigate to="/admin/services" replace /> : <Dashboard />;
}

// The session check only runs on admin routes, so public visitors never hit the auth API.
const AdminShell = () => (
  <AuthProvider>
    <Outlet />
  </AuthProvider>
);

const guard = (el, roles) => <ProtectedRoute roles={roles}>{el}</ProtectedRoute>;

export default function App() {
  return (
    <Suspense fallback={<div className="login-page"><Loading /></div>}>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<Home />} />
          <Route path="about-us" element={<About />} />
          <Route path="our-team" element={<OurTeam />} />
          <Route path="our-services" element={<Services />} />
          <Route path="our-services/:slug" element={<ServiceDetail />} />
          <Route path="healthcare" element={<Healthcare />} />
          <Route path="agecare" element={<Agecare />} />
          <Route path="awareness-advocacy" element={<Awareness />} />
          <Route path="get-involved" element={<GetInvolved />} />
          <Route path="contact-us" element={<Contact />} />
          <Route path="privacy-policy" element={<PrivacyPolicy />} />
          <Route path="terms-and-conditions" element={<Terms />} />
          <Route path="disclaimer" element={<Disclaimer />} />
          {/* Friendly aliases */}
          <Route path="about" element={<Navigate to="/about-us" replace />} />
          <Route path="services" element={<Navigate to="/our-services" replace />} />
          <Route path="contact" element={<Navigate to="/contact-us" replace />} />
          <Route path="donate" element={<Navigate to="/get-involved#donate" replace />} />
          <Route path="*" element={<NotFound />} />
        </Route>

        <Route element={<AdminShell />}>
        <Route path="admin/login" element={<Login />} />
        <Route path="admin" element={guard(<AdminLayout />)}>
          <Route index element={<AdminHome />} />
          <Route path="enquiries" element={guard(<SubmissionList type="enquiries" />, STAFF)} />
          <Route path="enquiries/:id" element={guard(<SubmissionDetail type="enquiries" />, STAFF)} />
          <Route path="volunteers" element={guard(<SubmissionList type="volunteers" />, STAFF)} />
          <Route path="volunteers/:id" element={guard(<SubmissionDetail type="volunteers" />, STAFF)} />
          <Route path="donations" element={guard(<SubmissionList type="donations" />, STAFF)} />
          <Route path="donations/:id" element={guard(<SubmissionDetail type="donations" />, STAFF)} />
          <Route path="donation-payments" element={guard(<SubmissionList type="payments" />, STAFF)} />
          <Route path="donation-payments/:id" element={guard(<SubmissionDetail type="payments" />, STAFF)} />
          <Route path="donation-settings" element={guard(<DonationSettingsAdmin />, ['superadmin'])} />
          <Route path="services" element={<ServicesAdmin />} />
          <Route path="images" element={<ImagesAdmin />} />
          <Route path="media" element={<MediaLibrary />} />
          <Route path="faqs" element={<FaqsAdmin />} />
          <Route path="team" element={<TeamAdmin />} />
          <Route path="activities" element={<ActivitiesAdmin />} />
          <Route path="content" element={<ContentAdmin />} />
          <Route path="users" element={guard(<Users />, ['superadmin'])} />
          <Route path="profile" element={<Profile />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Route>
        </Route>
      </Routes>
    </Suspense>
  );
}
