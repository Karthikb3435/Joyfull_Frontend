import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { LogOut, Mail, Menu, Phone, Plane, User, X } from 'lucide-react';
import BrandLogo from '../common/BrandLogo';
import { useSiteConfig } from '../../context/SiteConfigContext';
import { useAuth } from '../../context/AuthContext';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Destinations', to: '/destinations' },
  { label: 'Packages', to: '/packages' },
  { label: 'About Us', to: '/about' },
  { label: 'Contact', to: '/#contact' },
];

export default function Navbar() {
  const { settings } = useSiteConfig();
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-50">
      <div
        className={`overflow-hidden border-b border-gold-line bg-surface/95 backdrop-blur transition-all duration-300 ${
          scrolled ? 'max-h-0 border-b-0 opacity-0' : 'max-h-12 opacity-100'
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2 text-xs sm:px-6">
          <p className="eyebrow hidden !text-[0.6rem] sm:block">{settings.tagline}</p>
          <div className="flex w-full items-center justify-center gap-5 text-muted-foreground sm:w-auto sm:justify-end">
            <a href={`tel:${settings.phoneTel}`} className="flex items-center gap-1.5 hover:text-primary">
              <Phone className="h-3.5 w-3.5 text-primary" />
              {settings.phoneDisplay}
            </a>
            <a href={`mailto:${settings.email}`} className="flex items-center gap-1.5 hover:text-primary">
              <Mail className="h-3.5 w-3.5 text-primary" />
              {settings.email}
            </a>
          </div>
        </div>
      </div>

      <div
        className={`border-b transition-colors duration-300 ${
          scrolled ? 'border-gold-line bg-background/95 backdrop-blur' : 'border-gold-line/30 bg-background/85 backdrop-blur-sm'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link to="/" aria-label="JOYFULL HITECH TRAVELS Home" onClick={() => setMobileOpen(false)}>
            <BrandLogo />
          </Link>

          <nav className="hidden items-center gap-7 lg:flex" aria-label="Main Navigation">
            {NAV_LINKS.map((item) =>
              item.to.startsWith('/#') ? (
                <a
                  key={item.label}
                  href={item.to}
                  className="nav-link text-sm text-foreground/90 transition-colors hover:text-primary"
                >
                  {item.label}
                </a>
              ) : (
                <NavLink
                  key={item.label}
                  to={item.to}
                  className={({ isActive }) =>
                    `nav-link text-sm transition-colors hover:text-primary ${
                      isActive ? 'text-primary font-medium' : 'text-foreground/90'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              )
            )}
          </nav>

          <div className="flex items-center gap-2.5">
            {isAuthenticated ? (
              <>
                <Link to="/dashboard" className="btn-outline-gold hidden sm:inline-flex !py-2">
                  <User className="h-3.5 w-3.5 text-primary" />
                  {user?.fullName?.split(' ')[0] || 'Dashboard'}
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="hidden rounded-full border border-border px-3 py-2 text-xs text-muted-foreground hover:border-primary hover:text-primary sm:inline-flex items-center gap-1"
                  title="Logout"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </>
            ) : (
              <Link to="/login" className="btn-outline-gold hidden sm:inline-flex !py-2">
                <User className="h-3.5 w-3.5" /> Login
              </Link>
            )}

            <Link to="/packages" className="btn-gold hidden sm:inline-flex">
              <Plane className="h-4 w-4" /> Book Holiday
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="rounded-md p-2 text-primary lg:hidden"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            >
              {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="border-t border-gold-line bg-surface px-4 py-4 lg:hidden">
            <div className="flex flex-col gap-3">
              {NAV_LINKS.map((item) =>
                item.to.startsWith('/#') ? (
                  <a
                    key={item.label}
                    href={item.to}
                    onClick={() => setMobileOpen(false)}
                    className="py-1.5 text-sm text-foreground/90 hover:text-primary"
                  >
                    {item.label}
                  </a>
                ) : (
                  <NavLink
                    key={item.label}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className="py-1.5 text-sm text-foreground/90 hover:text-primary"
                  >
                    {item.label}
                  </NavLink>
                )
              )}
              <div className="gold-hairline my-1" />
              {isAuthenticated ? (
                <div className="flex flex-col gap-2">
                  <Link to="/dashboard" onClick={() => setMobileOpen(false)} className="btn-gold w-full">
                    My Dashboard
                  </Link>
                  <button type="button" onClick={handleLogout} className="btn-outline-gold w-full">
                    Logout
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link to="/login" onClick={() => setMobileOpen(false)} className="btn-outline-gold w-full">
                    Login
                  </Link>
                  <Link to="/register" onClick={() => setMobileOpen(false)} className="btn-gold w-full">
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
