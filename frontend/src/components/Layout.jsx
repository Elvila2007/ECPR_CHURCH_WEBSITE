import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import FloatingActions from './FloatingActions';
import AssistantChat from './AssistantChat';

const Layout = () => {
  return (
    <div className="flex min-h-screen flex-col bg-transparent text-darktext">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <FloatingActions />
      <AssistantChat />
    </div>
  );
};

export default Layout;
