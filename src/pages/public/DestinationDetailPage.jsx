import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Calendar, Globe2, MapPin, MessageCircle, Sparkles } from 'lucide-react';
import api from '../../services/api';
import { useSiteConfig } from '../../context/SiteConfigContext';
import SeoHead from '../../components/common/SeoHead';
import SectionHeader from '../../components/common/SectionHeader';
import PackageCard from '../../components/packages/PackageCard';
import DestinationCard from '../../components/destinations/DestinationCard';
import { EmptyState, ErrorState } from '../../components/common/States';
import { resolveImageUrl } from '../../utils/formatters';

export default function DestinationDetailPage() {
  const { slug } = useParams();
  const { getWhatsAppUrl } = useSiteConfig();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    api
      .get(`/destinations/${slug}`)
      .then((res) => {
        if (active) setData(res.data?.data);
      })
      .catch((err) => {
        if (active) setError(err?.response?.data?.message || 'Destination not found.');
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

  if (error || !data?.destination) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20">
        <ErrorState message={error || 'Destination not found'} />
      </div>
    );
  }

  const { destination, packages = [], relatedDestinations = [] } = data;

  return (
    <>
      <SeoHead
        title={destination.seo?.metaTitle || destination.name}
        description={destination.seo?.metaDescription || destination.summary || destination.description}
        canonicalPath={`/destinations/${destination.slug}`}
      />

      <section className="relative min-h-[400px] overflow-hidden border-b border-gold-line">
        <img
          src={resolveImageUrl(destination.coverImage?.url)}
          alt={destination.name}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-hero-overlay" />
        <div className="relative mx-auto flex min-h-[400px] max-w-7xl flex-col justify-end px-4 py-12 sm:px-6">
          <div className="flex items-center gap-2 text-xs text-primary">
            <MapPin className="h-4 w-4" />
            <span>{destination.city ? `${destination.city}, ` : ''}{destination.country}</span>
          </div>
          <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">{destination.name}</h1>
          <p className="mt-3 max-w-2xl text-sm text-foreground/90 sm:text-base">{destination.summary}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href={getWhatsAppUrl(`Hello JOYFULL HITECH TRAVELS, I would like to enquire about ${destination.name} tour packages.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gold"
            >
              <MessageCircle className="h-4 w-4" /> Enquire on WhatsApp
            </a>
            <Link to={`/packages?destination=${destination.slug}`} className="btn-outline-gold">
              Browse {destination.name} Packages
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
          <div className="space-y-8">
            <div className="card-gold p-6 sm:p-8">
              <p className="eyebrow">Destination Overview</p>
              <h2 className="mt-2 text-2xl font-medium">About {destination.name}</h2>
              <p className="mt-4 text-sm leading-relaxed text-foreground/90 sm:text-base">{destination.description}</p>
            </div>

            {destination.attractions?.length > 0 && (
              <div className="card-gold p-6 sm:p-8">
                <p className="eyebrow">Highlights</p>
                <h2 className="mt-2 text-2xl font-medium">Popular Attractions</h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {destination.attractions.map((attr) => (
                    <div key={attr} className="flex items-center gap-2.5 rounded-lg border border-gold-line/40 bg-surface/60 px-4 py-3 text-sm">
                      <Sparkles className="h-4 w-4 shrink-0 text-primary" />
                      <span>{attr}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {destination.gallery?.length > 1 && (
              <div>
                <h3 className="mb-4 text-xl font-medium">Destination Gallery</h3>
                <div className="grid gap-3 sm:grid-cols-3">
                  {destination.gallery.map((img, i) => (
                    <img
                      key={i}
                      src={img.url}
                      alt={img.alt || destination.name}
                      className="h-48 w-full rounded-lg border border-gold-line object-cover"
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          <aside className="space-y-5">
            <div className="card-gold space-y-4 p-6">
              <p className="eyebrow">Travel Information</p>
              <div className="space-y-3 text-sm">
                <div className="flex items-start gap-3">
                  <Calendar className="mt-0.5 h-4 w-4 text-primary" />
                  <div>
                    <p className="text-xs text-muted-foreground">Best Time to Visit</p>
                    <p className="font-medium">{destination.bestTimeToVisit}</p>
                  </div>
                </div>
                {destination.travelInfo?.idealDuration && (
                  <div className="flex items-start gap-3">
                    <Globe2 className="mt-0.5 h-4 w-4 text-primary" />
                    <div>
                      <p className="text-xs text-muted-foreground">Ideal Duration</p>
                      <p className="font-medium">{destination.travelInfo.idealDuration}</p>
                    </div>
                  </div>
                )}
                {destination.travelInfo?.currency && (
                  <div>
                    <p className="text-xs text-muted-foreground">Currency</p>
                    <p className="font-medium">{destination.travelInfo.currency}</p>
                  </div>
                )}
                {destination.travelInfo?.visaInfo && (
                  <div>
                    <p className="text-xs text-muted-foreground">Visa / Entry Notes</p>
                    <p className="text-xs leading-relaxed text-foreground/90">{destination.travelInfo.visaInfo}</p>
                  </div>
                )}
              </div>
              <Link to="/#contact" className="btn-gold w-full">
                Request Custom Quote
              </Link>
            </div>
          </aside>
        </div>

        {/* Available Packages */}
        <div className="mt-16">
          <SectionHeader
            label="Holiday Packages"
            title="Available"
            gold={`${destination.name} Packages`}
          />
          {packages.length === 0 ? (
            <EmptyState
              title="Custom Packages Available"
              description={`Contact us for a tailored ${destination.name} itinerary built around your dates and budget.`}
            />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {packages.map((pkg) => (
                <PackageCard key={pkg._id} pkg={pkg} />
              ))}
            </div>
          )}
        </div>

        {/* Related Destinations */}
        {relatedDestinations.length > 0 && (
          <div className="mt-16">
            <SectionHeader label="Keep Exploring" title="Related" gold="Destinations" />
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {relatedDestinations.map((dest) => (
                <DestinationCard key={dest._id} destination={dest} />
              ))}
            </div>
          </div>
        )}
      </section>
    </>
  );
}
