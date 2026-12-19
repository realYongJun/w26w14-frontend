import { useEffect } from 'react';
import { Navigate, Route, Routes, useNavigate } from 'react-router';
import Layout from '@/components/Layout';
import ProtectedRoute, { PublicOnlyRoute } from '@/components/ProtectedRoute';
import { Toaster } from '@/components/ui/sonner';
import { clearRegisteredNavigate, registerNavigate } from '@/lib/navigation';
import HobbyCreatePage from '@/pages/HobbyCreatePage';
import HobbyDetailPage from '@/pages/HobbyDetailPage';
import HobbyListPage from '@/pages/HobbyListPage';
import LoginPage from '@/pages/LoginPage';
import SignupPage from '@/pages/SignupPage';

function NavigationBridge() {
  const navigate = useNavigate();

  useEffect(() => {
    registerNavigate(navigate);
    return () => clearRegisteredNavigate(navigate);
  }, [navigate]);

  return null;
}

export default function App() {
  return (
    <>
      <NavigationBridge />
      <Routes>
        <Route element={<PublicOnlyRoute />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route element={<Layout />}>
            <Route path="/" element={<HobbyListPage />} />
            <Route path="/hobbies/new" element={<HobbyCreatePage />} />
            <Route path="/hobbies/:id" element={<HobbyDetailPage />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Toaster position="top-center" richColors closeButton />
    </>
  );
}
