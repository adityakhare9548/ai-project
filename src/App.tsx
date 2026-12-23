import React, { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { StoreProvider } from './context/StoreContext';
import { Navbar } from './components/ui/Navbar';
import { Footer } from './components/ui/Footer';
import { CartDrawer } from './components/ui/CartDrawer';
import { ToastContainer } from './components/ui/ToastContainer';
import { CustomCursor } from './components/ui/CustomCursor';
import { LandingPage } from './pages/LandingPage';
import { MenuPage } from './pages/MenuPage';
import { FoodDetailsPage } from './pages/FoodDetailsPage';
import { CartCheckoutPage } from './pages/CartCheckoutPage';
import { QueueTrackingPage } from './pages/QueueTrackingPage';
import { StudentDashboardPage } from './pages/StudentDashboardPage';
import { StaffDashboardPage } from './pages/StaffDashboardPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AuthPage } from './pages/AuthPage';
import { ProfilePage } from './pages/ProfilePage';
import LineSpiral from './components/three/LineSpiral';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

function GlobalBackground() {
  return (
    <div className="fixed inset-0 z-0 pointer-events-none" aria-hidden="true">
      <LineSpiral
        colors={['#FF7138', '#9166FF', '#2B1F3A']}
        lines={5}
        layers={3}
        twist={1}
        speed={0.75}
        spin={0.18}
        streaks={0.45}
        glow={0.35}
        brightness={0.68}
        opacity={0.38}
        mouseInteraction
        clickBurst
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
            <Navbar />
            <main className="flex-1">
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
                <Route path="*" element={<LandingPage />} />
              </Routes>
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
