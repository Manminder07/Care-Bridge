import { useState } from 'react';
import { AuthProvider } from './context/AuthContext.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';
import EducationalBanner from './components/common/EducationalBanner.jsx';
import Sidebar from './components/common/Sidebar.jsx';
import Navbar from './components/common/Navbar.jsx';
import AppRoutes from './routes/AppRoutes.jsx';

export default function App() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <ThemeProvider>
      <AuthProvider>
        <ToastProvider>
          <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#090d16] text-slate-900 dark:text-[#dfe2ef]">
            <EducationalBanner />
            <div className="flex flex-1 min-h-0">
              <Sidebar mobileOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />
              <div className="flex-1 flex flex-col min-w-0">
                <Navbar onOpenMenu={() => setMobileMenuOpen(true)} />
                <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-6">
                  <AppRoutes />
                </main>
              </div>
            </div>
          </div>
        </ToastProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
