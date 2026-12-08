import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function SectionHeader({ label, title, gold, aside, link }) {
  return (
    <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        <p className="eyebrow flex items-center gap-3">
          <span className="ornament" />
          {label}
        </p>
        <h2 className="mt-3 text-3xl font-medium sm:text-4xl">
          {title} {gold && <span className="text-gold-gradient">{gold}</span>}
        </h2>
        <div className="gold-hairline mt-4 max-w-[14rem]" />
      </div>
      {(aside || link) && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center md:max-w-lg">
          {aside && <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">{aside}</p>}
          {link && (
            <Link to={link.to} className="btn-outline-gold shrink-0 self-start">
              {link.text} <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
