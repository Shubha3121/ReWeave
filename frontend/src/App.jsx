import React, { useState } from 'react';
import { useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Footer from './components/Footer';
import Toast from './components/Toast';

// Public Pages
import LandingPage from './pages/public/LandingPage';
import AboutPage from './pages/public/AboutPage';
import HowItWorksPage from './pages/public/HowItWorksPage';
import LoginPage from './pages/public/LoginPage';
import RegisterPage from './pages/public/RegisterPage';

// Donor Pages
import DonorDashboard from './pages/donor/DonorDashboard';
import RegisterBatchPage from './pages/donor/RegisterBatchPage';
import MyDonationsPage from './pages/donor/MyDonationsPage';
import TrackDonationPage from './pages/donor/TrackDonationPage';
import DonorImpactPage from './pages/donor/DonorImpactPage';
import ProfilePage from './pages/donor/ProfilePage';

// Collector Pages (Unified Operations)
import CollectorDashboard from './pages/collector/CollectorDashboard';
import CollectorPickupsPage from './pages/collector/CollectorPickupsPage';

// Shared Inventory & Reports
import InventoryPage from './pages/admin/InventoryPage';
import ReportsPage from './pages/admin/ReportsPage';

export default function App() {
  const { user, isAuthenticated, isDonor, isCollector, loading } = useAuth();
  const [activePage, setActivePage] = useState('landing');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedBatchId, setSelectedBatchId] = useState(null);
  const [selectedRecoveryRequest, setSelectedRecoveryRequest] = useState(null);

  // If user signs in and is on a public page, auto-route to dashboard
  React.useEffect(() => {
    if (isAuthenticated && ['landing', 'login', 'register'].includes(activePage)) {
      setActivePage('dashboard');
    }
  }, [isAuthenticated]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-warmbg text-forest-900 font-bold text-sm">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-forest-800 border-t-transparent rounded-full animate-spin" />
          <span>Loading ReWeave System...</span>
        </div>
      </div>
    );
  }

  const renderContent = () => {
    // Public routes (accessible without login)
    if (!isAuthenticated) {
      switch (activePage) {
        case 'about':
          return <AboutPage />;
        case 'how-it-works':
          return <HowItWorksPage setActivePage={setActivePage} />;
        case 'login':
          return <LoginPage setActivePage={setActivePage} />;
        case 'register':
          return <RegisterPage setActivePage={setActivePage} />;
        case 'landing':
        default:
          return <LandingPage setActivePage={setActivePage} />;
      }
    }

    // Authenticated role-specific routing
    if (isDonor) {
      switch (activePage) {
        case 'register-batch':
          return <RegisterBatchPage setActivePage={setActivePage} onBatchRegistered={(id) => setSelectedBatchId(id)} />;
        case 'my-donations':
          return <MyDonationsPage setActivePage={setActivePage} onSelectBatch={(id) => setSelectedBatchId(id)} />;
        case 'track-donation':
          return <TrackDonationPage batchId={selectedBatchId} setActivePage={setActivePage} />;
        case 'donor-impact':
          return <DonorImpactPage />;
        case 'profile':
          return <ProfilePage />;
        case 'dashboard':
        default:
          return <DonorDashboard setActivePage={setActivePage} onSelectBatch={(id) => setSelectedBatchId(id)} />;
      }
    }

    if (isCollector) {
      switch (activePage) {
        case 'collector-pickups':
        case 'pending-collections':
          return <CollectorPickupsPage setActivePage={setActivePage} onSelectBatch={(id) => setSelectedBatchId(id)} />;
        case 'inventory':
        case 'inventory-management':
        case 'browse-materials':
          return <InventoryPage setActivePage={setActivePage} onSelectBatch={(id) => setSelectedBatchId(id)} />;
        case 'reports':
          return <ReportsPage />;
        case 'track-donation':
          return <TrackDonationPage batchId={selectedBatchId} setActivePage={setActivePage} />;
        case 'profile':
          return <ProfilePage />;
        case 'dashboard':
        default:
          return <CollectorDashboard setActivePage={setActivePage} onSelectBatch={(id) => setSelectedBatchId(id)} />;
      }
    }

    return <LandingPage setActivePage={setActivePage} />;
  };

  return (
    <div className="min-h-screen flex flex-col bg-warmbg text-charcoal selection:bg-forest-100">
      <Navbar
        onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        activePage={activePage}
        setActivePage={setActivePage}
      />

      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        {isAuthenticated && (
          <Sidebar
            isOpen={sidebarOpen}
            onClose={() => setSidebarOpen(false)}
            activePage={activePage}
            setActivePage={setActivePage}
          />
        )}

        <main className={`flex-1 p-4 md:p-8 min-w-0 ${!isAuthenticated ? 'w-full' : ''}`}>
          {renderContent()}
        </main>
      </div>

      <Footer setActivePage={setActivePage} />
      <Toast />
    </div>
  );
}
