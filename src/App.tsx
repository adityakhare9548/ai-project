import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { StoreProvider } from './context/StoreContext';
import { Navbar } from './components/ui/Navbar';
import { Footer } from './components/ui/Footer';
import { CartDrawer } from './components/ui/CartDrawer';
import { ToastContainer } from './components/ui/ToastContainer';
import { CustomCursor } from './components/ui/CustomCursor';
import { DealsAnnouncement } from './components/ui/DealsAnnouncement';
import { LandingPage } from './pages/LandingPage';
import LineSpiral from './components/three/LineSpiral';
import { useViewportQuality } from './hooks/useViewportQuality';

const MenuPage = lazy(() => import('./pages/MenuPage').then((m) => ({ default: m.MenuPage })));
const FoodDetailsPage = lazy(() =>
  import('./pages/FoodDetailsPage').then((m) => ({ default: m.FoodDetailsPage }))
);
const CartCheckoutPage = lazy(() =>
  import('./pages/CartCheckoutPage').then((m) => ({ default: m.CartCheckoutPage }))
);
const QueueTrackingPage = lazy(() =>
  import('./pages/QueueTrackingPage').then((m) => ({ default: m.QueueTrackingPage }))
);
const StudentDashboardPage = lazy(() =>
  import('./pages/StudentDashboardPage').then((m) => ({ default: m.StudentDashboardPage }))
);
const StaffDashboardPage = lazy(() =>
  import('./pages/StaffDashboardPage').then((m) => ({ default: m.StaffDashboardPage }))
);
const AdminDashboardPage = lazy(() =>
  import('./pages/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);
const AuthPage = lazy(() => import('./pages/AuthPage').then((m) => ({ default: m.AuthPage })));
const ProfilePage = lazy(() =>
  import('./pages/ProfilePage').then((m) => ({ default: m.ProfilePage }))
);
const ReviewsPage = lazy(() =>
  import('./pages/ReviewsPage').then((m) => ({ default: m.ReviewsPage }))
);
const RewardsPage = lazy(() =>
  import('./pages/RewardsPage').then((m) => ({ default: m.RewardsPage }))
);
const FestsPage = lazy(() =>
  import('./pages/FestsPage').then((m) => ({ default: m.FestsPage }))
);

function RouteFallback() {
  return (
    <div className="min-h-[55vh] flex items-center justify-center">
      <div className="w-8 h-8 rounded-full border-2 border-[#FF7138]/30 border-t-[#FF7138] animate-spin" />
    </div>
  );
}

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const targetId = hash.slice(1);
      const timer = window.setTimeout(() => {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 60);
      return () => window.clearTimeout(timer);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash]);
  return null;
}

function GlobalBackground() {
  const { isMobile, reducedMotion } = useViewportQuality();

  return (
    <div className="fixed inset-0 z-0 pointer-events-none" aria-hidden="true">
      <LineSpiral
        colors={['#FF7138', '#9166FF', '#2B1F3A']}
        lines={isMobile ? 4 : 5}
        layers={isMobile ? 2 : 3}
        twist={1}
        speed={isMobile ? 0.55 : 0.75}
        spin={0.18}
        streaks={isMobile ? 0.3 : 0.45}
        glow={isMobile ? 0.22 : 0.35}
        brightness={0.68}
        opacity={0.38}
        dpr={isMobile ? 1 : 1.5}
        paused={reducedMotion}
        mouseInteraction={!isMobile}
        clickBurst={!isMobile}
      />
      <div className="absolute inset-0 bg-[#08090F]/40" />
    </div>
  );
}

export function App() {
  return (
    <StoreProvider>
      <BrowserRouter>
        <ScrollToTop />
        <div className="relative min-h-screen flex flex-col bg-[#08090F] text-white">
          <GlobalBackground />

          <div className="relative z-10 min-h-screen flex flex-col">
            <CustomCursor />
            <DealsAnnouncement />
            <Navbar />
            <main className="flex-1">
              <Suspense fallback={<RouteFallback />}>
                <Routes>
                  <Route path="/" element={<LandingPage />} />
                  <Route path="/menu" element={<MenuPage />} />
                  <Route path="/menu/:id" element={<FoodDetailsPage />} />
                  <Route path="/cart" element={<CartCheckoutPage />} />
                  <Route path="/queue" element={<QueueTrackingPage />} />
                  <Route path="/dashboard" element={<StudentDashboardPage />} />
                  <Route path="/staff" element={<StaffDashboardPage />} />
                  <Route path="/admin" element={<AdminDashboardPage />} />
                  <Route path="/auth" element={<AuthPage />} />
                  <Route path="/profile" element={<ProfilePage />} />
                  <Route path="/reviews" element={<ReviewsPage />} />
                  <Route path="/rewards" element={<RewardsPage />} />
                  <Route path="/fests" element={<FestsPage />} />
                  <Route path="*" element={<LandingPage />} />
                </Routes>
              </Suspense>
            </main>
            <Footer />
            <CartDrawer />
            <ToastContainer />
          </div>
        </div>
      </BrowserRouter>
    </StoreProvider>
  );
}

export default App;
