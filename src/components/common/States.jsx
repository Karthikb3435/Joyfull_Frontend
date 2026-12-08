import { AlertTriangle, Compass } from 'lucide-react';

export function LoadingGrid({ count = 4 }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="card-gold h-72 animate-pulse bg-surface/60" />
      ))}
    </div>
  );
}

export function EmptyState({ title = 'No items found', description = 'Try adjusting your filters or search query.', action }) {
  return (
    <div className="card-gold flex flex-col items-center justify-center p-10 text-center">
      <span className="icon-ring mb-4">
        <Compass className="h-6 w-6 text-primary" />
      </span>
      <h3 className="text-lg font-medium">{title}</h3>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({ message = 'Unable to load data.', onRetry }) {
  return (
    <div className="card-gold flex flex-col items-center justify-center border-destructive/40 p-8 text-center">
      <AlertTriangle className="mb-3 h-8 w-8 text-destructive" />
      <p className="text-sm text-foreground">{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn-outline-gold mt-4">
          Try Again
        </button>
      )}
    </div>
  );
}
