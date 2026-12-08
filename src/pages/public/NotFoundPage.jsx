import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import SeoHead from '../../components/common/SeoHead';

export default function NotFoundPage() {
  return (
    <section className="mx-auto flex min-h-[65vh] max-w-xl flex-col items-center justify-center px-4 text-center">
      <SeoHead title="Page Not Found" />
      <span className="icon-ring mb-5 !h-16 !w-16">
        <Compass className="h-8 w-8 text-primary" />
      </span>
      <p className="eyebrow">404 Error</p>
      <h1 className="mt-2 text-4xl font-semibold">Route Off The Map</h1>
      <p className="mt-3 text-sm text-muted-foreground">
        The page you are looking for could not be found. Explore our curated destinations and holiday packages instead.
      </p>
      <div className="mt-6 flex gap-3">
        <Link to="/" className="btn-gold">Back to Home</Link>
        <Link to="/packages" className="btn-outline-gold">View Packages</Link>
      </div>
    </section>
  );
}
