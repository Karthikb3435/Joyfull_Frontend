import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import {
  Building2,
  CalendarDays,
  Check,
  ChevronDown,
  Clock,
  Download,
  MapPin,
  MessageCircle,
  Plane,
  ShieldAlert,
  Star,
  X,
} from 'lucide-react';
import api, { API_BASE_URL, getApiErrorMessage } from '../../services/api';
import { useSiteConfig } from '../../context/SiteConfigContext';
import SeoHead from '../../components/common/SeoHead';
import SectionHeader from '../../components/common/SectionHeader';
import PackageCard from '../../components/packages/PackageCard';
import { ErrorState } from '../../components/common/States';
import { formatCurrency, formatDate, resolveImageUrl } from '../../utils/formatters';

export default function PackageDetailPage() {
  const { slug } = useParams();
  const { getWhatsAppUrl } = useSiteConfig();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [openDay, setOpenDay] = useState(0);
  const [showEnquiryModal, setShowEnquiryModal] = useState(false);
  const [enquiryForm, setEnquiryForm] = useState({ name: '', email: '', phone: '', message: '' });
  const [submittingEnquiry, setSubmittingEnquiry] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    api
      .get(`/packages/${slug}`)
      .then((res) => {
        if (active) setData(res.data?.data);
      })
      .catch((err) => {
        if (active) setError(err?.response?.data?.message || 'Package not found.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="card-gold h-96 animate-pulse bg-surface/60" />
      </div>
    );
  }

  if (error || !data?.package) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20">
        <ErrorState message={error || 'Holiday package not found'} />
      </div>
    );
  }

  const { package: pkg, reviews = [], relatedPackages = [] } = data;
  const hasDiscount = pkg.discountedPrice !== null && pkg.discountedPrice !== undefined && pkg.discountedPrice < pkg.price;
  const effectivePrice = hasDiscount ? pkg.discountedPrice : pkg.price;

  const handlePackageEnquiry = async (e) => {
    e.preventDefault();
    setSubmittingEnquiry(true);
    try {
      await api.post('/enquiries', {
        ...enquiryForm,
        packageId: pkg._id,
        destinationName: pkg.destination?.name || '',
        subject: `Enquiry for ${pkg.title} (${pkg.packageCode})`,
        source: 'package_enquiry',
      });
      toast.success('Package enquiry sent! Our team will contact you shortly.');
      setShowEnquiryModal(false);
      setEnquiryForm({ name: '', email: '', phone: '', message: '' });
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSubmittingEnquiry(false);
    }
  };

  return (
    <>
      <SeoHead
        title={pkg.seo?.metaTitle || pkg.title}
        description={pkg.seo?.metaDescription || pkg.summary || pkg.description}
        canonicalPath={`/packages/${pkg.slug}`}
      />

      {/* Hero Banner */}
      <section className="relative min-h-[380px] overflow-hidden border-b border-gold-line">
        <img
          src={resolveImageUrl(pkg.coverImage?.url)}
          alt={pkg.title}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-hero-overlay" />
        <div className="relative mx-auto flex min-h-[380px] max-w-7xl flex-col justify-end px-4 py-10 sm:px-6">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-full bg-primary px-3 py-0.5 font-semibold text-primary-foreground">
              {pkg.category}
            </span>
            <span className="rounded-full border border-gold-line bg-background/70 px-3 py-0.5 text-primary">
              {pkg.packageCode}
            </span>
            {pkg.destination?.name && (
              <span className="flex items-center gap-1 rounded-full bg-background/70 px-3 py-0.5">
                <MapPin className="h-3.5 w-3.5 text-primary" />
                {pkg.destination.name}, {pkg.destination.country}
              </span>
            )}
          </div>
          <h1 className="mt-3 max-w-3xl text-3xl font-semibold sm:text-5xl">{pkg.title}</h1>
          <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-foreground/90">
            <span className="flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-primary" /> {pkg.durationDays} Days / {pkg.durationNights} Nights
            </span>
            {pkg.reviewCount > 0 && (
              <span className="flex items-center gap-1.5">
                <Star className="h-4 w-4 fill-primary text-primary" /> {pkg.averageRating} ({pkg.reviewCount} reviews)
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Main Content + Booking Sidebar */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
          {/* Left Column */}
          <div className="space-y-8">
            <div className="card-gold p-6 sm:p-8">
              <p className="eyebrow">Package Overview</p>
              <h2 className="mt-2 text-2xl font-medium">About This Journey</h2>
              <p className="mt-3 text-sm leading-relaxed text-foreground/90 sm:text-base">{pkg.description}</p>

              {pkg.gallery?.length > 1 && (
                <div className="mt-6 grid gap-3 sm:grid-cols-3">
                  {pkg.gallery.map((img, i) => (
                    <img
                      key={i}
                      src={img.url}
                      alt={img.alt || pkg.title}
                      className="h-40 w-full rounded-lg border border-gold-line object-cover"
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Day-wise Itinerary */}
            {pkg.itinerary?.length > 0 && (
              <div className="card-gold p-6 sm:p-8">
                <p className="eyebrow">Day by Day</p>
                <h2 className="mt-2 text-2xl font-medium">Tour Itinerary</h2>
                <div className="mt-5 space-y-3">
                  {pkg.itinerary.map((day, idx) => {
                    const isOpen = openDay === idx;
                    return (
                      <div key={day._id || day.dayNumber} className="rounded-lg border border-gold-line/60 bg-surface/60">
                        <button
                          type="button"
                          onClick={() => setOpenDay(isOpen ? null : idx)}
                          className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
                        >
                          <div className="flex items-center gap-3">
                            <span className="rounded-full bg-primary/15 px-3 py-1 text-xs font-semibold text-primary">
                              Day {day.dayNumber}
                            </span>
                            <span className="text-sm font-semibold">{day.title}</span>
                          </div>
                          <ChevronDown className={`h-4 w-4 text-primary transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                        </button>
                        {isOpen && (
                          <div className="border-t border-gold-line/30 px-4 py-3 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                            <p>{day.description}</p>
                            {(day.meals || day.stay) && (
                              <p className="mt-2 text-xs text-primary">
                                {day.meals ? `Meals: ${day.meals}` : ''} {day.meals && day.stay ? ' • ' : ''}
                                {day.stay ? `Stay: ${day.stay}` : ''}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Inclusions & Exclusions */}
            <div className="grid gap-5 md:grid-cols-2">
              <div className="card-gold p-6">
                <h3 className="text-lg font-medium text-emerald-300">What's Included</h3>
                <ul className="mt-4 space-y-2 text-xs text-foreground/90 sm:text-sm">
                  {(pkg.inclusions || []).map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="card-gold p-6">
                <h3 className="text-lg font-medium text-rose-300">What's Excluded</h3>
                <ul className="mt-4 space-y-2 text-xs text-foreground/90 sm:text-sm">
                  {(pkg.exclusions || []).map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <X className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Hotels & Transport */}
            {(pkg.hotels?.length > 0 || pkg.transportation) && (
              <div className="card-gold space-y-4 p-6">
                <h3 className="text-lg font-medium">Accommodation &amp; Transportation</h3>
                {pkg.hotels?.length > 0 && (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {pkg.hotels.map((h, i) => (
                      <div key={i} className="rounded-lg border border-gold-line/40 bg-surface/60 p-4 text-xs">
                        <div className="flex items-center gap-2 font-semibold text-foreground">
                          <Building2 className="h-4 w-4 text-primary" /> {h.name}
                        </div>
                        <p className="mt-1 text-muted-foreground">
                          {h.city} • {h.rating}-Star • {h.roomType} ({h.nights} Night{h.nights > 1 ? 's' : ''})
                        </p>
                      </div>
                    ))}
                  </div>
                )}
                {pkg.transportation && (
                  <div className="flex items-center gap-2 text-sm text-foreground/90">
                    <Plane className="h-4 w-4 text-primary" />
                    <span>{pkg.transportation}</span>
                  </div>
                )}
              </div>
            )}

            {/* Terms & Cancellation */}
            <div className="card-gold space-y-4 p-6">
              <div className="flex items-center gap-2 text-primary">
                <ShieldAlert className="h-5 w-5" />
                <h3 className="text-lg font-medium text-foreground">Cancellation Policy &amp; Terms</h3>
              </div>
              <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">{pkg.cancellationPolicy}</p>
              <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">{pkg.terms}</p>
            </div>

            {/* Customer Reviews */}
            {reviews.length > 0 && (
              <div className="card-gold p-6">
                <h3 className="text-lg font-medium">Customer Reviews</h3>
                <div className="mt-4 space-y-4">
                  {reviews.map((r) => (
                    <div key={r._id} className="border-b border-gold-line/30 pb-4 last:border-0 last:pb-0">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold">{r.user?.fullName || 'Traveller'}</span>
                        <div className="flex gap-0.5">
                          {Array.from({ length: r.rating }).map((_, i) => (
                            <Star key={i} className="h-3.5 w-3.5 fill-primary text-primary" />
                          ))}
                        </div>
                      </div>
                      {r.title && <p className="mt-1 text-xs font-medium text-primary">{r.title}</p>}
                      <p className="mt-1 text-xs text-muted-foreground">{r.comment}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sticky Pricing & Action Card */}
          <aside className="space-y-5">
            <div className="card-gold sticky top-24 space-y-5 p-6">
              <div>
                <p className="eyebrow">
                  {pkg.pricingType === 'per_couple' ? 'Package Price (Per Couple)' : 'Starting Price (Per Person)'}
                </p>
                <div className="mt-2 flex items-baseline gap-3">
                  <span className="font-display text-3xl font-semibold text-primary">
                    {formatCurrency(effectivePrice)}
                  </span>
                  {hasDiscount && (
                    <span className="text-sm text-muted-foreground line-through">{formatCurrency(pkg.price)}</span>
                  )}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">Taxes calculated dynamically at checkout.</p>
              </div>

              {pkg.availableDates?.length > 0 && (
                <div>
                  <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-foreground">
                    <CalendarDays className="h-3.5 w-3.5 text-primary" /> Upcoming Departures
                  </p>
                  <div className="space-y-1.5">
                    {pkg.availableDates.slice(0, 4).map((slot) => {
                      const left = Math.max(0, slot.totalSlots - slot.bookedSlots);
                      return (
                        <div
                          key={slot._id || slot.date}
                          className="flex items-center justify-between rounded border border-gold-line/40 bg-surface/60 px-3 py-1.5 text-xs"
                        >
                          <span>{formatDate(slot.date)}</span>
                          <span className={left > 0 ? 'text-emerald-300' : 'text-rose-400'}>
                            {left > 0 ? `${left} seats left` : 'Sold out'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-2.5">
                <Link to={`/book/${pkg.slug}`} className="btn-gold w-full">
                  Book Now
                </Link>
                <button
                  type="button"
                  onClick={() => setShowEnquiryModal(true)}
                  className="btn-outline-gold w-full"
                >
                  Enquire Now
                </button>
                <a
                  href={getWhatsAppUrl(
                    `Hello JOYFULL HITECH TRAVELS, I am interested in your ${pkg.title} (${pkg.packageCode}). Please share more details.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 rounded-full bg-whatsapp px-4 py-2.5 text-xs font-semibold text-primary-foreground transition hover:brightness-105"
                >
                  <MessageCircle className="h-4 w-4" /> Contact on WhatsApp
                </a>
                <a
                  href={`${API_BASE_URL}/packages/${pkg.slug}/itinerary-pdf`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 rounded-full border border-border px-4 py-2 text-xs text-muted-foreground hover:border-primary hover:text-primary"
                >
                  <Download className="h-3.5 w-3.5" /> Download Itinerary PDF
                </a>
              </div>
            </div>
          </aside>
        </div>

        {/* Related Packages */}
        {relatedPackages.length > 0 && (
          <div className="mt-16">
            <SectionHeader label="More Journeys" title="Related" gold="Packages" />
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {relatedPackages.map((p) => (
                <PackageCard key={p._id} pkg={p} />
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Enquiry Modal */}
      {showEnquiryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="card-gold w-full max-w-md p-6">
            <div className="flex items-center justify-between border-b border-gold-line pb-3">
              <h3 className="text-lg font-medium">Enquire: {pkg.title}</h3>
              <button type="button" onClick={() => setShowEnquiryModal(false)} className="text-muted-foreground hover:text-primary">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handlePackageEnquiry} className="mt-4 space-y-3">
              <input
                required
                className="input-gold"
                placeholder="Full Name *"
                value={enquiryForm.name}
                onChange={(e) => setEnquiryForm((p) => ({ ...p, name: e.target.value }))}
              />
              <input
                required
                type="email"
                className="input-gold"
                placeholder="Email Address *"
                value={enquiryForm.email}
                onChange={(e) => setEnquiryForm((p) => ({ ...p, email: e.target.value }))}
              />
              <input
                required
                className="input-gold"
                placeholder="Phone / WhatsApp *"
                value={enquiryForm.phone}
                onChange={(e) => setEnquiryForm((p) => ({ ...p, phone: e.target.value }))}
              />
              <textarea
                required
                rows={3}
                className="input-gold"
                placeholder="Preferred dates, travellers & questions..."
                value={enquiryForm.message}
                onChange={(e) => setEnquiryForm((p) => ({ ...p, message: e.target.value }))}
              />
              <button type="submit" disabled={submittingEnquiry} className="btn-gold w-full">
                {submittingEnquiry ? 'Sending...' : 'Send Package Enquiry'}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
