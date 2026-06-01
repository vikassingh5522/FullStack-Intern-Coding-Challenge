import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { 
  Store, Star, Search, ArrowUpDown, Key, LogOut, 
  MapPin, CheckCircle, Smile, HelpCircle, StarHalf
} from 'lucide-react';

export default function UserDashboard({ user, onLogout, onChangePasswordClick }) {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Search and Sort states
  const [filters, setFilters] = useState({
    name: '',
    address: '',
    sortField: 'name',
    sortOrder: 'ASC'
  });

  // Hover rating state: storeId -> hoveredRatingValue
  const [hoverRating, setHoverRating] = useState({});
  const [submitSuccessStoreId, setSubmitSuccessStoreId] = useState(null);

  const fetchStores = async () => {
    setLoading(true);
    try {
      const data = await api.getUserStores(filters);
      setStores(data);
    } catch (err) {
      setError(err.message || 'Failed to load stores');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStores();
  }, [filters]);

  const handleSort = (field) => {
    const isAsc = filters.sortField === field && filters.sortOrder === 'ASC';
    setFilters({
      ...filters,
      sortField: field,
      sortOrder: isAsc ? 'DESC' : 'ASC'
    });
  };

  const handleRatingSubmit = async (storeId, score) => {
    try {
      await api.submitRating(storeId, score);
      setSubmitSuccessStoreId(storeId);
      fetchStores();
      setTimeout(() => {
        setSubmitSuccessStoreId(null);
      }, 1500);
    } catch (err) {
      alert(err.message || 'Failed to submit rating');
    }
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
              <span className="text-xl font-bold text-gray-900 tracking-tight">Store Ratings</span>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="hidden md:flex flex-col items-end">
                <span className="text-sm font-semibold text-gray-800">{user.name}</span>
                <span className="text-xs text-gray-400">{user.email}</span>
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
        
        {/* Welcome Section */}
        <div className="bg-gradient-to-r from-primary-800 to-green-700 rounded-2xl p-6 md:p-8 text-white shadow-lg mb-8 relative overflow-hidden">
          <div className="relative z-10 max-w-2xl">
            <h1 className="text-2xl md:text-3xl font-extrabold flex items-center gap-2">
              Welcome back, {user.name.split(' ')[0]}! <Smile className="w-7 h-7" />
            </h1>
            <p className="mt-2 text-sm text-green-100 font-medium">
              Explore shops, view overall user satisfaction, and cast or update your personal experience ratings instantly.
            </p>
          </div>
          <div className="absolute right-0 bottom-0 opacity-10 transform translate-x-12 translate-y-12 select-none">
            <Store className="w-72 h-72" />
          </div>
        </div>

        {/* Filter Bar */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 mb-6 flex flex-wrap gap-4 items-center">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">
            <Search className="w-4 h-4 text-gray-400" /> Filter Stores:
          </div>
          
          <div className="relative flex-1 min-w-[200px]">
            <input
              type="text"
              placeholder="Search store name..."
              value={filters.name}
              onChange={(e) => setFilters({ ...filters, name: e.target.value })}
              className="pl-3 pr-3 py-2 w-full border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
          </div>

          <div className="relative flex-1 min-w-[200px]">
            <MapPin className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by address..."
              value={filters.address}
              onChange={(e) => setFilters({ ...filters, address: e.target.value })}
              className="pl-9 pr-3 py-2 w-full border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
          </div>
        </div>

        {/* Store Directory Table */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-150 bg-gray-50 flex items-center justify-between">
            <h3 className="font-bold text-gray-900 text-base">Active Stores Registry</h3>
            <span className="text-xs font-medium text-gray-500">Showing {stores.length} registered locations</span>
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
                      <div className="flex items-center gap-1">Store Name <ArrowUpDown className="w-3.5 h-3.5" /></div>
                    </th>
                    <th onClick={() => handleSort('address')} className="px-6 py-4 cursor-pointer hover:bg-gray-100">
                      <div className="flex items-center gap-1">Address <ArrowUpDown className="w-3.5 h-3.5" /></div>
                    </th>
                    <th onClick={() => handleSort('overall_rating')} className="px-6 py-4 cursor-pointer hover:bg-gray-100 text-center w-36">
                      <div className="flex items-center gap-1 justify-center">Community Rating <ArrowUpDown className="w-3.5 h-3.5" /></div>
                    </th>
                    <th onClick={() => handleSort('user_rating')} className="px-6 py-4 cursor-pointer hover:bg-gray-100 text-center w-56">
                      <div className="flex items-center gap-1 justify-center">Your Rating <ArrowUpDown className="w-3.5 h-3.5" /></div>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-150 text-sm text-gray-700">
                  {stores.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="px-6 py-12 text-center text-gray-500">No stores match your search details.</td>
                    </tr>
                  ) : (
                    stores.map((s) => {
                      const userRatingValue = s.user_rating;
                      const activeHoverRating = hoverRating[s.id] || 0;
                      
                      return (
                        <tr key={s.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4 font-bold text-gray-900">
                            <div>{s.name}</div>
                            <div className="text-[11px] text-gray-400 font-normal mt-0.5">{s.email}</div>
                          </td>
                          <td className="px-6 py-4 text-gray-600 max-w-sm truncate">
                            <span className="flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                              {s.address}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-yellow-50 border border-yellow-200">
                              <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                              <span className="font-extrabold text-yellow-700 text-sm">
                                {s.overall_rating > 0 ? s.overall_rating : 'N/A'}
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <div className="flex flex-col items-center gap-1.5">
                              {submitSuccessStoreId === s.id ? (
                                <span className="inline-flex items-center gap-1 text-xs text-green-600 font-semibold bg-green-50 px-2 py-0.5 rounded-full border border-green-200">
                                  <CheckCircle className="w-3 h-3" /> Updated!
                                </span>
                              ) : (
                                <div className="flex items-center gap-0.5">
                                  {[1, 2, 3, 4, 5].map((val) => {
                                    const isHighlighted = activeHoverRating >= val || (!activeHoverRating && userRatingValue >= val);
                                    return (
                                      <button
                                        key={val}
                                        onClick={() => handleRatingSubmit(s.id, val)}
                                        onMouseEnter={() => setHoverRating({ ...hoverRating, [s.id]: val })}
                                        onMouseLeave={() => setHoverRating({ ...hoverRating, [s.id]: 0 })}
                                        className="focus:outline-none transition-transform hover:scale-125"
                                      >
                                        <Star
                                          className={`w-5 h-5 ${isHighlighted ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`}
                                        />
                                      </button>
                                    );
                                  })}
                                </div>
                              )}
                              
                              <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide">
                                {userRatingValue > 0 ? `Your score: ${userRatingValue}` : 'Hover to cast rating'}
                              </span>
                            </div>
                          </td>
                        </tr>
                      );
                    })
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
