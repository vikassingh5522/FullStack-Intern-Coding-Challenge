import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { 
  Users, Store, Star, Plus, Search, ArrowUpDown, 
  UserPlus, LogOut, Key, Shield, Filter, MapPin, Mail, Sparkles 
} from 'lucide-react';

export default function AdminDashboard({ user, onLogout, onChangePasswordClick }) {
  const [stats, setStats] = useState({ totalUsers: 0, totalStores: 0, totalRatings: 0 });
  const [activeTab, setActiveTab] = useState('stores'); // 'stores' or 'users'
  
  // Data lists
  const [stores, setStores] = useState([]);
  const [usersList, setUsersList] = useState([]);
  
  // Loading & error
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Filter States
  const [storeFilters, setStoreFilters] = useState({ name: '', email: '', address: '', sortField: 'name', sortOrder: 'ASC' });
  const [userFilters, setUserFilters] = useState({ name: '', email: '', address: '', role: '', sortField: 'name', sortOrder: 'ASC' });
  
  // Modal States
  const [showStoreModal, setShowStoreModal] = useState(false);
  const [showUserModal, setShowUserModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedStore, setSelectedStore] = useState(null);
  
  // Modals Forms Data
  const [storeForm, setStoreForm] = useState({ name: '', email: '', address: '', password: '' });
  const [userForm, setUserForm] = useState({ name: '', email: '', password: '', address: '', role: 'user' });
  const [modalError, setModalError] = useState('');
  const [modalSuccess, setModalSuccess] = useState('');
  const [modalLoading, setModalLoading] = useState(false);

  // Fetch statistics
  const fetchStats = async () => {
    try {
      const data = await api.getStats();
      setStats(data);
    } catch (err) {
      console.error(err);
    }
  };

  // Fetch stores list
  const fetchStores = async () => {
    setLoading(true);
    try {
      const data = await api.getAdminStores(storeFilters);
      setStores(data);
    } catch (err) {
      setError(err.message || 'Failed to fetch stores');
    } finally {
      setLoading(false);
    }
  };

  // Fetch users list
  const fetchUsers = async () => {
    setLoading(true);
    try {
      const data = await api.getAdminUsers(userFilters);
      setUsersList(data);
    } catch (err) {
      setError(err.message || 'Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  useEffect(() => {
    if (activeTab === 'stores') {
      fetchStores();
    } else {
      fetchUsers();
    }
  }, [activeTab, storeFilters, userFilters]);

  // Handle store sorting
  const handleStoreSort = (field) => {
    const isAsc = storeFilters.sortField === field && storeFilters.sortOrder === 'ASC';
    setStoreFilters({
      ...storeFilters,
      sortField: field,
      sortOrder: isAsc ? 'DESC' : 'ASC'
    });
  };

  // Handle user sorting
  const handleUserSort = (field) => {
    const isAsc = userFilters.sortField === field && userFilters.sortOrder === 'ASC';
    setUserFilters({
      ...userFilters,
      sortField: field,
      sortOrder: isAsc ? 'DESC' : 'ASC'
    });
  };

  // Forms validations
  const validateForm = (data, isStore = false) => {
    if (data.name.trim().length < 20 || data.name.trim().length > 60) {
      return 'Name/Store Name must be between 20 and 60 characters.';
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(data.email)) {
      return 'Please enter a valid email address.';
    }
    if (data.address.trim().length === 0 || data.address.trim().length > 400) {
      return 'Address must not be empty and cannot exceed 400 characters.';
    }
    const password = data.password;
    if (password.length < 8 || password.length > 16) {
      return 'Password must be between 8 and 16 characters.';
    }
    if (!/[A-Z]/.test(password)) {
      return 'Password must contain at least one uppercase letter.';
    }
    if (!/[^A-Za-z0-9]/.test(password)) {
      return 'Password must contain at least one special character.';
    }
    return '';
  };

  // Create store
  const handleCreateStore = async (e) => {
    e.preventDefault();
    setModalError('');
    setModalSuccess('');
    
    const vErr = validateForm(storeForm, true);
    if (vErr) {
      setModalError(vErr);
      return;
    }

    setModalLoading(true);
    try {
      await api.addStore(storeForm);
      setModalSuccess('Store and Store Owner successfully created!');
      setStoreForm({ name: '', email: '', address: '', password: '' });
      fetchStats();
      fetchStores();
      setTimeout(() => {
        setShowStoreModal(false);
        setModalSuccess('');
      }, 2000);
    } catch (err) {
      setModalError(err.message || 'Failed to create store');
    } finally {
      setModalLoading(false);
    }
  };

  // Create user
  const handleCreateUser = async (e) => {
    e.preventDefault();
    setModalError('');
    setModalSuccess('');

    const vErr = validateForm(userForm, false);
    if (vErr) {
      setModalError(vErr);
      return;
    }

    setModalLoading(true);
    try {
      await api.addUser(userForm);
      setModalSuccess('User successfully created!');
      setUserForm({ name: '', email: '', password: '', address: '', role: 'user' });
      fetchStats();
      fetchUsers();
      setTimeout(() => {
        setShowUserModal(false);
        setModalSuccess('');
      }, 2000);
    } catch (err) {
      setModalError(err.message || 'Failed to create user');
    } finally {
      setModalLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Navbar */}
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-primary-600 flex items-center justify-center text-white shadow-md">
                <Shield className="w-5 h-5" />
              </div>
              <span className="text-xl font-bold text-gray-900 tracking-tight">Admin Console</span>
            </div>
            
            <div className="flex items-center gap-4">
              <span className="hidden md:inline-block text-sm font-medium text-gray-600 bg-gray-100 px-3 py-1 rounded-full">
                {user.email} (Administrator)
              </span>
              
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
        
        {/* Header section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Dashboard Overview</h1>
            <p className="text-sm text-gray-500 mt-1">Manage physical stores, register administrative roles, and view user submitted ratings.</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => { setModalError(''); setModalSuccess(''); setShowStoreModal(true); }}
              className="flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg text-sm font-semibold transition-all shadow-md hover:shadow-lg"
            >
              <Plus className="w-4 h-4" /> Add Store
            </button>
            <button
              onClick={() => { setModalError(''); setModalSuccess(''); setShowUserModal(true); }}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 rounded-lg text-sm font-semibold transition-all shadow-sm"
            >
              <UserPlus className="w-4 h-4" /> Add User
            </button>
          </div>
        </div>

        {/* Stats Panel */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <span className="text-sm text-gray-500 font-medium">Total Registered Users</span>
              <h3 className="text-3xl font-extrabold text-gray-900 mt-0.5">{stats.totalUsers}</h3>
            </div>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-green-50 text-green-600 flex items-center justify-center flex-shrink-0">
              <Store className="w-6 h-6" />
            </div>
            <div>
              <span className="text-sm text-gray-500 font-medium">Total Active Stores</span>
              <h3 className="text-3xl font-extrabold text-gray-900 mt-0.5">{stats.totalStores}</h3>
            </div>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-yellow-50 text-yellow-600 flex items-center justify-center flex-shrink-0">
              <Star className="w-6 h-6 fill-yellow-400 text-yellow-400" />
            </div>
            <div>
              <span className="text-sm text-gray-500 font-medium">Total Ratings Submitted</span>
              <h3 className="text-3xl font-extrabold text-gray-900 mt-0.5">{stats.totalRatings}</h3>
            </div>
          </div>
        </div>

        {/* Listings Section */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          {/* Tabs */}
          <div className="flex border-b border-gray-200 bg-gray-50">
            <button
              onClick={() => { setActiveTab('stores'); setError(''); }}
              className={`flex-1 md:flex-initial flex items-center justify-center gap-2 px-6 py-4 font-semibold text-sm border-b-2 transition-colors ${activeTab === 'stores' ? 'border-primary-600 text-primary-600 bg-white' : 'border-transparent text-gray-500 hover:text-gray-900 hover:bg-gray-100'}`}
            >
              <Store className="w-4 h-4" />
              Stores List
            </button>
            <button
              onClick={() => { setActiveTab('users'); setError(''); }}
              className={`flex-1 md:flex-initial flex items-center justify-center gap-2 px-6 py-4 font-semibold text-sm border-b-2 transition-colors ${activeTab === 'users' ? 'border-primary-600 text-primary-600 bg-white' : 'border-transparent text-gray-500 hover:text-gray-900 hover:bg-gray-100'}`}
            >
              <Users className="w-4 h-4" />
              Users Directory
            </button>
          </div>

          {/* Filtering Panel */}
          <div className="p-4 bg-white border-b border-gray-100 flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">
              <Filter className="w-3.5 h-3.5" /> Filters:
            </div>
            {activeTab === 'stores' ? (
              <>
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search store name..."
                    value={storeFilters.name}
                    onChange={(e) => setStoreFilters({ ...storeFilters, name: e.target.value })}
                    className="pl-9 pr-3 py-1.5 w-full border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                  />
                </div>
                <div className="relative flex-1 min-w-[200px]">
                  <Mail className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search email..."
                    value={storeFilters.email}
                    onChange={(e) => setStoreFilters({ ...storeFilters, email: e.target.value })}
                    className="pl-9 pr-3 py-1.5 w-full border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                  />
                </div>
                <div className="relative flex-1 min-w-[200px]">
                  <MapPin className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search address..."
                    value={storeFilters.address}
                    onChange={(e) => setStoreFilters({ ...storeFilters, address: e.target.value })}
                    className="pl-9 pr-3 py-1.5 w-full border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                  />
                </div>
              </>
            ) : (
              <>
                <div className="relative flex-1 min-w-[150px]">
                  <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search user name..."
                    value={userFilters.name}
                    onChange={(e) => setUserFilters({ ...userFilters, name: e.target.value })}
                    className="pl-9 pr-3 py-1.5 w-full border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                  />
                </div>
                <div className="relative flex-1 min-w-[150px]">
                  <Mail className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search email..."
                    value={userFilters.email}
                    onChange={(e) => setUserFilters({ ...userFilters, email: e.target.value })}
                    className="pl-9 pr-3 py-1.5 w-full border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                  />
                </div>
                <div className="relative flex-1 min-w-[150px]">
                  <MapPin className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search address..."
                    value={userFilters.address}
                    onChange={(e) => setUserFilters({ ...userFilters, address: e.target.value })}
                    className="pl-9 pr-3 py-1.5 w-full border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                  />
                </div>
                <div>
                  <select
                    value={userFilters.role}
                    onChange={(e) => setUserFilters({ ...userFilters, role: e.target.value })}
                    className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
                  >
                    <option value="">All Roles</option>
                    <option value="admin">System Admin</option>
                    <option value="user">Normal User</option>
                    <option value="store_owner">Store Owner</option>
                  </select>
                </div>
              </>
            )}
          </div>

          {/* Table Container */}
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
            ) : activeTab === 'stores' ? (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    <th onClick={() => handleStoreSort('name')} className="px-6 py-4 cursor-pointer hover:bg-gray-100 select-none">
                      <div className="flex items-center gap-1">Store Name <ArrowUpDown className="w-3.5 h-3.5" /></div>
                    </th>
                    <th onClick={() => handleStoreSort('email')} className="px-6 py-4 cursor-pointer hover:bg-gray-100 select-none">
                      <div className="flex items-center gap-1">Email <ArrowUpDown className="w-3.5 h-3.5" /></div>
                    </th>
                    <th onClick={() => handleStoreSort('address')} className="px-6 py-4 cursor-pointer hover:bg-gray-100 select-none">
                      <div className="flex items-center gap-1">Address <ArrowUpDown className="w-3.5 h-3.5" /></div>
                    </th>
                    <th onClick={() => handleStoreSort('average_rating')} className="px-6 py-4 cursor-pointer hover:bg-gray-100 select-none text-right">
                      <div className="flex items-center gap-1 justify-end">Rating <ArrowUpDown className="w-3.5 h-3.5" /></div>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-150 text-sm text-gray-700">
                  {stores.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="px-6 py-10 text-center text-gray-500">No stores found.</td>
                    </tr>
                  ) : (
                    stores.map((s) => (
                      <tr key={s.id} onClick={() => setSelectedStore(s)} className="hover:bg-gray-50 transition-colors cursor-pointer" title="Click to view details">
                        <td className="px-6 py-4 font-semibold text-gray-900">{s.name}</td>
                        <td className="px-6 py-4 text-gray-600">{s.email}</td>
                        <td className="px-6 py-4 text-gray-500 truncate max-w-xs">{s.address}</td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                            <span className="font-bold text-gray-900">{s.average_rating > 0 ? s.average_rating : 'N/A'}</span>
                            <span className="text-xs text-gray-400">({s.total_ratings})</span>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    <th onClick={() => handleUserSort('name')} className="px-6 py-4 cursor-pointer hover:bg-gray-100 select-none">
                      <div className="flex items-center gap-1">User Name <ArrowUpDown className="w-3.5 h-3.5" /></div>
                    </th>
                    <th onClick={() => handleUserSort('email')} className="px-6 py-4 cursor-pointer hover:bg-gray-100 select-none">
                      <div className="flex items-center gap-1">Email <ArrowUpDown className="w-3.5 h-3.5" /></div>
                    </th>
                    <th onClick={() => handleUserSort('address')} className="px-6 py-4 cursor-pointer hover:bg-gray-100 select-none">
                      <div className="flex items-center gap-1">Address <ArrowUpDown className="w-3.5 h-3.5" /></div>
                    </th>
                    <th onClick={() => handleUserSort('role')} className="px-6 py-4 cursor-pointer hover:bg-gray-100 select-none">
                      <div className="flex items-center gap-1">Role <ArrowUpDown className="w-3.5 h-3.5" /></div>
                    </th>
                    <th onClick={() => handleUserSort('store_rating')} className="px-6 py-4 cursor-pointer hover:bg-gray-100 select-none text-right">
                      <div className="flex items-center gap-1 justify-end">Store Rating <ArrowUpDown className="w-3.5 h-3.5" /></div>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-150 text-sm text-gray-700">
                  {usersList.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="px-6 py-10 text-center text-gray-500">No users found.</td>
                    </tr>
                  ) : (
                    usersList.map((u) => (
                      <tr key={u.id} onClick={() => setSelectedUser(u)} className="hover:bg-gray-50 transition-colors cursor-pointer" title="Click to view details">
                        <td className="px-6 py-4 font-semibold text-gray-900">{u.name}</td>
                        <td className="px-6 py-4 text-gray-600">{u.email}</td>
                        <td className="px-6 py-4 text-gray-500 truncate max-w-xs">{u.address}</td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${u.role === 'admin' ? 'bg-purple-100 text-purple-800' : u.role === 'store_owner' ? 'bg-orange-100 text-orange-800' : 'bg-blue-100 text-blue-800'}`}>
                            {u.role === 'admin' ? 'Sys Admin' : u.role === 'store_owner' ? 'Store Owner' : 'Normal User'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          {u.role === 'store_owner' ? (
                            <div className="flex items-center justify-end gap-1">
                              <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                              <span className="font-bold text-gray-900">{u.store_rating > 0 ? u.store_rating : 'N/A'}</span>
                            </div>
                          ) : (
                            <span className="text-gray-400">-</span>
                          )}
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

      {/* Store Creation Modal */}
      {showStoreModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black bg-opacity-40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl relative border border-gray-100">
            <h3 className="text-xl font-bold text-gray-900 mb-2 flex items-center gap-2">
              <Store className="w-5 h-5 text-primary-600" /> Register New Store
            </h3>
            <p className="text-xs text-gray-500 mb-6">Create a store registry. A linked store owner user account will be automatically created using the store's email.</p>
            
            {modalError && (
              <div className="mb-4 rounded-lg bg-red-50 p-3 border border-red-200 flex gap-2 items-start text-xs font-medium text-red-800">
                <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                <span>{modalError}</span>
              </div>
            )}
            {modalSuccess && (
              <div className="mb-4 rounded-lg bg-green-50 p-3 border border-green-200 flex gap-2 items-start text-xs font-medium text-green-850">
                <Sparkles className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                <span>{modalSuccess}</span>
              </div>
            )}

            <form onSubmit={handleCreateStore} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Store Name</label>
                <input
                  type="text"
                  required
                  value={storeForm.name}
                  onChange={(e) => setStoreForm({ ...storeForm, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="Min 20 characters, Max 60 characters"
                />
                <span className="text-[10px] text-gray-400 mt-1 block">Length: {storeForm.name.length} / 60</span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Store Email</label>
                <input
                  type="email"
                  required
                  value={storeForm.email}
                  onChange={(e) => setStoreForm({ ...storeForm, email: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="store.contact@example.com"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Store Address</label>
                <textarea
                  required
                  rows="2"
                  value={storeForm.address}
                  onChange={(e) => setStoreForm({ ...storeForm, address: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="Physical address (max 400 characters)"
                />
                <span className="text-[10px] text-gray-400 mt-1 block">Length: {storeForm.address.length} / 400</span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Owner Password</label>
                <input
                  type="password"
                  required
                  value={storeForm.password}
                  onChange={(e) => setStoreForm({ ...storeForm, password: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="8-16 chars, 1 uppercase, 1 special char"
                />
                <div className="mt-1 flex gap-2 text-[10px] text-gray-500">
                  <span className={storeForm.password.length >= 8 && storeForm.password.length <= 16 ? 'text-green-600 font-semibold' : ''}>✓ 8-16 chars</span>
                  <span className={/[A-Z]/.test(storeForm.password) ? 'text-green-600 font-semibold' : ''}>✓ 1 Uppercase</span>
                  <span className={/[^A-Za-z0-9]/.test(storeForm.password) ? 'text-green-600 font-semibold' : ''}>✓ 1 Special</span>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowStoreModal(false)}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm hover:bg-gray-50 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={modalLoading}
                  className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg text-sm font-semibold disabled:opacity-50"
                >
                  {modalLoading ? 'Creating...' : 'Register Store'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* User Creation Modal */}
      {showUserModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black bg-opacity-40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl relative border border-gray-100">
            <h3 className="text-xl font-bold text-gray-900 mb-2 flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-primary-600" /> Create System User
            </h3>
            <p className="text-xs text-gray-500 mb-6">Create either a system administrator user or normal platform user with password complexity rules.</p>
            
            {modalError && (
              <div className="mb-4 rounded-lg bg-red-50 p-3 border border-red-200 flex gap-2 items-start text-xs font-medium text-red-800">
                <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                <span>{modalError}</span>
              </div>
            )}
            {modalSuccess && (
              <div className="mb-4 rounded-lg bg-green-50 p-3 border border-green-200 flex gap-2 items-start text-xs font-medium text-green-805">
                <Sparkles className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                <span>{modalSuccess}</span>
              </div>
            )}

            <form onSubmit={handleCreateUser} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Role Type</label>
                <select
                  value={userForm.role}
                  onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                >
                  <option value="user">Normal User</option>
                  <option value="admin">System Administrator</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={userForm.name}
                  onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="Min 20 characters, Max 60 characters"
                />
                <span className="text-[10px] text-gray-400 mt-1 block">Length: {userForm.name.length} / 60</span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={userForm.email}
                  onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="user@example.com"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Residential/Office Address</label>
                <textarea
                  required
                  rows="2"
                  value={userForm.address}
                  onChange={(e) => setUserForm({ ...userForm, address: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="Residential address (max 400 characters)"
                />
                <span className="text-[10px] text-gray-400 mt-1 block">Length: {userForm.address.length} / 400</span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Password</label>
                <input
                  type="password"
                  required
                  value={userForm.password}
                  onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="8-16 chars, 1 uppercase, 1 special char"
                />
                <div className="mt-1 flex gap-2 text-[10px] text-gray-500 font-medium">
                  <span className={userForm.password.length >= 8 && userForm.password.length <= 16 ? 'text-green-600 font-semibold' : ''}>✓ 8-16 chars</span>
                  <span className={/[A-Z]/.test(userForm.password) ? 'text-green-600 font-semibold' : ''}>✓ 1 Uppercase</span>
                  <span className={/[^A-Za-z0-9]/.test(userForm.password) ? 'text-green-600 font-semibold' : ''}>✓ 1 Special</span>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowUserModal(false)}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm hover:bg-gray-50 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={modalLoading}
                  className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg text-sm font-semibold disabled:opacity-50"
                >
                  {modalLoading ? 'Creating...' : 'Create User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* User Details Modal */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black bg-opacity-40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl relative border border-gray-100">
            <button
              onClick={() => setSelectedUser(null)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
            >
              &times;
            </button>
            <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Users className="w-5 h-5 text-primary-600" /> User Details
            </h3>
            <div className="space-y-3.5 text-sm text-gray-700">
              <div>
                <span className="text-xs font-semibold text-gray-400 uppercase block">Full Name</span>
                <span className="font-bold text-gray-900">{selectedUser.name}</span>
              </div>
              <div>
                <span className="text-xs font-semibold text-gray-400 uppercase block">Email Address</span>
                <span className="text-gray-800">{selectedUser.email}</span>
              </div>
              <div>
                <span className="text-xs font-semibold text-gray-400 uppercase block">Residential/Office Address</span>
                <span className="text-gray-800 break-words">{selectedUser.address}</span>
              </div>
              <div>
                <span className="text-xs font-semibold text-gray-400 uppercase block">Role Type</span>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold mt-1 ${selectedUser.role === 'admin' ? 'bg-purple-100 text-purple-800' : selectedUser.role === 'store_owner' ? 'bg-orange-100 text-orange-800' : 'bg-blue-100 text-blue-800'}`}>
                  {selectedUser.role === 'admin' ? 'System Administrator' : selectedUser.role === 'store_owner' ? 'Store Owner' : 'Normal User'}
                </span>
              </div>
              {selectedUser.role === 'store_owner' && (
                <div className="pt-2 border-t border-gray-100 mt-2">
                  <span className="text-xs font-semibold text-gray-400 uppercase block">Store Managed</span>
                  <span className="font-semibold text-gray-800">{selectedUser.store_name || 'N/A'}</span>
                  <span className="text-xs font-semibold text-gray-400 uppercase block mt-2">Store Rating</span>
                  <div className="flex items-center gap-1.5 mt-1 font-bold text-yellow-600">
                    <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                    <span>{selectedUser.store_rating > 0 ? selectedUser.store_rating : 'No Ratings'}</span>
                  </div>
                </div>
              )}
            </div>
            <div className="flex justify-end mt-6">
              <button
                onClick={() => setSelectedUser(null)}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-lg text-sm font-semibold transition-colors"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Store Details Modal */}
      {selectedStore && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black bg-opacity-40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl relative border border-gray-100">
            <button
              onClick={() => setSelectedStore(null)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
            >
              &times;
            </button>
            <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Store className="w-5 h-5 text-primary-600" /> Store Details
            </h3>
            <div className="space-y-3.5 text-sm text-gray-700">
              <div>
                <span className="text-xs font-semibold text-gray-400 uppercase block">Store Name</span>
                <span className="font-bold text-gray-900">{selectedStore.name}</span>
              </div>
              <div>
                <span className="text-xs font-semibold text-gray-400 uppercase block">Store Email</span>
                <span className="text-gray-800">{selectedStore.email}</span>
              </div>
              <div>
                <span className="text-xs font-semibold text-gray-400 uppercase block">Store Location Address</span>
                <span className="text-gray-800 break-words">{selectedStore.address}</span>
              </div>
              <div className="pt-2 border-t border-gray-100 mt-2">
                <span className="text-xs font-semibold text-gray-400 uppercase block">Community Score</span>
                <div className="flex items-center gap-1.5 mt-1 font-bold text-yellow-600">
                  <Star className="w-4.5 h-4.5 text-yellow-400 fill-yellow-400" />
                  <span className="text-base text-gray-900">{selectedStore.average_rating > 0 ? selectedStore.average_rating : '0.0'} / 5</span>
                  <span className="text-xs font-normal text-gray-400">({selectedStore.total_ratings} user rating(s))</span>
                </div>
              </div>
            </div>
            <div className="flex justify-end mt-6">
              <button
                onClick={() => setSelectedStore(null)}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-lg text-sm font-semibold transition-colors"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
