import { AuthProvider } from './context/AuthContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';
import EducationalBanner from './components/common/EducationalBanner.jsx';
import Navbar from './components/common/Navbar.jsx';
import AppRoutes from './routes/AppRoutes.jsx';

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <div className="min-h-screen bg-slate-50">
          <EducationalBanner />
          <Navbar />
          <main className="mx-auto max-w-7xl px-4 py-6">
            <AppRoutes />
          </main>
        </div>
      </ToastProvider>
    </AuthProvider>
  );
}