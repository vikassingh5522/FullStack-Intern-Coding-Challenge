import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { 
  Store, Star, Users, ArrowUpDown, Key, LogOut, 
  MapPin, Mail, Calendar, Info, Smile, CheckCircle 
} from 'lucide-react';

export default function StoreOwnerDashboard({ user, onLogout, onChangePasswordClick }) {
  const [dashboardData, setDashboardData] = useState({ averageRating: 0, ratings: [] });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Sort states
  const [sortConfig, setSortConfig] = useState({
    sortField: 'created_at',
    sortOrder: 'DESC'
  });

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const data = await api.getStoreOwnerDashboard(sortConfig);
      setDashboardData(data);
    } catch (err) {
      setError(err.message || 'Failed to fetch dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [sortConfig]);

  const handleSort = (field) => {
    const isAsc = sortConfig.sortField === field && sortConfig.sortOrder === 'ASC';
    setSortConfig({
      sortField: field,
      sortOrder: isAsc ? 'DESC' : 'ASC'
    });
  };

  const formatDate = (dateString) => {
    const d = new Date(dateString);
    return d.toLocaleDateString(undefined, { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Helper for generating full/empty stars dynamically
  const renderStars = (rating) => {
    return (
      <div className="flex gap-0.5 justify-center">
        {[1, 2, 3, 4, 5].map((val) => (
          <Star
            key={val}
            className={`w-5 h-5 ${rating >= val ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200'}`}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Navbar */}
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-lg bg-primary-600 flex items-center justify-center text-white shadow-md">
                <Store className="w-5 h-5" />
              </div>
              <span className="text-xl font-bold text-gray-900 tracking-tight">Store Portal</span>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="hidden md:flex flex-col items-end">
                <span className="text-sm font-semibold text-gray-800">{user.name}</span>
                <span className="text-xs text-gray-400">Store Partner</span>
              </div>
              
              <button
                onClick={onChangePasswordClick}
                className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
              >
                <Key className="w-4 h-4" />
                Change Password
              </button>

              <button
                onClick={onLogout}
                className="flex items-center gap-1.5 px-3 py-1.5 text-white bg-red-600 rounded-lg text-sm font-medium hover:bg-red-700 transition-colors shadow-sm"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Store Title section */}
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">{user.name}</h1>
          <p className="text-sm text-gray-500 mt-1 flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-gray-400" /> {user.address}
          </p>
        </div>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Average Rating Hero Card */}
          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex flex-col items-center justify-center text-center relative overflow-hidden md:col-span-1">
            <div className="absolute top-0 right-0 p-3 text-gray-150 select-none">
              <Star className="w-24 h-24 stroke-1 fill-gray-50" />
            </div>
            
            <span className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1.5 block">Store Score</span>
            <div className="text-5xl font-black text-gray-950 flex items-baseline gap-1">
              {dashboardData.averageRating > 0 ? dashboardData.averageRating : '0.0'}
              <span className="text-sm font-semibold text-gray-400">/ 5</span>
            </div>
            <div className="mt-2.5">
              {renderStars(Math.round(dashboardData.averageRating))}
            </div>
            <p className="text-xs text-gray-400 mt-3 font-medium">Average score based on customer ratings</p>
          </div>

          {/* Customer Reviews Count Card */}
          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex flex-col justify-center md:col-span-2">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center flex-shrink-0">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <span className="text-sm text-gray-500 font-medium">Total Reviews Submitted</span>
                <h3 className="text-4xl font-extrabold text-gray-900 mt-0.5">{dashboardData.ratings.length}</h3>
              </div>
            </div>
            
            <hr className="my-4 border-gray-150" />
            
            <p className="text-xs text-gray-500 font-medium leading-relaxed">
              Customer reviews offer insights into your store's quality of service. Encourage customers to submit reviews to increase database score and community reach.
            </p>
          </div>
        </div>

        {/* Ratings Table */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-150 bg-gray-50">
            <h3 className="font-bold text-gray-900 text-base">Customer Feedback Ledger</h3>
          </div>

          <div className="overflow-x-auto">
            {loading ? (
              <div className="flex items-center justify-center p-12">
                <svg className="animate-spin h-8 w-8 text-primary-600" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
              </div>
            ) : error ? (
              <div className="p-8 text-center text-red-600 text-sm font-semibold">{error}</div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-500 uppercase tracking-wider select-none">
                    <th onClick={() => handleSort('name')} className="px-6 py-4 cursor-pointer hover:bg-gray-100">
                      <div className="flex items-center gap-1">Customer <ArrowUpDown className="w-3.5 h-3.5" /></div>
                    </th>
                    <th onClick={() => handleSort('email')} className="px-6 py-4 cursor-pointer hover:bg-gray-100">
                      <div className="flex items-center gap-1">Email <ArrowUpDown className="w-3.5 h-3.5" /></div>
                    </th>
                    <th onClick={() => handleSort('address')} className="px-6 py-4 cursor-pointer hover:bg-gray-100">
                      <div className="flex items-center gap-1">Customer Address <ArrowUpDown className="w-3.5 h-3.5" /></div>
                    </th>
                    <th onClick={() => handleSort('rating')} className="px-6 py-4 cursor-pointer hover:bg-gray-100 text-center w-36">
                      <div className="flex items-center gap-1 justify-center">Rating Score <ArrowUpDown className="w-3.5 h-3.5" /></div>
                    </th>
                    <th onClick={() => handleSort('created_at')} className="px-6 py-4 cursor-pointer hover:bg-gray-100 text-right w-44">
                      <div className="flex items-center gap-1 justify-end">Date Submitted <ArrowUpDown className="w-3.5 h-3.5" /></div>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-150 text-sm text-gray-700">
                  {dashboardData.ratings.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="px-6 py-12 text-center text-gray-500">No ratings have been submitted for your store yet.</td>
                    </tr>
                  ) : (
                    dashboardData.ratings.map((r, i) => (
                      <tr key={i} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 font-bold text-gray-900">{r.name}</td>
                        <td className="px-6 py-4 text-gray-600">{r.email}</td>
                        <td className="px-6 py-4 text-gray-500 truncate max-w-xs">{r.address}</td>
                        <td className="px-6 py-4 text-center">
                          <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-yellow-50 text-yellow-700 border border-yellow-250 text-xs font-bold">
                            <Star className="w-3.5 h-3.5 fill-yellow-500 text-yellow-500" />
                            {r.rating}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-right text-gray-400 font-medium text-xs">
                          {formatDate(r.created_at)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
