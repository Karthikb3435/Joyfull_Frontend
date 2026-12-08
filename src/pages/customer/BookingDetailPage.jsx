import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { ArrowLeft, Download, Star, XCircle } from 'lucide-react';
import api, { API_BASE_URL, getApiErrorMessage } from '../../services/api';
import SeoHead from '../../components/common/SeoHead';
import { ErrorState } from '../../components/common/States';
import { formatCurrency, formatDate, getStatusBadgeClass } from '../../utils/formatters';

export default function BookingDetailPage() {
  const { id } = useParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelling, setCancelling] = useState(false);

  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);

  const fetchDetail = () => {
    setLoading(true);
    api
      .get(`/bookings/${id}`)
      .then((res) => setBooking(res.data?.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchDetail();
  }, [id]);

  const handleRequestCancel = async (e) => {
    e.preventDefault();
    setCancelling(true);
    try {
      await api.post(`/bookings/${id}/cancel`, { reason: cancelReason });
      toast.success('Cancellation request submitted.');
      setCancelReason('');
      fetchDetail();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setCancelling(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setSubmittingReview(true);
    try {
      await api.post('/reviews', {
        bookingId: booking._id,
        rating: Number(reviewForm.rating),
        title: reviewForm.title,
        comment: reviewForm.comment,
      });
      toast.success('Thank you! Your review has been submitted for approval.');
      setReviewForm({ rating: 5, title: '', comment: '' });
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return <div className="card-gold h-72 animate-pulse bg-surface/60" />;
  }

  if (!booking) {
    return <ErrorState message="Booking not found." />;
  }

  const canCancel = !['Cancelled', 'Refunded', 'Completed', 'Cancellation Requested'].includes(booking.bookingStatus);

  return (
    <div className="space-y-6">
      <SeoHead title={`Booking ${booking.bookingReference}`} canonicalPath={`/dashboard/bookings/${id}`} />

      <Link to="/dashboard/bookings" className="inline-flex items-center gap-1.5 text-xs text-primary hover:underline">
        <ArrowLeft className="h-3.5 w-3.5" /> Back to My Bookings
      </Link>

      <div className="card-gold space-y-6 p-6">
        <div className="flex flex-col justify-between gap-4 border-b border-gold-line/40 pb-4 sm:flex-row sm:items-center">
          <div>
            <p className="eyebrow">{booking.bookingReference}</p>
            <h1 className="mt-1 text-2xl font-semibold">{booking.priceSnapshot?.packageTitle}</h1>
            <p className="text-xs text-muted-foreground">
              Booked on {formatDate(booking.createdAt)} • Travel Date: {formatDate(booking.travelDate)}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className={`rounded-full border px-3 py-1 text-xs ${getStatusBadgeClass(booking.bookingStatus)}`}>
              {booking.bookingStatus}
            </span>
            <a
              href={`${API_BASE_URL}/bookings/${booking._id}/voucher-pdf`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline-gold !py-1.5 !text-xs"
            >
              <Download className="h-3.5 w-3.5" /> Download Voucher
            </a>
          </div>
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <div className="space-y-2 text-sm">
            <h2 className="text-base font-medium text-primary">Traveller Summary</h2>
            <p>Lead: {booking.customerDetails?.fullName}</p>
            <p className="text-muted-foreground">{booking.customerDetails?.email} • {booking.customerDetails?.phone}</p>
            <p className="text-muted-foreground">
              {booking.travellers?.adults} Adult(s), {booking.travellers?.children} Child(ren), {booking.travellers?.infants} Infant(s)
            </p>
            {booking.specialRequirements && (
              <p className="text-xs text-muted-foreground">Notes: {booking.specialRequirements}</p>
            )}
          </div>

          <div className="space-y-2 rounded-lg border border-gold-line/30 bg-surface/60 p-4 text-sm">
            <h2 className="text-base font-medium text-primary">Payment Breakdown</h2>
            <div className="flex justify-between text-muted-foreground">
              <span>Subtotal</span>
              <span>{formatCurrency(booking.subtotal)}</span>
            </div>
            {booking.discount > 0 && (
              <div className="flex justify-between text-emerald-300">
                <span>Discount</span>
                <span>- {formatCurrency(booking.discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-muted-foreground">
              <span>Taxes</span>
              <span>{formatCurrency(booking.taxes)}</span>
            </div>
            <div className="flex justify-between border-t border-gold-line/30 pt-2 font-semibold text-primary">
              <span>Total ({booking.paymentStatus})</span>
              <span>{formatCurrency(booking.totalAmount)}</span>
            </div>
          </div>
        </div>
      </div>

      {canCancel && (
        <form onSubmit={handleRequestCancel} className="card-gold space-y-3 p-6">
          <h2 className="flex items-center gap-2 text-lg font-medium">
            <XCircle className="h-5 w-5 text-rose-400" /> Request Cancellation
          </h2>
          <textarea
            required
            minLength={5}
            rows={2}
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
            placeholder="Share your reason for requesting cancellation..."
            className="input-gold"
          />
          <button type="submit" disabled={cancelling} className="btn-outline-gold">
            {cancelling ? 'Submitting...' : 'Submit Cancellation Request'}
          </button>
        </form>
      )}

      {booking.bookingStatus === 'Completed' && (
        <form onSubmit={handleReviewSubmit} className="card-gold space-y-4 p-6">
          <h2 className="flex items-center gap-2 text-lg font-medium">
            <Star className="h-5 w-5 text-primary" /> Rate Your Experience
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <select
              value={reviewForm.rating}
              onChange={(e) => setReviewForm((p) => ({ ...p, rating: Number(e.target.value) }))}
              className="input-gold"
            >
              {[5, 4, 3, 2, 1].map((r) => (
                <option key={r} value={r}>{r} Stars</option>
              ))}
            </select>
            <input
              className="input-gold"
              placeholder="Review headline (optional)"
              value={reviewForm.title}
              onChange={(e) => setReviewForm((p) => ({ ...p, title: e.target.value }))}
            />
          </div>
          <textarea
            required
            minLength={10}
            rows={3}
            className="input-gold"
            placeholder="Tell fellow travellers about your trip..."
            value={reviewForm.comment}
            onChange={(e) => setReviewForm((p) => ({ ...p, comment: e.target.value }))}
          />
          <button type="submit" disabled={submittingReview} className="btn-gold">
            {submittingReview ? 'Submitting...' : 'Submit Review'}
          </button>
        </form>
      )}
    </div>
  );
}
