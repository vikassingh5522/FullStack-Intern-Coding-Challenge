import { useEffect, useMemo, useState } from 'react';
import { ArrowUpDown, Calendar, Mail, MapPin, Star, Store, Users } from 'lucide-react';
import { api } from '../utils/api';
import { EmptyState, Notice, PageHeader, Panel, RatingStars, RawDataPanel, StatCard, TopBar } from './ui';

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

function formatDate(value) {
  if (!value) return '-';
  return new Date(value).toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function StoreOwnerDashboard({ user, onLogout, onChangePasswordClick }) {
  const [dashboardData, setDashboardData] = useState({ averageRating: 0, ratings: [] });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [sortConfig, setSortConfig] = useState({ sortField: 'created_at', sortOrder: 'DESC' });

  useEffect(() => {
    let cancelled = false;
    async function loadDashboard() {
      setLoading(true);
      setError('');
      try {
        const data = await api.getStoreOwnerDashboard(sortConfig);
        if (!cancelled) setDashboardData(data);
      } catch (err) {
        if (!cancelled) setError(err.message || 'Failed to fetch dashboard data');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadDashboard();
    return () => {
      cancelled = true;
    };
  }, [sortConfig]);

  const distribution = useMemo(() => {
    const counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    dashboardData.ratings.forEach((rating) => {
      counts[rating.rating] = (counts[rating.rating] || 0) + 1;
    });
    return counts;
  }, [dashboardData.ratings]);

  const toggleSort = (field) => {
    setSortConfig((current) => ({
      sortField: field,
      sortOrder: current.sortField === field && current.sortOrder === 'ASC' ? 'DESC' : 'ASC',
    }));
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <TopBar
        icon={Store}
        title="Store Owner Portal"
        subtitle="Feedback dashboard"
        user={user}
        roleLabel="Store Owner"
        onLogout={onLogout}
        onChangePasswordClick={onChangePasswordClick}
      />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <PageHeader
          eyebrow="Store performance"
          title={user?.name || 'Store dashboard'}
          description="Review your store average rating and the customers who submitted feedback."
        />

        <div className="mb-6 grid gap-4 lg:grid-cols-[1fr_1fr_1.5fr]">
          <StatCard icon={Star} label="Average rating" value={Number(dashboardData.averageRating || 0).toFixed(2)} hint="Out of 5" tone="amber" />
          <StatCard icon={Users} label="Total reviews" value={dashboardData.ratings.length} tone="blue" />
          <Panel title="Rating distribution" className="min-h-full">
            <div className="space-y-2 p-4">
              {[5, 4, 3, 2, 1].map((score) => {
                const count = distribution[score] || 0;
                const total = dashboardData.ratings.length || 1;
                const width = `${Math.round((count / total) * 100)}%`;
                return (
                  <div key={score} className="grid grid-cols-[44px_1fr_28px] items-center gap-3 text-xs font-bold text-slate-600">
                    <span>{score} star</span>
                    <div className="h-2 rounded-full bg-slate-100">
                      <div className="h-2 rounded-full bg-amber-400" style={{ width }} />
                    </div>
                    <span className="text-right">{count}</span>
                  </div>
                );
              })}
            </div>
          </Panel>
        </div>

        <Panel title="Customer feedback ledger" subtitle="Click column headers to change sorting.">
          {error ? <div className="p-4"><Notice>{error}</Notice></div> : null}
          {loading ? <div className="p-10 text-center text-sm font-semibold text-slate-500">Loading ratings...</div> : null}
          {!loading ? (
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50">
                  <tr>
                    <SortHeader label="Customer" onClick={() => toggleSort('name')} />
                    <SortHeader label="Email" onClick={() => toggleSort('email')} />
                    <SortHeader label="Address" onClick={() => toggleSort('address')} />
                    <SortHeader label="Rating" align="right" onClick={() => toggleSort('rating')} />
                    <SortHeader label="Submitted" align="right" onClick={() => toggleSort('created_at')} />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {dashboardData.ratings.length === 0 ? (
                    <tr><td colSpan="5"><EmptyState title="No ratings yet" description="Ratings will appear here after customers review your store." /></td></tr>
                  ) : (
                    dashboardData.ratings.map((rating, index) => (
                      <tr key={`${rating.email}-${index}`} className="transition hover:bg-slate-50">
                        <td className="px-4 py-4 font-bold text-slate-950">
                          <span className="inline-flex items-center gap-2">
                            <Users className="h-4 w-4 text-slate-400" />
                            {rating.name}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-slate-600">
                          <span className="inline-flex items-center gap-2">
                            <Mail className="h-4 w-4 text-slate-400" />
                            {rating.email}
                          </span>
                        </td>
                        <td className="min-w-72 px-4 py-4 text-slate-600">
                          <span className="inline-flex items-start gap-2">
                            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                            <span>{rating.address}</span>
                          </span>
                        </td>
                        <td className="px-4 py-4 text-right">
                          <RatingStars value={rating.rating} />
                        </td>
                        <td className="px-4 py-4 text-right text-xs font-semibold text-slate-500">
                          <span className="inline-flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-slate-400" />
                            {formatDate(rating.created_at)}
                          </span>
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
          title="Raw owner dashboard data"
          data={{
            sortConfig,
            averageRating: dashboardData.averageRating,
            ratings: dashboardData.ratings,
            distribution,
          }}
        />
      </main>
    </div>
  );
}
