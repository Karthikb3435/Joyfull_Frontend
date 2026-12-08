import { ArrowRight, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { resolveImageUrl } from '../../utils/formatters';

export default function DestinationCard({ destination, index }) {
  return (
    <article className="group card-gold lux-sheen lux-lift relative aspect-[3/4.2] overflow-hidden">
      <img
        src={resolveImageUrl(destination.coverImage?.url)}
        alt={destination.coverImage?.alt || `${destination.name} scenery`}
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
      />
      <div className="absolute inset-0 bg-card-overlay" />

      <div className="absolute top-3 left-3 z-10 flex items-center gap-2">
        {typeof index === 'number' && (
          <span className="rounded-full bg-background/70 px-2.5 py-0.5 font-display text-[0.65rem] tracking-[0.2em] text-primary backdrop-blur-sm tabular-nums">
            {String(index + 1).padStart(2, '0')}
          </span>
        )}
        <span className="rounded-full border border-gold-line bg-background/70 px-2.5 py-0.5 text-[0.65rem] text-foreground/90 backdrop-blur-sm">
          {destination.isDomestic ? 'Domestic' : destination.country}
        </span>
      </div>

      <div className="absolute inset-x-0 bottom-0 p-4">
        <div className="flex items-center gap-1.5 text-[0.7rem] text-primary">
          <MapPin className="h-3 w-3" />
          <span>{destination.country}</span>
        </div>
        <h3 className="mt-1 font-sans text-lg font-semibold text-foreground">{destination.name}</h3>
        <p className="mt-1 line-clamp-2 text-xs leading-snug text-foreground/80">
          {destination.summary || destination.description}
        </p>
        <Link
          to={`/destinations/${destination.slug}`}
          className="btn-outline-gold mt-3 w-full !px-2.5 !py-1.5 !text-[0.72rem]"
        >
          Explore Destination <ArrowRight className="h-3 w-3" />
        </Link>
      </div>
    </article>
  );
}
