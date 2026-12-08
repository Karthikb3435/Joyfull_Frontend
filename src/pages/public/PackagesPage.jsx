import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, Search } from 'lucide-react';
import api from '../../services/api';
import SeoHead from '../../components/common/SeoHead';
import SectionHeader from '../../components/common/SectionHeader';
import PackageCard from '../../components/packages/PackageCard';
import { EmptyState, ErrorState, LoadingGrid } from '../../components/common/States';

const CATEGORIES = [
  'Domestic Tours',
  'International Tours',
  'Family Packages',
  'Honeymoon Packages',
  'Adventure Tours',
  'Group Tours',
  'Weekend Getaways',
  'Customized Tours',
  'Religious & Pilgrimage Tours',
];

export default function PackagesPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [packages, setPackages] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
  const category = searchParams.get('category') || '';
  const destination = searchParams.get('destination') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const maxDays = searchParams.get('maxDays') || '';
  const sort = searchParams.get('sort') || 'featured';
  const discounted = searchParams.get('discounted') || '';
  const page = Number(searchParams.get('page') || 1);

  useEffect(() => {
    api.get('/destinations?limit=50').then((res) => setDestinations(res.data?.data || [])).catch(() => {});
  }, []);

  const fetchPackages = async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({ page: String(page), limit: '9' });
      if (searchParams.get('search')) params.set('search', searchParams.get('search'));
      if (category) params.set('category', category);
      if (destination) params.set('destination', destination);
      if (maxPrice) params.set('maxPrice', maxPrice);
      if (maxDays) params.set('maxDays', maxDays);
      if (discounted === 'true') params.set('discounted', 'true');
      if (sort !== 'featured') params.set('sort', sort);

      const res = await api.get(`/packages?${params.toString()}`);
      setPackages(res.data?.data || []);
      setMeta(res.data?.meta || { total: 0, page: 1, totalPages: 1 });
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to load holiday packages.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPackages();
  }, [searchParams]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.delete('page');
    setSearchParams(next);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateParam('search', searchInput.trim());
  };

  const resetAll = () => {
    setSearchInput('');
    setSearchParams({});
  };

  return (
    <>
      <SeoHead
        title="Holiday Packages"
        description="Search and filter domestic, international, family, honeymoon, adventure, and Haj & Umrah tour packages."
        canonicalPath="/packages"
      />

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <SectionHeader
          label="Curated Journeys"
          title="Holiday"
          gold="Packages"
          aside="Filter by destination, travel style, budget, or trip duration."
        />

        <div className="grid gap-6 lg:grid-cols-[270px_1fr]">
          {/* Filter Sidebar */}
          <aside className="card-gold h-fit space-y-5 p-5">
            <div className="flex items-center justify-between border-b border-gold-line pb-3">
              <span className="flex items-center gap-2 text-sm font-semibold">
                <Filter className="h-4 w-4 text-primary" /> Filters
              </span>
              <button type="button" onClick={resetAll} className="text-xs text-primary hover:underline">
                Reset
              </button>
            </div>

            <div>
              <label className="mb-1.5 block text-xs text-muted-foreground">Category</label>
              <select
                className="input-gold"
                value={category}
                onChange={(e) => updateParam('category', e.target.value)}
              >
                <option value="">All Categories</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs text-muted-foreground">Destination</label>
              <select
                className="input-gold"
                value={destination}
                onChange={(e) => updateParam('destination', e.target.value)}
              >
                <option value="">All Destinations</option>
                {destinations.map((d) => (
                  <option key={d._id} value={d.slug}>{d.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs text-muted-foreground">Max Budget (INR)</label>
              <select
                className="input-gold"
                value={maxPrice}
                onChange={(e) => updateParam('maxPrice', e.target.value)}
              >
                <option value="">Any Budget</option>
                <option value="20000">Up to INR 20,000</option>
                <option value="40000">Up to INR 40,000</option>
                <option value="75000">Up to INR 75,000</option>
                <option value="125000">Up to INR 1,25,000</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs text-muted-foreground">Max Duration</label>
              <select
                className="input-gold"
                value={maxDays}
                onChange={(e) => updateParam('maxDays', e.target.value)}
              >
                <option value="">Any Duration</option>
                <option value="4">Up to 4 Days</option>
                <option value="6">Up to 6 Days</option>
                <option value="10">Up to 10 Days</option>
                <option value="15">Up to 15 Days</option>
              </select>
            </div>

            <label className="flex cursor-pointer items-center gap-2 text-xs">
              <input
                type="checkbox"
                checked={discounted === 'true'}
                onChange={(e) => updateParam('discounted', e.target.checked ? 'true' : '')}
                className="accent-primary"
              />
              <span>Special Offers & Discounts Only</span>
            </label>
          </aside>

          {/* Main Grid */}
          <div>
            <div className="card-gold mb-6 flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
              <form onSubmit={handleSearchSubmit} className="flex flex-1 gap-2">
                <div className="relative flex-1">
                  <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-primary" />
                  <input
                    type="text"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder="Search packages by name, code, or destination..."
                    className="input-gold pl-10"
                  />
                </div>
                <button type="submit" className="btn-gold">Search</button>
              </form>

              <select
                value={sort}
                onChange={(e) => updateParam('sort', e.target.value)}
                className="input-gold !w-auto min-w-[170px]"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="duration_asc">Duration: Shortest</option>
                <option value="rating_desc">Highest Rated</option>
              </select>
            </div>

            {loading ? (
              <LoadingGrid count={6} />
            ) : error ? (
              <ErrorState message={error} onRetry={fetchPackages} />
            ) : packages.length === 0 ? (
              <EmptyState
                title="No packages matched your filters"
                description="Try expanding your budget or clearing filters to see all available tours."
                action={<button type="button" onClick={resetAll} className="btn-outline-gold">Reset All Filters</button>}
              />
            ) : (
              <>
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {packages.map((pkg) => (
                    <PackageCard key={pkg._id} pkg={pkg} />
                  ))}
                </div>

                {meta.totalPages > 1 && (
                  <div className="mt-8 flex items-center justify-center gap-2">
                    <button
                      type="button"
                      disabled={page <= 1}
                      onClick={() => updateParam('page', String(page - 1))}
                      className="btn-outline-gold !py-1.5 disabled:opacity-40"
                    >
                      Previous
                    </button>
                    <span className="px-3 text-xs text-muted-foreground">
                      Page {meta.page} of {meta.totalPages}
                    </span>
                    <button
                      type="button"
                      disabled={page >= meta.totalPages}
                      onClick={() => updateParam('page', String(page + 1))}
                      className="btn-outline-gold !py-1.5 disabled:opacity-40"
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
