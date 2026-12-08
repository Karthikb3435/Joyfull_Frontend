import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Briefcase, CheckCircle2, Clock, Plane } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import SeoHead from '../../components/common/SeoHead';
import { formatCurrency, formatDate, getStatusBadgeClass } from '../../utils/formatters';

export default function DashboardOverviewPage() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/bookings/my-bookings?limit=5')
      .then((res) => setBookings(res.data?.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const confirmedCount = bookings.filter((b) => ['Confirmed', 'Completed', 'In Progress'].includes(b.bookingStatus)).length;
  const pendingCount = bookings.filter((b) => ['Pending', 'Enquiry Received', 'Awaiting Payment'].includes(b.bookingStatus)).length;

  return (
    <div className="space-y-6">
      <SeoHead title="My Dashboard" canonicalPath="/dashboard" />

      <div className="card-gold flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
        <div>
          <p className="eyebrow">Welcome Back</p>
          <h1 className="mt-1 text-2xl font-semibold sm:text-3xl">{user?.fullName}</h1>
          <p className="mt-1 text-xs text-muted-foreground">Manage your holiday bookings, payments, and profile settings.</p>
        </div>
        <Link to="/packages" className="btn-gold shrink-0">
          <Plane className="h-4 w-4" /> Book New Holiday
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="card-gold p-5">
          <Briefcase className="h-5 w-5 text-primary" />
          <p className="mt-3 text-2xl font-semibold">{bookings.length}</p>
          <p className="text-xs text-muted-foreground">Recent Reservations</p>
        </div>
        <div className="card-gold p-5">
          <CheckCircle2 className="h-5 w-5 text-emerald-400" />
          <p className="mt-3 text-2xl font-semibold">{confirmedCount}</p>
          <p className="text-xs text-muted-foreground">Confirmed Trips</p>
        </div>
        <div className="card-gold p-5">
          <Clock className="h-5 w-5 text-amber-400" />
          <p className="mt-3 text-2xl font-semibold">{pendingCount}</p>
          <p className="text-xs text-muted-foreground">Pending / Awaiting Payment</p>
        </div>
      </div>

      <div className="card-gold p-6">
        <div className="flex items-center justify-between border-b border-gold-line/40 pb-4">
          <h2 className="text-lg font-medium">Recent Bookings</h2>
          <Link to="/dashboard/bookings" className="flex items-center gap-1 text-xs text-primary hover:underline">
            View All <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="mt-4 h-32 animate-pulse rounded bg-surface/60" />
        ) : bookings.length === 0 ? (
          <p className="mt-6 text-sm text-muted-foreground">You have not made any bookings yet.</p>
        ) : (
          <div className="mt-4 space-y-3">
            {bookings.map((b) => (
              <Link
                key={b._id}
                to={`/dashboard/bookings/${b._id}`}
                className="flex flex-col justify-between gap-3 rounded-lg border border-gold-line/30 bg-surface/60 p-4 transition hover:border-primary sm:flex-row sm:items-center"
              >
                <div>
                  <p className="text-xs font-semibold text-primary">{b.bookingReference}</p>
                  <p className="mt-0.5 text-sm font-medium">{b.priceSnapshot?.packageTitle}</p>
                  <p className="text-xs text-muted-foreground">Travel Date: {formatDate(b.travelDate)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`rounded-full border px-3 py-0.5 text-xs ${getStatusBadgeClass(b.bookingStatus)}`}>
                    {b.bookingStatus}
                  </span>
                  <span className="font-semibold text-primary">{formatCurrency(b.totalAmount)}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
