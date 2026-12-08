import { ArrowUp, Mail, MapPin, MessageCircle, Phone, Plane } from 'lucide-react';
import { Link } from 'react-router-dom';
import BrandLogo from '../common/BrandLogo';
import { useSiteConfig } from '../../context/SiteConfigContext';

export default function Footer() {
  const { settings, getWhatsAppUrl } = useSiteConfig();

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  return (
    <footer className="lux-panel relative overflow-hidden border-t border-gold-line">
      <div className="gold-hairline" />
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div>
          <Link to="/" aria-label="JOYFULL HITECH TRAVELS">
            <BrandLogo size="lg" />
          </Link>
          <p className="eyebrow mt-4 !tracking-[0.35em]">{settings.tagline}</p>
          <p className="mt-3 max-w-xs text-xs leading-relaxed text-muted-foreground">
            {settings.footerAbout ||
              'Thoughtfully curated domestic & international tour packages, flight assistance, hotels, and Haj & Umrah travel.'}
          </p>
          <div className="gold-hairline mt-4 max-w-[8rem]" />
        </div>

        <div>
          <h3 className="eyebrow">Quick Links</h3>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li><Link to="/" className="hover:text-primary">Home</Link></li>
            <li><Link to="/destinations" className="hover:text-primary">Destinations</Link></li>
            <li><Link to="/packages" className="hover:text-primary">Holiday Packages</Link></li>
            <li><Link to="/about" className="hover:text-primary">About Us</Link></li>
            <li><Link to="/pages/terms-and-conditions" className="hover:text-primary">Terms & Conditions</Link></li>
            <li><Link to="/pages/cancellation-policy" className="hover:text-primary">Cancellation Policy</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="eyebrow">Our Services</h3>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li><Link to="/packages?category=Domestic+Tours" className="hover:text-primary">Domestic Tour Packages</Link></li>
            <li><Link to="/packages?category=International+Tours" className="hover:text-primary">International Escapes</Link></li>
            <li><Link to="/packages?category=Honeymoon+Packages" className="hover:text-primary">Honeymoon Packages</Link></li>
            <li><Link to="/packages?category=Family+Packages" className="hover:text-primary">Family Holidays</Link></li>
            <li><Link to="/packages?category=Religious+%26+Pilgrimage+Tours" className="hover:text-primary">Haj & Umrah</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="eyebrow">Contact Us</h3>
          <ul className="mt-3 space-y-2.5 text-sm text-muted-foreground">
            <li>
              <a href={`tel:${settings.phoneTel}`} className="flex items-center gap-2 hover:text-primary">
                <Phone className="h-4 w-4 shrink-0 text-primary" />
                {settings.phoneDisplay}
              </a>
            </li>
            <li>
              <a
                href={getWhatsAppUrl('Hello JOYFULL HITECH TRAVELS, I would like to connect.')}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 hover:text-primary"
              >
                <MessageCircle className="h-4 w-4 shrink-0 text-primary" />
                WhatsApp Support
              </a>
            </li>
            <li>
              <a href={`mailto:${settings.email}`} className="flex items-center gap-2 break-all hover:text-primary">
                <Mail className="h-4 w-4 shrink-0 text-primary" />
                {settings.email}
              </a>
            </li>
            <li className="flex items-center gap-2">
              <MapPin className="h-4 w-4 shrink-0 text-primary" />
              {settings.address}
            </li>
          </ul>
        </div>
      </div>

      <Plane className="pointer-events-none absolute right-8 bottom-24 hidden h-8 w-8 rotate-12 text-primary/40 lg:block" />

      <div className="border-t border-gold-line">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-4 text-xs text-muted-foreground sm:flex-row sm:px-6">
          <p>
            &copy; {new Date().getFullYear()} {settings.companyName}. All rights reserved.
          </p>
          <button type="button" onClick={scrollToTop} className="btn-outline-gold !py-1.5 !text-[0.7rem]">
            <ArrowUp className="h-3.5 w-3.5" /> Back to top
          </button>
        </div>
      </div>
    </footer>
  );
}
