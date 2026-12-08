import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import api from '../../services/api';
import SeoHead from '../../components/common/SeoHead';
import SectionHeader from '../../components/common/SectionHeader';
import DestinationCard from '../../components/destinations/DestinationCard';
import { EmptyState, ErrorState, LoadingGrid } from '../../components/common/States';

export default function DestinationsPage() {
  const [destinations, setDestinations] = useState([]);
  const [countries, setCountries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [filters, setFilters] = useState({
    search: '',
    domestic: 'all',
    country: '',
  });

  const fetchDestinations = async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({ limit: '50' });
      if (filters.search.trim()) params.set('search', filters.search.trim());
      if (filters.domestic === 'domestic') params.set('domestic', 'true');
      if (filters.domestic === 'international') params.set('domestic', 'false');
      if (filters.country) params.set('country', filters.country);

      const res = await api.get(`/destinations?${params.toString()}`);
      setDestinations(res.data?.data || []);
      if (res.data?.meta?.countries) {
        setCountries(res.data.meta.countries);
      }
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to load destinations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDestinations();
  }, [filters.domestic, filters.country]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchDestinations();
  };

  return (
    <>
      <SeoHead
        title="Destinations"
        description="Explore curated domestic and international travel destinations with JOYFULL HITECH TRAVELS."
        canonicalPath="/destinations"
      />

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <SectionHeader
          label="Explore The World"
          title="Curated Travel"
          gold="Destinations"
          aside="Filter by region, country, or search for your next dream destination."
        />

        <div className="card-gold mb-8 flex flex-col gap-4 p-4 lg:flex-row lg:items-center lg:justify-between">
          <form onSubmit={handleSearchSubmit} className="flex flex-1 gap-2">
            <div className="relative flex-1">
              <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-primary" />
              <input
                type="text"
                value={filters.search}
                onChange={(e) => setFilters((p) => ({ ...p, search: e.target.value }))}
                placeholder="Search destination (e.g., Kashmir, Dubai, Maldives)..."
                className="input-gold pl-10"
              />
            </div>
            <button type="submit" className="btn-gold">Search</button>
          </form>

          <div className="flex flex-wrap items-center gap-2">
            {[
              { key: 'all', label: 'All' },
              { key: 'domestic', label: 'Domestic (India)' },
              { key: 'international', label: 'International' },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilters((p) => ({ ...p, domestic: tab.key }))}
                className={`rounded-full px-4 py-1.5 text-xs font-medium ${
                  filters.domestic === tab.key
                    ? 'bg-primary text-primary-foreground'
                    : 'border border-gold-line bg-surface text-foreground/85 hover:border-primary'
                }`}
              >
                {tab.label}
              </button>
            ))}

            <select
              value={filters.country}
              onChange={(e) => setFilters((p) => ({ ...p, country: e.target.value }))}
              className="input-gold !w-auto min-w-[160px]"
            >
              <option value="">All Countries</option>
              {countries.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <LoadingGrid count={8} />
        ) : error ? (
          <ErrorState message={error} onRetry={fetchDestinations} />
        ) : destinations.length === 0 ? (
          <EmptyState
            title="No matching destinations"
            description="Try clearing your country or keyword filters."
            action={
              <button
                type="button"
                onClick={() => setFilters({ search: '', domestic: 'all', country: '' })}
                className="btn-outline-gold"
              >
                Reset Filters
              </button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {destinations.map((dest, idx) => (
              <DestinationCard key={dest._id} destination={dest} index={idx} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
