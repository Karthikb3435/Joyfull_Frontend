import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import {
  ArrowRight,
  Building2,
  ChevronDown,
  Compass,
  Earth,
  Headphones,
  Mail,
  MessageCircle,
  Moon,
  Mountain,
  Phone,
  Plane,
  Quote,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
  UserRoundCheck,
} from 'lucide-react';
import api, { getApiErrorMessage } from '../../services/api';
import { useSiteConfig } from '../../context/SiteConfigContext';
import { enquirySchema } from '../../validations/schemas';
import SeoHead from '../../components/common/SeoHead';
import SectionHeader from '../../components/common/SectionHeader';
import { LoadingGrid } from '../../components/common/States';
import HeroSlider from '../../components/home/HeroSlider';
import DestinationCard from '../../components/destinations/DestinationCard';
import PackageCard from '../../components/packages/PackageCard';
import aboutFallback from '../../assets/destinations/about.jpg';
import hajFallback from '../../assets/destinations/haj.jpg';

const ICON_MAP = {
  Mountain,
  Earth,
  Plane,
  Building2,
  Moon,
  UserRoundCheck,
  Headphones,
  ShieldCheck,
  Compass,
};

const PACKAGE_TABS = [
  { key: 'featured', label: 'Featured' },
  { key: 'Domestic Tours', label: 'Domestic' },
  { key: 'International Tours', label: 'International' },
  { key: 'Honeymoon Packages', label: 'Honeymoon' },
  { key: 'Family Packages', label: 'Family' },
  { key: 'Adventure Tours', label: 'Adventure' },
  { key: 'Weekend Getaways', label: 'Weekend' },
  { key: 'discounted', label: 'Special Offers' },
];

export default function HomePage() {
  const { settings, testimonials, faqs, banners, getWhatsAppUrl } = useSiteConfig();

  const [destinations, setDestinations] = useState([]);
  const [packages, setPackages] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [activeTab, setActiveTab] = useState('featured');
  const [openFaq, setOpenFaq] = useState(0);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(enquirySchema),
  });

  useEffect(() => {
    let active = true;
    Promise.all([
      api.get('/destinations?limit=10'),
      api.get('/packages?limit=24'),
      api.get('/reviews?limit=6'),
    ])
      .then(([destRes, pkgRes, revRes]) => {
        if (!active) return;
        setDestinations(destRes.data?.data || []);
        setPackages(pkgRes.data?.data || []);
        setReviews(revRes.data?.data || []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingCatalog(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredPackages = packages.filter((p) => {
    if (activeTab === 'featured') return p.isFeatured;
    if (activeTab === 'discounted') return p.discountedPrice && p.discountedPrice < p.price;
    return p.category === activeTab;
  });

  const displayedPackages = (filteredPackages.length > 0 ? filteredPackages : packages).slice(0, 8);
  const offerBanners = banners.filter((b) => b.placement === 'offer');

  const marqueeItems =
    destinations.length > 0
      ? [...destinations.map((d) => d.name), 'Haj & Umrah', 'Family Holidays', 'Honeymoons', 'Flights', 'Hotels']
      : ['Kashmir', 'Kerala', 'Goa', 'Dubai', 'Bali', 'Singapore', 'Malaysia', 'Maldives', 'Thailand', 'Europe Tour'];

  const onEnquirySubmit = async (data) => {
    try {
      await api.post('/enquiries', {
        ...data,
        travellers: data.travellers ? Number(data.travellers) : undefined,
        source: 'contact_us',
      });
      toast.success('Enquiry submitted! Our travel team will reach out shortly.');
      reset();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleNewsletterSubmit = async (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubscribing(true);
    try {
      await api.post('/enquiries/newsletter', { email: newsletterEmail.trim() });
      toast.success('Subscribed to exclusive holiday deals & updates!');
      setNewsletterEmail('');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <>
      <SeoHead
        title="Tour Packages, Flights & Hotels"
        description={settings.heroDescription}
        canonicalPath="/"
      />

      <HeroSlider destinationOptions={destinations} />

      {/* Marquee */}
      <div className="marquee-mask relative mt-10 border-y border-gold-line bg-surface/40 py-3.5">
        <div className="marquee-track">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex shrink-0 items-center gap-8 pr-8" aria-hidden={dup === 1}>
              {marqueeItems.map((item) => (
                <span
                  key={`${dup}-${item}`}
                  className="flex items-center gap-8 font-display text-base tracking-wide text-foreground/75 sm:text-lg"
                >
                  {item}
                  <span className="ornament shrink-0" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Popular Destinations */}
      <section id="destinations" className="mx-auto max-w-7xl px-4 pt-20 pb-16 sm:px-6">
        <SectionHeader
          label="Popular Destinations"
          title="Discover Amazing"
          gold="Destinations"
          aside="Explore breathtaking places, from peaceful hill stations to vibrant international cities."
          link={{ to: '/destinations', text: 'View All Destinations' }}
        />

        {loadingCatalog ? (
          <LoadingGrid count={5} />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
            {destinations.slice(0, 10).map((dest, idx) => (
              <DestinationCard key={dest._id} destination={dest} index={idx} />
            ))}
          </div>
        )}
      </section>

      {/* Our Travel Services */}
      <section id="services" className="lux-panel relative border-y border-gold-line py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionHeader
            label="Our Services"
            title="Travel Made"
            gold="Simple"
            aside="From tour packages to flights and hotels, we provide complete travel assistance for a smooth and memorable journey."
          />

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {(settings.services?.length
              ? settings.services
              : [
                  { title: 'Domestic Tour Packages', description: "Explore India's diverse destinations with a holiday plan tailored to your preferences.", icon: 'Mountain' },
                  { title: 'International Tour Packages', description: 'Discover destinations beyond India and plan your next international escape.', icon: 'Earth' },
                  { title: 'Flight Bookings', description: 'Get assistance with flight options and travel booking enquiries.', icon: 'Plane' },
                  { title: 'Hotel Bookings', description: 'Find accommodation options suited to your destination, preferences, and budget.', icon: 'Building2' },
                  { title: 'Haj & Umrah', description: 'Plan your sacred journey with help for travel, flights and stays.', icon: 'Moon' },
                ]
            ).map((service, idx) => {
              const Icon = ICON_MAP[service.icon] || Compass;
              return (
                <article
                  key={service.title}
                  className="card-gold lux-lift group relative flex flex-col items-center p-5 text-center"
                >
                  <span className="absolute top-3 right-3 font-display text-[0.7rem] tracking-[0.2em] text-primary/70 tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="icon-ring transition-transform duration-300 group-hover:scale-110">
                    <Icon className="h-6 w-6 text-primary" strokeWidth={1.4} />
                  </span>
                  <h3 className="mt-4 font-sans text-sm font-semibold">{service.title}</h3>
                  <p className="mt-2 flex-1 text-xs leading-relaxed text-muted-foreground">{service.description}</p>
                  <a
                    href={getWhatsAppUrl(`I'd like to enquire about: ${service.title}`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-gold mt-5 !px-4 !text-[0.7rem]"
                  >
                    Enquire on WhatsApp <ArrowRight className="h-3 w-3" />
                  </a>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Tour Packages Explorer + Special Offers + Haj & Umrah Spotlight */}
      <section id="packages" className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <SectionHeader
          label="Tour Packages"
          title="Find Your Perfect"
          gold="Getaway"
          aside="From relaxing family holidays to memorable international escapes, discover a journey tailored to your plans."
          link={{ to: '/packages', text: 'Browse All Packages' }}
        />

        <div className="mb-7 flex flex-wrap gap-2">
          {PACKAGE_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`rounded-full px-4 py-1.5 text-xs font-medium transition-all ${
                activeTab === tab.key
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'border border-gold-line bg-surface text-foreground/85 hover:border-primary hover:text-primary'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {loadingCatalog ? (
          <LoadingGrid count={4} />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {displayedPackages.map((pkg) => (
              <PackageCard key={pkg._id} pkg={pkg} />
            ))}
          </div>
        )}

        {offerBanners.length > 0 && (
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {offerBanners.map((offer) => (
              <div key={offer._id} className="card-gold flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
                <div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-primary/15 px-3 py-0.5 text-xs text-primary">
                    <Sparkles className="h-3 w-3" /> {offer.badgeText || 'Special Offer'}
                  </span>
                  <h3 className="mt-2 text-xl font-medium">{offer.title}</h3>
                  <p className="mt-1 text-xs text-muted-foreground">{offer.description}</p>
                </div>
                <Link to={offer.ctaLink || '/packages'} className="btn-gold shrink-0">
                  {offer.ctaText || 'Claim Offer'}
                </Link>
              </div>
            ))}
          </div>
        )}

        <article className="group card-gold lux-sheen relative mt-8 min-h-[260px] overflow-hidden">
          <img
            src={hajFallback}
            alt="Masjid al-Haram in Makkah at sunset"
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover object-[center_75%] transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-hero-overlay" />
          <div className="lux-corners relative flex max-w-lg flex-col items-start p-6 sm:p-10">
            <p className="eyebrow">Pilgrimage Tours</p>
            <h3 className="mt-2 text-3xl font-medium">
              Haj &amp; <span className="text-gold-gradient">Umrah</span>
            </h3>
            <p className="mt-2 text-sm text-foreground/90">
              Plan your sacred journey with dedicated assistance for visas, flights, Ziyarat, and stays close to Haram.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link to="/packages?category=Religious+%26+Pilgrimage+Tours" className="btn-gold">
                View Pilgrimage Packages <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <a
                href={getWhatsAppUrl("I'd like to enquire about Haj & Umrah packages.")}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline-gold"
              >
                Enquire on WhatsApp
              </a>
            </div>
          </div>
        </article>
      </section>

      {/* How We Work: DREAM - PLAN - TRAVEL */}
      <section className="relative overflow-hidden border-y border-gold-line bg-surface/50 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="text-center">
            <p className="eyebrow">How We Work</p>
            <h2 className="mt-3 text-3xl font-medium sm:text-4xl">
              DREAM <span className="text-gold-gradient">-</span> PLAN <span className="text-gold-gradient">-</span> TRAVEL
            </h2>
            <div className="gold-hairline mx-auto mt-4 max-w-[10rem]" />
          </div>

          <div className="relative mt-10 grid gap-6 md:grid-cols-3">
            <div className="gold-hairline absolute top-7 right-[16%] left-[16%] hidden md:block" />
            {(settings.howWeWork?.length
              ? settings.howWeWork
              : [
                  { step: '01', title: 'Dream', description: 'Tell us the place you have always wanted to see, and who is travelling with you.' },
                  { step: '02', title: 'Plan', description: 'We arrange flights, stays and the details around your dates and budget.' },
                  { step: '03', title: 'Travel', description: 'Go with everything sorted, and a friend on WhatsApp if you need anything.' },
                ]
            ).map((step) => (
              <div key={step.step} className="relative flex flex-col items-center text-center">
                <span className="icon-ring relative z-10 bg-background font-display text-lg text-primary">{step.step}</span>
                <h3 className="mt-4 text-xl font-medium">{step.title}</h3>
                <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted-foreground">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About Us & Why Choose Us */}
      <section id="about" className="grid border-b border-gold-line lg:grid-cols-[1.4fr_1fr]">
        <div className="relative min-h-[440px] overflow-hidden">
          <img
            src={settings.aboutSection?.imageUrl || aboutFallback}
            alt="Traveller watching the sunset"
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover object-right"
          />
          <div className="absolute inset-0 bg-hero-overlay" />
          <div className="relative max-w-md p-6 sm:p-10">
            <p className="eyebrow flex items-center gap-3">
              <span className="ornament" />
              {settings.aboutSection?.eyebrow || 'About Us'}
            </p>
            <h2 className="mt-3 text-3xl font-medium sm:text-4xl">
              {settings.aboutSection?.heading || 'Travel Planning Made More Personal'}
            </h2>
            <div className="gold-hairline mt-4 max-w-[10rem]" />
            <p className="mt-4 text-sm leading-relaxed text-foreground/90">{settings.aboutSection?.description}</p>
            <Link to="/about" className="btn-gold mt-6">
              Read Our Story <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <div className="flex flex-col justify-center bg-background p-6 sm:p-10">
          <p className="eyebrow">Why Choose {settings.companyName}?</p>
          <div className="gold-hairline mt-4 max-w-[8rem]" />
          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            {(settings.whyChooseUs?.length
              ? settings.whyChooseUs
              : [
                  { title: 'Personalised Travel Planning', description: 'Tailored suggestions based on your travel needs.', icon: 'UserRoundCheck' },
                  { title: 'Domestic & International Assistance', description: 'Support for a wide range of destinations.', icon: 'Earth' },
                  { title: 'Convenient Flight & Hotel Enquiries', description: 'Get assistance with flights and accommodation options.', icon: 'Plane' },
                  { title: 'Friendly Travel Support', description: "We're here to help you throughout your planning process.", icon: 'Headphones' },
                ]
            ).map((item) => {
              const Icon = ICON_MAP[item.icon] || ShieldCheck;
              return (
                <div key={item.title} className="flex gap-3">
                  <span className="icon-ring !h-11 !w-11 shrink-0">
                    <Icon className="h-5 w-5 text-primary" />
                  </span>
                  <div>
                    <h3 className="font-sans text-sm font-semibold">{item.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{item.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Dynamic Testimonials & Verified Customer Reviews */}
      {(testimonials.length > 0 || reviews.length > 0) && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <SectionHeader
            label="Traveller Stories"
            title="Customer"
            gold="Reviews & Testimonials"
            aside="Verified feedback from travellers who planned their journeys with us."
          />

          <div className="grid gap-5 md:grid-cols-3">
            {testimonials.slice(0, 3).map((t) => (
              <article key={t._id} className="card-gold p-6">
                <Quote className="h-6 w-6 text-primary/60" />
                <p className="mt-3 text-sm leading-relaxed text-foreground/90">"{t.quote}"</p>
                <div className="mt-4 flex items-center justify-between border-t border-gold-line/40 pt-3">
                  <div>
                    <p className="text-sm font-semibold">{t.customerName}</p>
                    <p className="text-xs text-muted-foreground">{t.packageTitle || t.location}</p>
                  </div>
                  <div className="flex gap-0.5">
                    {Array.from({ length: t.rating || 5 }).map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-primary text-primary" />
                    ))}
                  </div>
                </div>
              </article>
            ))}
            {reviews.slice(0, 3).map((r) => (
              <article key={r._id} className="card-gold p-6">
                <div className="flex gap-0.5">
                  {Array.from({ length: r.rating }).map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-primary text-primary" />
                  ))}
                </div>
                {r.title && <h3 className="mt-2 font-sans text-sm font-semibold">{r.title}</h3>}
                <p className="mt-2 text-sm leading-relaxed text-foreground/90">{r.comment}</p>
                <div className="mt-4 border-t border-gold-line/40 pt-3 text-xs text-muted-foreground">
                  <span className="font-medium text-foreground">{r.user?.fullName || 'Verified Traveller'}</span>
                  {r.package?.title ? ` — ${r.package.title}` : ''}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Contact / Custom Enquiry + FAQ Section */}
      <section id="contact" className="lux-panel border-t border-gold-line py-16">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <SectionHeader
              label="Travel Enquiry"
              title="Plan Your Next"
              gold="Journey"
              aside="Share your destination, dates, and preferences — our specialists will prepare a tailored holiday quote."
            />

            <form onSubmit={handleSubmit(onEnquirySubmit)} className="card-gold space-y-4 p-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs text-muted-foreground">Full Name *</label>
                  <input className="input-gold" placeholder="Your full name" {...register('name')} />
                  {errors.name && <p className="mt-1 text-xs text-destructive">{errors.name.message}</p>}
                </div>
                <div>
                  <label className="mb-1 block text-xs text-muted-foreground">Email Address *</label>
                  <input type="email" className="input-gold" placeholder="you@example.com" {...register('email')} />
                  {errors.email && <p className="mt-1 text-xs text-destructive">{errors.email.message}</p>}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs text-muted-foreground">Phone / WhatsApp *</label>
                  <input className="input-gold" placeholder="+91 98765 43210" {...register('phone')} />
                  {errors.phone && <p className="mt-1 text-xs text-destructive">{errors.phone.message}</p>}
                </div>
                <div>
                  <label className="mb-1 block text-xs text-muted-foreground">Preferred Destination</label>
                  <input className="input-gold" placeholder="e.g., Kashmir, Dubai, Bali" {...register('destinationName')} />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs text-muted-foreground">No. of Travellers</label>
                  <input type="number" min={1} className="input-gold" placeholder="2" {...register('travellers')} />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-muted-foreground">Preferred Travel Date</label>
                  <input type="date" className="input-gold" {...register('preferredDate')} />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs text-muted-foreground">Your Travel Requirements *</label>
                <textarea
                  rows={4}
                  className="input-gold"
                  placeholder="Tell us about your trip type, hotel preference, flights, or special occasion..."
                  {...register('message')}
                />
                {errors.message && <p className="mt-1 text-xs text-destructive">{errors.message.message}</p>}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                  <a href={`tel:${settings.phoneTel}`} className="flex items-center gap-1.5 hover:text-primary">
                    <Phone className="h-3.5 w-3.5 text-primary" /> {settings.phoneDisplay}
                  </a>
                  <a href={`mailto:${settings.email}`} className="flex items-center gap-1.5 hover:text-primary">
                    <Mail className="h-3.5 w-3.5 text-primary" /> {settings.email}
                  </a>
                </div>
                <button type="submit" disabled={isSubmitting} className="btn-gold">
                  <Send className="h-3.5 w-3.5" /> {isSubmitting ? 'Submitting...' : 'Submit Travel Enquiry'}
                </button>
              </div>
            </form>
          </div>

          {/* FAQ + Newsletter */}
          <div className="space-y-8">
            <div>
              <p className="eyebrow flex items-center gap-3">
                <span className="ornament" /> Frequently Asked Questions
              </p>
              <div className="gold-hairline mt-4 max-w-[8rem]" />

              <div className="mt-5 space-y-2.5">
                {faqs.map((item, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div key={item._id || item.question} className={`card-gold overflow-hidden ${isOpen ? 'border-primary/60' : ''}`}>
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? null : idx)}
                        aria-expanded={isOpen}
                        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-xs font-medium hover:text-primary"
                      >
                        <span className="flex items-start gap-2.5">
                          <span className="font-display text-primary/80 tabular-nums">{String(idx + 1).padStart(2, '0')}</span>
                          {item.question}
                        </span>
                        <ChevronDown className={`h-4 w-4 shrink-0 text-primary transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                      </button>
                      {isOpen && (
                        <div className="px-4 pb-3 pl-10 text-xs leading-relaxed text-muted-foreground">
                          {item.answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="card-gold p-6">
              <p className="eyebrow">Newsletter</p>
              <h3 className="mt-2 text-xl font-medium">Receive Holiday Deals &amp; Updates</h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Subscribe for seasonal package offers, festive departures, and curated travel ideas.
              </p>
              <form onSubmit={handleNewsletterSubmit} className="mt-4 flex flex-col gap-2 sm:flex-row">
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="input-gold flex-1"
                />
                <button type="submit" disabled={subscribing} className="btn-gold shrink-0">
                  {subscribing ? 'Joining...' : 'Subscribe'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
