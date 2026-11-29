import { Outlet } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { DashboardLayout } from './DashboardLayout';
import { PublicNavbar } from './PublicNavbar';

export function ConditionalLayout() {
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) {
    return <DashboardLayout />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <PublicNavbar />
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>
    </div>
  );
}
