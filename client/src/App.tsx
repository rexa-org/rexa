import { useEffect } from 'react';
import { BrowserRouter as Router, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AppRoutes } from './routes';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { DemoBanner } from './components/DemoBanner';
import { CONFIG } from './config/config';

function AppContent() {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();
  const isLanding = location.pathname === '/';

  useEffect(() => {
    document.documentElement.style.setProperty('--demo-offset', CONFIG.DEMO_MODE ? '40px' : '0px');
  }, []);

  if (isLoading && !isLanding) {
    return (
      <div className="min-h-screen bg-[#f5f8fc] flex items-center justify-center">
        <div className="h-10 w-10 rounded-full border-2 border-[#00274d]/20 border-t-[#00274d] animate-spin" />
      </div>
    );
  }

  if (isLanding) {
    return (
      <>
        <Toaster position="top-center" containerStyle={{ top: CONFIG.DEMO_MODE ? 56 : 16 }} />
        {CONFIG.DEMO_MODE && <DemoBanner />}
        <AppRoutes />
      </>
    );
  }

  return (
    <>
      <Toaster position="top-center" containerStyle={{ top: CONFIG.DEMO_MODE ? 56 : 16 }} />
      <div className="min-h-screen overflow-x-hidden bg-[#f5f8fc] dark:bg-gray-900 flex flex-col">
        {CONFIG.DEMO_MODE && <DemoBanner />}
        <Navbar />
        <div className="flex-1 flex">
          {isAuthenticated && <Sidebar />}
          <div className={`flex-1 min-w-0 ${isAuthenticated ? 'sm:pl-16 lg:pl-20 pb-20 sm:pb-0' : ''}`}>
            <AppRoutes />
          </div>
        </div>
        <Footer />
      </div>
    </>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
}

export default App;

const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-white dark:bg-gray-900 border-t border-[#d6e8f5] dark:border-gray-700 py-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-sm text-[#7aa3be]">
        <span className="font-semibold text-[#00274d] dark:text-white">reXa</span>
        <span>© {year} reXa. All rights reserved.</span>
      </div>
    </footer>
  );
};
