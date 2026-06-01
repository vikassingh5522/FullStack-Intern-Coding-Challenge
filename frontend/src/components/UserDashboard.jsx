import { useEffect, useMemo, useState } from 'react';
import { ArrowUpDown, CheckCircle2, MapPin, Search, Star, Store } from 'lucide-react';
import { api } from '../utils/api';
import {
  EmptyState,
  Notice,
  PageHeader,
  Panel,
  RawDataPanel,
  RatingStars,
  StatCard,
  TopBar,
  inputClass,
  inputWithIconClass,
} from './ui';

function SortHeader({ label, onClick, align = 'left' }) {
  return (
    <th className={`px-4 py-3 ${align === 'right' ? 'text-right' : 'text-left'}`}>
      <button
        type="button"
        onClick={onClick}
        className={`inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wide text-slate-500 transition hover:text-slate-900 ${
          align === 'right' ? 'justify-end' : ''
        }`}
      >
        {label}
        <ArrowUpDown className="h-3.5 w-3.5" />
      </button>
    </th>
  );
}

export default function UserDashboard({ user, onLogout, onChangePasswordClick }) {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({ name: '', address: '', sortField: 'name', sortOrder: 'ASC' });
  const [savedStoreId, setSavedStoreId] = useState(null);

  useEffect(() => {
    let cancelled = false;
    async function loadStores() {
      setLoading(true);
      setError('');
      try {
        const rows = await api.getUserStores(filters);
        if (!cancelled) setStores(rows);
      } catch (err) {
        if (!cancelled) setError(err.message || 'Failed to load stores');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadStores();
    return () => {
      cancelled = true;
    };
  }, [filters]);

  const summary = useMemo(() => {
    const rated = stores.filter((store) => Number(store.user_rating) > 0).length;
    const average = stores.length
      ? stores.reduce((total, store) => total + Number(store.overall_rating || 0), 0) / stores.length
      : 0;
    return { rated, average: average.toFixed(2) };
  }, [stores]);

  const toggleSort = (field) => {
    setFilters((current) => ({
      ...current,
      sortField: field,
      sortOrder: current.sortField === field && current.sortOrder === 'ASC' ? 'DESC' : 'ASC',
    }));
  };

  const submitRating = async (storeId, rating) => {
    try {
      await api.submitRating(storeId, rating);
      setSavedStoreId(storeId);
      const rows = await api.getUserStores(filters);
      setStores(rows);
      window.setTimeout(() => setSavedStoreId(null), 1200);
    } catch (err) {
      setError(err.message || 'Failed to submit rating');
    }
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <TopBar
        icon={Store}
        title="Store Ratings"
        subtitle="Customer workspace"
        user={user}
        roleLabel="Normal User"
        onLogout={onLogout}
        onChangePasswordClick={onChangePasswordClick}
      />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <PageHeader
          eyebrow="Browse and rate"
          title="Store directory"
          description="Search registered stores, compare community averages, and submit or update your own rating."
        />

        <div className="mb-6 grid gap-4 md:grid-cols-3">
          <StatCard icon={Store} label="Visible stores" value={stores.length} tone="emerald" />
          <StatCard icon={CheckCircle2} label="Rated by you" value={summary.rated} tone="blue" />
          <StatCard icon={Star} label="Average community score" value={summary.average} tone="amber" />
        </div>

        <Panel title="Available stores" subtitle="Ratings are saved immediately when you choose a star.">
          <div className="border-b border-slate-200 p-4">
            <div className="grid gap-3 md:grid-cols-[1fr_1fr_180px]">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  className={inputWithIconClass}
                  placeholder="Search store name"
                  value={filters.name}
                  onChange={(event) => setFilters({ ...filters, name: event.target.value })}
                />
              </div>
              <div className="relative">
                <MapPin className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  className={inputWithIconClass}
                  placeholder="Search address"
                  value={filters.address}
                  onChange={(event) => setFilters({ ...filters, address: event.target.value })}
                />
              </div>
              <select className={inputClass} value={`${filters.sortField}:${filters.sortOrder}`} onChange={(event) => {
                const [sortField, sortOrder] = event.target.value.split(':');
                setFilters({ ...filters, sortField, sortOrder });
              }}>
                <option value="name:ASC">Name A-Z</option>
                <option value="name:DESC">Name Z-A</option>
                <option value="overall_rating:DESC">Top rated</option>
                <option value="user_rating:DESC">My rating</option>
              </select>
            </div>
          </div>

          {error ? <div className="p-4"><Notice>{error}</Notice></div> : null}
          {loading ? <div className="p-10 text-center text-sm font-semibold text-slate-500">Loading stores...</div> : null}

          {!loading ? (
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50">
                  <tr>
                    <SortHeader label="Store" onClick={() => toggleSort('name')} />
                    <SortHeader label="Address" onClick={() => toggleSort('address')} />
                    <SortHeader label="Community" align="right" onClick={() => toggleSort('overall_rating')} />
                    <SortHeader label="Your rating" align="right" onClick={() => toggleSort('user_rating')} />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {stores.length === 0 ? (
                    <tr><td colSpan="4"><EmptyState title="No stores found" description="Try another search or wait for an admin to add stores." /></td></tr>
                  ) : (
                    stores.map((store) => (
                      <tr key={store.id} className="transition hover:bg-slate-50">
                        <td className="px-4 py-4">
                          <p className="font-bold text-slate-950">{store.name}</p>
                          <p className="mt-1 text-xs text-slate-500">{store.email}</p>
                        </td>
                        <td className="min-w-72 px-4 py-4 text-slate-600">
                          <span>{store.address}</span>
                        </td>
                        <td className="px-4 py-4 text-right">
                          <span className="inline-flex items-center gap-2 rounded-md bg-amber-50 px-2.5 py-1 font-bold text-amber-700 ring-1 ring-amber-200">
                            <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                            {Number(store.overall_rating) > 0 ? store.overall_rating : '0.00'}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-right">
                          <div className="flex flex-col items-end gap-1.5">
                            <RatingStars value={store.user_rating} onRate={(score) => submitRating(store.id, score)} />
                            <span className={`text-xs font-bold ${savedStoreId === store.id ? 'text-emerald-700' : 'text-slate-500'}`}>
                              {savedStoreId === store.id ? 'Saved' : Number(store.user_rating) > 0 ? `Your score: ${store.user_rating}` : 'Not rated'}
                            </span>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          ) : null}
        </Panel>

        <RawDataPanel
          title="Raw stores data"
          data={{
            filters,
            summary,
            stores,
          }}
        />
      </main>
    </div>
  );
}
