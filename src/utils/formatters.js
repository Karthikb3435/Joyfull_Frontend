export function formatCurrency(amount, currency = 'INR') {
  if (amount === null || amount === undefined || Number.isNaN(Number(amount))) return '—';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(Number(amount));
}

export function formatDate(value) {
  if (!value) return 'Flexible Dates';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function getStatusBadgeClass(status) {
  switch (status) {
    case 'Confirmed':
    case 'Paid':
    case 'Completed':
      return 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300';
    case 'Pending':
    case 'Enquiry Received':
    case 'Awaiting Payment':
    case 'In Progress':
      return 'border-amber-500/40 bg-amber-500/10 text-amber-300';
    case 'Cancellation Requested':
    case 'Partially Refunded':
      return 'border-orange-500/40 bg-orange-500/10 text-orange-300';
    case 'Cancelled':
    case 'Failed':
    case 'Refunded':
      return 'border-rose-500/40 bg-rose-500/10 text-rose-300';
    default:
      return 'border-gold-line bg-surface text-foreground';
  }
}

export function resolveImageUrl(url, fallback = '/images/destinations/hero.jpg') {
  if (!url) return fallback;
  return url;
}
