import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  CalendarDays,
  ChevronDown,
  Earth,
  Luggage,
  MapPin,
  MessageCircle,
  Mountain,
  Plane,
  Search,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSiteConfig } from '../../context/SiteConfigContext';
import heroFallback from '../../assets/destinations/hero.jpg';
import maldivesFallback from '../../assets/destinations/maldives.jpg';
import kashmirFallback from '../../assets/destinations/kashmir.jpg';
import dubaiFallback from '../../assets/destinations/dubai.jpg';
import thailandFallback from '../../assets/destinations/thailand.jpg';

const FALLBACK_SLIDES = [
  { title: 'Santorini', image: { url: heroFallback, alt: 'Santorini coastline with blue domes at sunset' }, destinationTag: 'Santorini' },
  { title: 'Maldives', image: { url: maldivesFallback, alt: 'Overwater villas in a turquoise Maldives lagoon' }, destinationTag: 'Maldives' },
  { title: 'Kashmir', image: { url: kashmirFallback, alt: 'Kashmir mountain lake and green meadows' }, destinationTag: 'Kashmir' },
  { title: 'Dubai', image: { url: dubaiFallback, alt: 'Dubai skyline with iconic towers at dusk' }, destinationTag: 'Dubai' },
  { title: 'Thailand', image: { url: thailandFallback, alt: 'Longtail boat on a Thai island coast' }, destinationTag: 'Thailand' },
];

const HERO_PILLS = [
  { icon: Mountain, label: 'Domestic Holidays' },
  { icon: Earth, label: 'International Getaways' },
  { icon: Plane, label: 'Flights' },
  { icon: Building2, label: 'Hotels' },
];

export default function HeroSlider({ destinationOptions = [] }) {
  const { settings, banners, getWhatsAppUrl } = useSiteConfig();
  const navigate = useNavigate();

  const heroBanners = banners.filter((b) => b.placement === 'hero');
  const slides = heroBanners.length > 0 ? heroBanners : FALLBACK_SLIDES;

  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const [planner, setPlanner] = useState({
    destination: '',
    type: '',
    travellers: '',
    date: '',
  });

  useEffect(() => {
    if (paused || slides.length <= 1) return undefined;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 3800);
    return () => window.clearInterval(timer);
  }, [paused, slides.length]);

  const handlePlanSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (planner.destination.trim()) params.set('search', planner.destination.trim());
    if (planner.type === 'Domestic') params.set('category', 'Domestic Tours');
    if (planner.type === 'International') params.set('category', 'International Tours');
    navigate(`/packages?${params.toString()}`);
  };

  return (
    <section id="home" className="relative">
      <div
        className="relative min-h-[640px] overflow-hidden lg:min-h-[720px]"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        {slides.map((slide, idx) => (
          <img
            key={slide._id || slide.title || idx}
            src={slide.image?.url || heroFallback}
            alt={slide.image?.alt || slide.title}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-[1200ms] ease-in-out ${
              idx === activeIndex ? 'opacity-100 ken-burns' : 'opacity-0'
            }`}
          />
        ))}

        <div className="absolute inset-0 bg-hero-overlay" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-background to-transparent" />
        <div className="lux-corners pointer-events-none absolute inset-3 hidden sm:block" />

        <div className="relative mx-auto max-w-7xl px-4 pt-14 pb-44 sm:px-6 lg:pt-20">
          <div className="max-w-xl">
            <p className="eyebrow flex items-center gap-3">
              {settings.heroEyebrow}
              <span className="ornament hidden sm:inline-block" />
            </p>
            <h1 className="mt-4 text-5xl leading-[1.05] font-semibold sm:text-6xl lg:text-7xl">
              {settings.heroHeadingLine1}
              <br />
              {settings.heroHeadingLine2}
              <br />
              <span className="text-gold-gradient">{settings.heroHeadingHighlight}</span>
            </h1>
            <div className="gold-hairline mt-6 max-w-xs" />
            <p className="mt-6 max-w-md text-sm leading-relaxed text-foreground/90 sm:text-base">
              {settings.heroDescription}
            </p>

            <ul className="mt-7 flex flex-wrap gap-2.5">
              {HERO_PILLS.map(({ icon: Icon, label }) => (
                <li
                  key={label}
                  className="flex items-center gap-2 rounded-full border border-gold-line bg-background/60 px-3.5 py-1.5 text-xs tracking-wide backdrop-blur"
                >
                  <Icon className="h-3.5 w-3.5 text-primary" />
                  {label}
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to="/packages" className="btn-gold">
                Explore Tour Packages <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href={getWhatsAppUrl("Hello JOYFULL HITECH TRAVELS, I'd like to plan a trip.")}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline-gold"
              >
                <MessageCircle className="h-4 w-4" /> Plan Your Trip on WhatsApp
              </a>
            </div>
          </div>
        </div>

        <div className="absolute right-6 bottom-32 z-10 flex items-center gap-3 rounded-full bg-background/65 py-2 pr-3 pl-4 backdrop-blur sm:right-12">
          <span className="hidden text-[0.65rem] font-medium tracking-[0.22em] text-primary uppercase sm:block">
            {slides[activeIndex]?.destinationTag || slides[activeIndex]?.title}
          </span>
          <div className="flex items-center gap-2">
            {slides.map((s, idx) => (
              <button
                key={s._id || s.title || idx}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`Show ${s.title}`}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  idx === activeIndex ? 'w-8 bg-primary' : 'w-3 bg-foreground/40 hover:bg-foreground/70'
                }`}
              />
            ))}
          </div>
          <span className="border-l border-gold-line pl-3 font-display text-sm text-foreground/85 tabular-nums">
            {String(activeIndex + 1).padStart(2, '0')}
            <span className="text-muted-foreground">/{String(slides.length).padStart(2, '0')}</span>
          </span>
        </div>

        <a
          href="#destinations"
          className="absolute bottom-36 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-1 text-[0.6rem] tracking-[0.3em] text-foreground/70 uppercase hover:text-primary sm:flex lg:bottom-40"
        >
          Scroll <ChevronDown className="h-4 w-4 drift" />
        </a>
      </div>

      <div className="relative z-10 mx-auto -mt-24 max-w-7xl px-4 sm:px-6">
        <form
          onSubmit={handlePlanSearch}
          className="card-gold grid grid-cols-1 gap-1 bg-background/95 p-2 backdrop-blur sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_1fr_auto] lg:items-center"
        >
          <label className="flex items-center gap-3 px-4 py-3 lg:border-r lg:border-gold-line">
            <MapPin className="h-5 w-5 shrink-0 text-primary" />
            <span className="w-full">
              <span className="eyebrow block !text-[0.65rem]">Destination</span>
              <input
                list="hero-dest-list"
                className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
                placeholder="Where do you want to go?"
                value={planner.destination}
                onChange={(e) => setPlanner({ ...planner, destination: e.target.value })}
              />
              <datalist id="hero-dest-list">
                {destinationOptions.map((d) => (
                  <option key={d._id} value={d.name} />
                ))}
              </datalist>
            </span>
          </label>

          <label className="flex items-center gap-3 px-4 py-3 lg:border-r lg:border-gold-line">
            <Luggage className="h-5 w-5 shrink-0 text-primary" />
            <span className="w-full">
              <span className="eyebrow block !text-[0.65rem]">Travel Type</span>
              <select
                className="w-full bg-transparent text-sm text-foreground outline-none [&>option]:bg-card"
                value={planner.type}
                onChange={(e) => setPlanner({ ...planner, type: e.target.value })}
              >
                <option value="">All Packages</option>
                <option value="Domestic">Domestic</option>
                <option value="International">International</option>
              </select>
            </span>
          </label>

          <label className="flex items-center gap-3 px-4 py-3 lg:border-r lg:border-gold-line">
            <Users className="h-5 w-5 shrink-0 text-primary" />
            <span className="w-full">
              <span className="eyebrow block !text-[0.65rem]">Travellers</span>
              <input
                type="number"
                min={1}
                max={99}
                className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
                placeholder="No. of travellers"
                value={planner.travellers}
                onChange={(e) => setPlanner({ ...planner, travellers: e.target.value })}
              />
            </span>
          </label>

          <label className="flex items-center gap-3 px-4 py-3 lg:border-r lg:border-gold-line">
            <CalendarDays className="h-5 w-5 shrink-0 text-primary" />
            <span className="w-full">
              <span className="eyebrow block !text-[0.65rem]">Travel Date</span>
              <input
                type="date"
                className="w-full bg-transparent text-sm text-foreground outline-none"
                value={planner.date}
                onChange={(e) => setPlanner({ ...planner, date: e.target.value })}
              />
            </span>
          </label>

          <button type="submit" className="btn-gold m-2 rounded-md px-6 py-3.5 text-sm sm:col-span-2 lg:col-span-1">
            <Search className="h-4 w-4" /> Find Packages
          </button>
        </form>
      </div>
    </section>
  );
}
