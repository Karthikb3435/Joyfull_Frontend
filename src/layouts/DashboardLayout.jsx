import { NavLink, Outlet } from 'react-router-dom';
import { Briefcase, CreditCard, LayoutDashboard, User } from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import { useAuth } from '../context/AuthContext';

const MENU = [
  { label: 'Overview', to: '/dashboard', icon: LayoutDashboard, end: true },
  { label: 'My Bookings', to: '/dashboard/bookings', icon: Briefcase },
  { label: 'Payment History', to: '/dashboard/payments', icon: CreditCard },
  { label: 'My Profile & Password', to: '/dashboard/profile', icon: User },
];

export default function DashboardLayout() {
  const { user } = useAuth();

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar />
      <div className="mx-auto grid w-full max-w-7xl flex-1 gap-6 px-4 py-10 sm:px-6 lg:grid-cols-[260px_1fr]">
        <aside className="card-gold h-fit p-5">
          <div className="border-b border-gold-line pb-4">
            <p className="eyebrow">Customer Portal</p>
            <h2 className="mt-1 text-lg font-medium">{user?.fullName}</h2>
            <p className="text-xs text-muted-foreground">{user?.email}</p>
          </div>
          <nav className="mt-4 flex flex-col gap-1.5">
            {MENU.map(({ label, to, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm transition-colors ${
                    isActive
                      ? 'bg-primary text-primary-foreground font-semibold'
                      : 'text-foreground/85 hover:bg-surface hover:text-primary'
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                {label}
              </NavLink>
            ))}
          </nav>
        </aside>
        <main className="min-w-0">
          <Outlet />
        </main>
      </div>
      <Footer />
    </div>
  );
}
