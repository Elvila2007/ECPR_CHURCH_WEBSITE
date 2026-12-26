import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from '../components/Layout';
import AdminLayout from '../components/AdminLayout';
import ProtectedRoute from '../components/ProtectedRoute';

import Home from '../pages/public/Home';
import About from '../pages/public/About';
import Doctrine from '../pages/public/Doctrine';
import Leadership from '../pages/public/Leadership';
import Ministries from '../pages/public/Ministries';
import Projects from '../pages/public/Projects';
import Events from '../pages/public/Events';
import EventDetails from '../pages/public/EventDetails';
import News from '../pages/public/News';
import NewsDetails from '../pages/public/NewsDetails';
import Gallery from '../pages/public/Gallery';
import Partners from '../pages/public/Partners';
import Contact from '../pages/public/Contact';
import PrayerRequest from '../pages/public/PrayerRequest';
import Donate from '../pages/public/Donate';
import Sermons from '../pages/public/Sermons';
import Impact from '../pages/public/Impact';
import Portal from '../pages/public/Portal';
import PageNotFound from '../components/PageNotFound';


import AdminLogin from '../pages/admin/AdminLogin';
import ResetPassword from '../pages/admin/ResetPassword';
import Dashboard from '../pages/admin/Dashboard';
import ManageProfile from '../pages/admin/ManageProfile';
import ManageDoctrine from '../pages/admin/ManageDoctrine';
import ManageLeaders from '../pages/admin/ManageLeaders';
import ManageMinistries from '../pages/admin/ManageMinistries';
import ManageProjects from '../pages/admin/ManageProjects';
import ManageEvents from '../pages/admin/ManageEvents';
import ManageNews from '../pages/admin/ManageNews';
import ManageGallery from '../pages/admin/ManageGallery';
import ManagePartners from '../pages/admin/ManagePartners';
import ManageMessages from '../pages/admin/ManageMessages';
import ManagePrayerRequests from '../pages/admin/ManagePrayerRequests';
import ManageDonations from '../pages/admin/ManageDonations';
import ManageUsers from '../pages/admin/ManageUsers';
import ManageSettings from '../pages/admin/ManageSettings';
import Reports from '../pages/admin/Reports';
import ManageSermons from '../pages/admin/ManageSermons';
import ManageSlides from '../pages/admin/ManageSlides';
import ManageCampaigns from '../pages/admin/ManageCampaigns';
import ManageRsvps from '../pages/admin/ManageRsvps';
import ManageAudit from '../pages/admin/ManageAudit';
import ManageScheduler from '../pages/admin/ManageScheduler';
import AdminAnalytics from '../pages/admin/AdminAnalytics';


const AppRoutes = () => (
  <Routes>
    <Route element={<Layout />}>
      <Route path="/" element={<Home />} />
      <Route path="/about" element={<About />} />
      <Route path="/doctrine" element={<Doctrine />} />
      <Route path="/leadership" element={<Leadership />} />
      <Route path="/ministries" element={<Ministries />} />
      <Route path="/projects" element={<Projects />} />
      <Route path="/events" element={<Events />} />
      <Route path="/events/:id" element={<EventDetails />} />
      <Route path="/news" element={<News />} />
      <Route path="/news/:id" element={<NewsDetails />} />
      <Route path="/gallery" element={<Gallery />} />
      <Route path="/partners" element={<Partners />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/prayer-request" element={<PrayerRequest />} />
      <Route path="/donate" element={<Donate />} />
      <Route path="/sermons" element={<Sermons />} />
      <Route path="/impact" element={<Impact />} />
      <Route path="/portal" element={<Portal />} />
    </Route>


    <Route path="/admin/login" element={<AdminLogin />} />
    <Route path="/admin/reset-password/:token" element={<ResetPassword />} />

    <Route element={<ProtectedRoute />}>
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="profile" element={<ManageProfile />} />
        <Route path="doctrine" element={<ManageDoctrine />} />
        <Route path="leaders" element={<ManageLeaders />} />
        <Route path="ministries" element={<ManageMinistries />} />
        <Route path="projects" element={<ManageProjects />} />
        <Route path="events" element={<ManageEvents />} />
        <Route path="news" element={<ManageNews />} />
        <Route path="gallery" element={<ManageGallery />} />
        <Route path="partners" element={<ManagePartners />} />
        <Route path="messages" element={<ManageMessages />} />
        <Route path="prayer-requests" element={<ManagePrayerRequests />} />
        <Route path="donations" element={<ManageDonations />} />
        <Route path="users" element={<ManageUsers />} />
        <Route path="settings" element={<ManageSettings />} />
        <Route path="reports" element={<Reports />} />
        <Route path="sermons" element={<ManageSermons />} />
        <Route path="slides" element={<ManageSlides />} />
        <Route path="campaigns" element={<ManageCampaigns />} />
        <Route path="rsvps" element={<ManageRsvps />} />
        <Route path="audit" element={<ManageAudit />} />
        <Route path="scheduler" element={<ManageScheduler />} />
        <Route path="analytics" element={<AdminAnalytics />} />
      </Route>
    </Route>

    <Route path="*" element={<PageNotFound />} />

  </Routes>
);

export default AppRoutes;
