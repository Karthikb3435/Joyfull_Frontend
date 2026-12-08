import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { CheckCircle2, CreditCard, Download, Lock, ShieldCheck, Tag } from 'lucide-react';
import api, { API_BASE_URL, getApiErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useSiteConfig } from '../../context/SiteConfigContext';
import { bookingCustomerSchema } from '../../validations/schemas';
import SeoHead from '../../components/common/SeoHead';
import { ErrorState } from '../../components/common/States';
import { formatCurrency, formatDate } from '../../utils/formatters';

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function BookingPage() {
  const { slug } = useParams();
  const { user } = useAuth();
  const { settings } = useSiteConfig();

  const [pkg, setPkg] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quote, setQuote] = useState(null);
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [processing, setProcessing] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(bookingCustomerSchema),
    defaultValues: {
      travelDate: '',
      adults: 2,
      children: 0,
      infants: 0,
      fullName: user?.fullName || '',
      email: user?.email || '',
      phone: user?.phone || '',
      address: '',
      specialRequirements: '',
      paymentMethod: 'razorpay',
    },
  });

  const adults = watch('adults');
  const children = watch('children');
  const paymentMethod = watch('paymentMethod');

  useEffect(() => {
    if (user) {
      setValue('fullName', user.fullName || '');
      setValue('email', user.email || '');
      setValue('phone', user.phone || '');
    }
  }, [user, setValue]);

  useEffect(() => {
    api
      .get(`/packages/${slug}`)
      .then((res) => {
        const fetchedPkg = res.data?.data?.package;
        setPkg(fetchedPkg);
        if (fetchedPkg?.availableDates?.length > 0) {
          setValue('travelDate', new Date(fetchedPkg.availableDates[0].date).toISOString().slice(0, 10));
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [slug, setValue]);

  const fetchQuote = async (couponCodeToUse = appliedCoupon) => {
    if (!pkg?._id) return;
    try {
      const res = await api.post('/bookings/quote', {
        packageId: pkg._id,
        adults: Number(adults || 1),
        children: Number(children || 0),
        couponCode: couponCodeToUse,
      });
      setQuote(res.data?.data);
    } catch (err) {
      if (couponCodeToUse) {
        toast.error(getApiErrorMessage(err));
        setAppliedCoupon('');
      }
    }
  };

  useEffect(() => {
    if (pkg?._id) {
      fetchQuote(appliedCoupon);
    }
  }, [pkg?._id, adults, children, appliedCoupon]);

  const handleApplyCoupon = () => {
    setAppliedCoupon(couponInput.trim().toUpperCase());
  };

  const onSubmitBooking = async (formValues) => {
    if (!pkg) return;
    setProcessing(true);
    try {
      const bookingRes = await api.post('/bookings', {
        packageId: pkg._id,
        bookingType: formValues.paymentMethod === 'enquiry' ? 'enquiry' : 'online',
        travelDate: formValues.travelDate,
        travellers: {
          adults: Number(formValues.adults),
          children: Number(formValues.children || 0),
          infants: Number(formValues.infants || 0),
        },
        customerDetails: {
          fullName: formValues.fullName,
          email: formValues.email,
          phone: formValues.phone,
          address: formValues.address,
        },
        specialRequirements: formValues.specialRequirements,
        couponCode: appliedCoupon,
        paymentMethod: formValues.paymentMethod,
      });

      const createdBooking = bookingRes.data?.data;

      if (formValues.paymentMethod !== 'razorpay') {
        toast.success('Booking request saved! Confirmation sent to your email.');
        setConfirmedBooking(createdBooking);
        return;
      }

      const sdkLoaded = await loadRazorpayScript();
      if (!sdkLoaded) {
        toast.error('Unable to load Razorpay Checkout. Your booking is saved as Awaiting Payment.');
        setConfirmedBooking(createdBooking);
        return;
      }

      const orderRes = await api.post('/payments/create-order', {
        bookingId: createdBooking._id,
        idempotencyKey: `booking-${createdBooking._id}`,
      });
      const { orderId, amount, currency, keyId } = orderRes.data.data;

      const options = {
        key: keyId || import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount,
        currency,
        name: settings.companyName,
        description: `${pkg.title} (${createdBooking.bookingReference})`,
        order_id: orderId,
        prefill: {
          name: formValues.fullName,
          email: formValues.email,
          contact: formValues.phone,
        },
        theme: { color: '#d4af37' },
        handler: async (response) => {
          try {
            const verifyRes = await api.post('/payments/verify', response);
            toast.success('Payment verified and booking confirmed!');
            setConfirmedBooking(verifyRes.data?.data?.booking || createdBooking);
          } catch (verifyErr) {
            toast.error(getApiErrorMessage(verifyErr, 'Payment verification failed.'));
            setConfirmedBooking(createdBooking);
          }
        },
        modal: {
          ondismiss: () => {
            toast.info('Payment cancelled. You can complete payment anytime from your dashboard.');
            setConfirmedBooking(createdBooking);
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (resp) => {
        toast.error(resp.error?.description || 'Payment failed. Your booking is saved for retry.');
        setConfirmedBooking(createdBooking);
      });
      rzp.open();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16">
        <div className="card-gold h-96 animate-pulse bg-surface/60" />
      </div>
    );
  }

  if (!pkg) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20">
        <ErrorState message="Package not found for booking." />
      </div>
    );
  }

  if (confirmedBooking) {
    return (
      <section className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <SeoHead title="Booking Confirmation" canonicalPath={`/book/${slug}`} />
        <div className="card-gold space-y-6 p-8 text-center">
          <span className="icon-ring mx-auto !h-16 !w-16">
            <CheckCircle2 className="h-8 w-8 text-emerald-400" />
          </span>
          <div>
            <p className="eyebrow">Booking Reference</p>
            <h1 className="mt-1 text-3xl font-semibold text-primary">{confirmedBooking.bookingReference}</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Status: <strong className="text-foreground">{confirmedBooking.bookingStatus}</strong> • Payment:{' '}
              <strong className="text-foreground">{confirmedBooking.paymentStatus}</strong>
            </p>
          </div>

          <div className="rounded-lg border border-gold-line/50 bg-surface p-4 text-left text-sm space-y-2">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Package</span>
              <span className="font-medium">{confirmedBooking.priceSnapshot?.packageTitle}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Travel Date</span>
              <span>{formatDate(confirmedBooking.travelDate)}</span>
            </div>
            <div className="flex justify-between border-t border-gold-line/30 pt-2 font-semibold text-primary">
              <span>Total Amount</span>
              <span>{formatCurrency(confirmedBooking.totalAmount)}</span>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            <a
              href={`${API_BASE_URL}/bookings/${confirmedBooking._id}/voucher-pdf`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline-gold"
            >
              <Download className="h-4 w-4" /> Download Confirmation PDF
            </a>
            <Link to="/dashboard/bookings" className="btn-gold">
              Go to My Bookings
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <SeoHead title={`Book ${pkg.title}`} canonicalPath={`/book/${slug}`} />
      <p className="eyebrow">Secure Reservation</p>
      <h1 className="mt-2 text-3xl font-semibold sm:text-4xl">Complete Your Booking</h1>

      <form onSubmit={handleSubmit(onSubmitBooking)} className="mt-8 grid gap-8 lg:grid-cols-[1.45fr_1fr]">
        <div className="space-y-6">
          {/* Step 1: Travel Date & Travellers */}
          <div className="card-gold space-y-4 p-6">
            <h2 className="text-xl font-medium">1. Travel Date &amp; Travellers</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs text-muted-foreground">Travel Date *</label>
                {pkg.availableDates?.length > 0 && paymentMethod === 'razorpay' ? (
                  <select className="input-gold" {...register('travelDate')}>
                    {pkg.availableDates.map((slot) => {
                      const iso = new Date(slot.date).toISOString().slice(0, 10);
                      const seatsLeft = Math.max(0, slot.totalSlots - slot.bookedSlots);
                      return (
                        <option key={iso} value={iso} disabled={seatsLeft === 0}>
                          {formatDate(slot.date)} ({seatsLeft} seats left)
                        </option>
                      );
                    })}
                  </select>
                ) : (
                  <input type="date" className="input-gold" {...register('travelDate')} />
                )}
                {errors.travelDate && <p className="mt-1 text-xs text-destructive">{errors.travelDate.message}</p>}
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="mb-1 block text-xs text-muted-foreground">Adults *</label>
                  <input type="number" min={1} max={50} className="input-gold" {...register('adults')} />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-muted-foreground">Children</label>
                  <input type="number" min={0} max={50} className="input-gold" {...register('children')} />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-muted-foreground">Infants</label>
                  <input type="number" min={0} max={20} className="input-gold" {...register('infants')} />
                </div>
              </div>
            </div>
          </div>

          {/* Step 2: Lead Traveller Details */}
          <div className="card-gold space-y-4 p-6">
            <h2 className="text-xl font-medium">2. Traveller &amp; Contact Information</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs text-muted-foreground">Full Name *</label>
                <input className="input-gold" {...register('fullName')} />
                {errors.fullName && <p className="mt-1 text-xs text-destructive">{errors.fullName.message}</p>}
              </div>
              <div>
                <label className="mb-1 block text-xs text-muted-foreground">Email Address *</label>
                <input type="email" className="input-gold" {...register('email')} />
                {errors.email && <p className="mt-1 text-xs text-destructive">{errors.email.message}</p>}
              </div>
              <div>
                <label className="mb-1 block text-xs text-muted-foreground">Mobile Number *</label>
                <input className="input-gold" {...register('phone')} />
                {errors.phone && <p className="mt-1 text-xs text-destructive">{errors.phone.message}</p>}
              </div>
              <div>
                <label className="mb-1 block text-xs text-muted-foreground">City / Address</label>
                <input className="input-gold" placeholder="City, State" {...register('address')} />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs text-muted-foreground">Special Requirements (Optional)</label>
              <textarea
                rows={3}
                className="input-gold"
                placeholder="Dietary preferences, room requests, pickup city, wheelchair assistance..."
                {...register('specialRequirements')}
              />
            </div>
          </div>

          {/* Step 3: Payment Method */}
          <div className="card-gold space-y-4 p-6">
            <h2 className="text-xl font-medium">3. Select Payment Method</h2>
            <div className="grid gap-3 sm:grid-cols-3">
              {[
                { id: 'razorpay', title: 'Pay Online', sub: 'UPI, Cards, Netbanking (Razorpay)' },
                { id: 'offline', title: 'Offline Payment', sub: 'Bank transfer / Office payment' },
                { id: 'enquiry', title: 'Enquiry Booking', sub: 'Confirm availability first' },
              ].map((opt) => (
                <label
                  key={opt.id}
                  className={`cursor-pointer rounded-lg border p-4 transition-colors ${
                    paymentMethod === opt.id
                      ? 'border-primary bg-primary/10'
                      : 'border-gold-line/40 bg-surface/60 hover:border-primary/50'
                  }`}
                >
                  <input type="radio" value={opt.id} {...register('paymentMethod')} className="sr-only" />
                  <p className="text-sm font-semibold">{opt.title}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{opt.sub}</p>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Summary Card */}
        <aside>
          <div className="card-gold sticky top-24 space-y-5 p-6">
            <div className="border-b border-gold-line/50 pb-4">
              <p className="eyebrow">{pkg.packageCode}</p>
              <h3 className="mt-1 text-lg font-medium">{pkg.title}</h3>
              <p className="text-xs text-muted-foreground">
                {pkg.durationDays} Days / {pkg.durationNights} Nights
              </p>
            </div>

            <div className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-primary" />
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Coupon code"
                  className="input-gold pl-8 !py-2 text-xs uppercase"
                />
              </div>
              <button type="button" onClick={handleApplyCoupon} className="btn-outline-gold !py-2 !text-xs">
                Apply
              </button>
            </div>

            {quote && (
              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal</span>
                  <span>{formatCurrency(quote.subtotal)}</span>
                </div>
                {quote.discount > 0 && (
                  <div className="flex justify-between text-emerald-300">
                    <span>Discount ({quote.couponApplied})</span>
                    <span>- {formatCurrency(quote.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-muted-foreground">
                  <span>Taxes &amp; GST ({quote.priceSnapshot?.taxRatePercent}%)</span>
                  <span>{formatCurrency(quote.taxes)}</span>
                </div>
                <div className="flex justify-between border-t border-gold-line pt-3 text-base font-semibold text-primary">
                  <span>Total Payable</span>
                  <span>{formatCurrency(quote.totalAmount)}</span>
                </div>
              </div>
            )}

            <button type="submit" disabled={processing} className="btn-gold w-full">
              <CreditCard className="h-4 w-4" />
              {processing
                ? 'Processing...'
                : paymentMethod === 'razorpay'
                  ? 'Proceed to Razorpay Payment'
                  : 'Submit Booking Request'}
            </button>

            <div className="flex items-center justify-center gap-2 text-[0.7rem] text-muted-foreground">
              <Lock className="h-3 w-3 text-primary" />
              <span>Prices are verified server-side • Secure checkout</span>
              <ShieldCheck className="h-3 w-3 text-primary" />
            </div>
          </div>
        </aside>
      </form>
    </section>
  );
}
