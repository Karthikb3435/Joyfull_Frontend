import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import SeoHead from '../../components/common/SeoHead';
import { EmptyState, LoadingGrid } from '../../components/common/States';
import { formatCurrency, formatDate, getStatusBadgeClass } from '../../utils/formatters';

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({ limit: '50' });
    if (statusFilter) params.set('status', statusFilter);
    api
      .get(`/bookings/my-bookings?${params.toString()}`)
      .then((res) => setBookings(res.data?.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [statusFilter]);

  return (
    <div className="space-y-6">
      <SeoHead title="My Bookings" canonicalPath="/dashboard/bookings" />
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <p className="eyebrow">Reservations</p>
          <h1 className="text-2xl font-semibold">My Bookings</h1>
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-gold !w-auto min-w-[190px]"
        >
          <option value="">All Statuses</option>
          <option value="Confirmed">Confirmed</option>
          <option value="Awaiting Payment">Awaiting Payment</option>
          <option value="Pending">Pending</option>
          <option value="Enquiry Received">Enquiry Received</option>
          <option value="Completed">Completed</option>
          <option value="Cancellation Requested">Cancellation Requested</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      {loading ? (
        <LoadingGrid count={2} />
      ) : bookings.length === 0 ? (
        <EmptyState
          title="No bookings found"
          description="Explore our domestic and international holiday packages to book your next trip."
          action={<Link to="/packages" className="btn-gold">Explore Packages</Link>}
        />
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <div key={b._id} className="card-gold flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-primary">{b.bookingReference}</span>
                  <span className={`rounded-full border px-2.5 py-0.5 text-[0.7rem] ${getStatusBadgeClass(b.bookingStatus)}`}>
                    {b.bookingStatus}
                  </span>
                  <span className={`rounded-full border px-2.5 py-0.5 text-[0.7rem] ${getStatusBadgeClass(b.paymentStatus)}`}>
                    Payment: {b.paymentStatus}
                  </span>
                </div>
                <h2 className="text-lg font-medium">{b.priceSnapshot?.packageTitle}</h2>
                <p className="text-xs text-muted-foreground">
                  Travel Date: {formatDate(b.travelDate)} • {b.travellers?.adults} Adults, {b.travellers?.children} Children
                </p>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-xs text-muted-foreground">Total</p>
                  <p className="font-display text-xl font-semibold text-primary">{formatCurrency(b.totalAmount)}</p>
                </div>
                <Link to={`/dashboard/bookings/${b._id}`} className="btn-outline-gold !py-2">
                  Manage
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
