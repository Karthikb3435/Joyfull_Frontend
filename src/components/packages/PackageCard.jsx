import { ArrowRight, Clock, MapPin, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatCurrency, resolveImageUrl } from '../../utils/formatters';

export default function PackageCard({ pkg }) {
  const hasDiscount = pkg.discountedPrice !== null && pkg.discountedPrice !== undefined && pkg.discountedPrice < pkg.price;
  const displayPrice = hasDiscount ? pkg.discountedPrice : pkg.price;
  const discountPercent = hasDiscount ? Math.round(((pkg.price - pkg.discountedPrice) / pkg.price) * 100) : 0;

  return (
    <article className="group card-gold lux-sheen lux-lift flex flex-col overflow-hidden">
      <div className="relative aspect-[16/11] overflow-hidden">
        <img
          src={resolveImageUrl(pkg.coverImage?.url)}
          alt={pkg.coverImage?.alt || pkg.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-transparent to-transparent" />

        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span className="rounded-full border border-gold-line bg-background/80 px-2.5 py-0.5 text-[0.65rem] font-medium text-primary backdrop-blur-sm">
            {pkg.category}
          </span>
          {hasDiscount && (
            <span className="rounded-full bg-primary px-2.5 py-0.5 text-[0.65rem] font-semibold text-primary-foreground">
              {discountPercent}% OFF
            </span>
          )}
        </div>

        <div className="absolute right-3 bottom-3 left-3 flex items-center justify-between text-xs text-foreground/90">
          <span className="flex items-center gap-1 rounded-full bg-background/70 px-2.5 py-1 backdrop-blur-sm">
            <Clock className="h-3.5 w-3.5 text-primary" />
            {pkg.durationDays}D / {pkg.durationNights}N
          </span>
          {pkg.reviewCount > 0 && (
            <span className="flex items-center gap-1 rounded-full bg-background/70 px-2.5 py-1 backdrop-blur-sm">
              <Star className="h-3.5 w-3.5 fill-primary text-primary" />
              {pkg.averageRating} ({pkg.reviewCount})
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        {pkg.destination?.name && (
          <p className="flex items-center gap-1 text-xs text-primary">
            <MapPin className="h-3.5 w-3.5" />
            {pkg.destination.name}, {pkg.destination.country}
          </p>
        )}
        <h3 className="mt-1.5 font-sans text-base font-semibold text-foreground line-clamp-2">{pkg.title}</h3>
        <p className="mt-2 line-clamp-2 flex-1 text-xs leading-relaxed text-muted-foreground">{pkg.summary}</p>

        <div className="mt-4 flex items-end justify-between border-t border-gold-line/40 pt-4">
          <div>
            <p className="text-[0.68rem] uppercase tracking-wider text-muted-foreground">
              Starting {pkg.pricingType === 'per_couple' ? 'per couple' : 'per person'}
            </p>
            <div className="flex items-baseline gap-2">
              <span className="font-display text-xl font-semibold text-primary">{formatCurrency(displayPrice)}</span>
              {hasDiscount && (
                <span className="text-xs text-muted-foreground line-through">{formatCurrency(pkg.price)}</span>
              )}
            </div>
          </div>
          <Link to={`/packages/${pkg.slug}`} className="btn-gold !px-3.5 !py-2 !text-xs">
            View Details <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
