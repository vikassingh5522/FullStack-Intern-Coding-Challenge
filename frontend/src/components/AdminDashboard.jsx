import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowUpDown,
  Filter,
  Mail,
  MapPin,
  Plus,
  Search,
  Shield,
  Store,
  UserPlus,
  Users,
  Star,
} from 'lucide-react';
import { api } from '../utils/api';
import {
  EmptyState,
  Field,
  Modal,
  Notice,
  PageHeader,
  Panel,
  PrimaryButton,
  RawDataPanel,
  RatingStars,
  SecondaryButton,
  StatCard,
  TopBar,
  inputClass,
  inputWithIconClass,
} from './ui';

const initialStoreForm = { name: '', email: '', address: '', password: '' };
const initialUserForm = { name: '', email: '', password: '', address: '', role: 'user' };

function roleLabel(role) {
  if (role === 'admin') return 'System Admin';
  if (role === 'store_owner') return 'Store Owner';
  return 'Normal User';
}

function roleBadgeClass(role) {
  if (role === 'admin') return 'bg-violet-50 text-violet-700 ring-violet-200';
  if (role === 'store_owner') return 'bg-amber-50 text-amber-700 ring-amber-200';
  return 'bg-sky-50 text-sky-700 ring-sky-200';
}

function validateAccountForm(data) {
  if (data.name.trim().length < 20 || data.name.trim().length > 60) {
    return 'Name must be between 20 and 60 characters.';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    return 'Please enter a valid email address.';
  }
  if (data.address.trim().length === 0 || data.address.trim().length > 400) {
    return 'Address must not be empty and cannot exceed 400 characters.';
  }
  if (data.password.length < 8 || data.password.length > 16) {
    return 'Password must be between 8 and 16 characters.';
  }
  if (!/[A-Z]/.test(data.password)) {
    return 'Password must contain at least one uppercase letter.';
  }
  if (!/[^A-Za-z0-9]/.test(data.password)) {
    return 'Password must contain at least one special character.';
  }
  return '';
}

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

export default function AdminDashboard({ user, onLogout, onChangePasswordClick }) {
  const [stats, setStats] = useState({ totalUsers: 0, totalStores: 0, totalRatings: 0 });
  const [activeTab, setActiveTab] = useState('stores');
  const [stores, setStores] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [storeFilters, setStoreFilters] = useState({ name: '', email: '', address: '', sortField: 'name', sortOrder: 'ASC' });
  const [userFilters, setUserFilters] = useState({ name: '', email: '', address: '', role: '', sortField: 'name', sortOrder: 'ASC' });
  const [showStoreModal, setShowStoreModal] = useState(false);
  const [showUserModal, setShowUserModal] = useState(false);
  const [selectedStore, setSelectedStore] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [storeForm, setStoreForm] = useState(initialStoreForm);
  const [userForm, setUserForm] = useState(initialUserForm);
  const [modalError, setModalError] = useState('');
  const [modalSuccess, setModalSuccess] = useState('');
  const [modalLoading, setModalLoading] = useState(false);

  useEffect(() => {
    api.getStats().then(setStats).catch(() => {});
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function loadRows() {
      setLoading(true);
      setError('');
      try {
        const rows = activeTab === 'stores' ? await api.getAdminStores(storeFilters) : await api.getAdminUsers(userFilters);
        if (!cancelled) {
          if (activeTab === 'stores') setStores(rows);
          else setUsersList(rows);
        }
      } catch (err) {
        if (!cancelled) setError(err.message || 'Failed to load dashboard data');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadRows();
    return () => {
      cancelled = true;
    };
  }, [activeTab, storeFilters, userFilters]);

  const refreshStatsAndRows = async () => {
    const nextStats = await api.getStats();
    setStats(nextStats);
    if (activeTab === 'stores') setStores(await api.getAdminStores(storeFilters));
    else setUsersList(await api.getAdminUsers(userFilters));
  };

  const toggleStoreSort = (field) => {
    setStoreFilters((current) => ({
      ...current,
      sortField: field,
      sortOrder: current.sortField === field && current.sortOrder === 'ASC' ? 'DESC' : 'ASC',
    }));
  };

  const toggleUserSort = (field) => {
    setUserFilters((current) => ({
      ...current,
      sortField: field,
      sortOrder: current.sortField === field && current.sortOrder === 'ASC' ? 'DESC' : 'ASC',
    }));
  };

  const openStoreModal = () => {
    setModalError('');
    setModalSuccess('');
    setShowStoreModal(true);
  };

  const openUserModal = () => {
    setModalError('');
    setModalSuccess('');
    setShowUserModal(true);
  };

  const handleCreateStore = async (event) => {
    event.preventDefault();
    setModalError('');
    setModalSuccess('');

    const validationError = validateAccountForm(storeForm);
    if (validationError) {
      setModalError(validationError);
      return;
    }

    setModalLoading(true);
    try {
      await api.addStore(storeForm);
      setStoreForm(initialStoreForm);
      setModalSuccess('Store and owner account created.');
      await refreshStatsAndRows();
      window.setTimeout(() => setShowStoreModal(false), 900);
    } catch (err) {
      setModalError(err.message || 'Failed to create store');
    } finally {
      setModalLoading(false);
    }
  };

  const handleCreateUser = async (event) => {
    event.preventDefault();
    setModalError('');
    setModalSuccess('');

    const validationError = validateAccountForm(userForm);
    if (validationError) {
      setModalError(validationError);
      return;
    }

    setModalLoading(true);
    try {
      await api.addUser(userForm);
      setUserForm(initialUserForm);
      setModalSuccess('User account created.');
      await refreshStatsAndRows();
      window.setTimeout(() => setShowUserModal(false), 900);
    } catch (err) {
      setModalError(err.message || 'Failed to create user');
    } finally {
      setModalLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <TopBar
        icon={Shield}
        title="Admin Console"
        subtitle="Store Rating Platform"
        user={user}
        roleLabel="System Administrator"
        onLogout={onLogout}
        onChangePasswordClick={onChangePasswordClick}
      />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <PageHeader
          eyebrow="Operations"
          title="Dashboard overview"
          description="Manage stores, register users, inspect store ratings, and filter platform records from one workspace."
          actions={
            <>
              <PrimaryButton onClick={openStoreModal}>
                <Plus className="h-4 w-4" />
                Add store
              </PrimaryButton>
              <SecondaryButton onClick={openUserModal}>
                <UserPlus className="h-4 w-4" />
                Add user
              </SecondaryButton>
            </>
          }
        />

        <div className="mb-6 grid gap-4 md:grid-cols-3">
          <StatCard icon={Users} label="Total users" value={stats.totalUsers} tone="blue" />
          <StatCard icon={Store} label="Registered stores" value={stats.totalStores} tone="emerald" />
          <StatCard icon={Star} label="Submitted ratings" value={stats.totalRatings} tone="amber" />
        </div>

        <Panel
          title={activeTab === 'stores' ? 'Stores directory' : 'Users directory'}
          subtitle={activeTab === 'stores' ? 'Filter by store name, email, and address.' : 'Filter by user profile and platform role.'}
          right={
            <div className="inline-flex rounded-md border border-slate-300 bg-white p-1 shadow-sm">
              <button
                type="button"
                onClick={() => setActiveTab('stores')}
                className={`rounded px-3 py-1.5 text-sm font-bold transition ${activeTab === 'stores' ? 'bg-slate-950 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
              >
                Stores
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('users')}
                className={`rounded px-3 py-1.5 text-sm font-bold transition ${activeTab === 'users' ? 'bg-slate-950 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
              >
                Users
              </button>
            </div>
          }
        >
          <div className="border-b border-slate-200 p-4">
            <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-500">
              <Filter className="h-4 w-4" />
              Filters
            </div>
            {activeTab === 'stores' ? (
              <div className="grid gap-3 md:grid-cols-3">
                <input className={inputWithIconClass} placeholder="Store name" value={storeFilters.name} onChange={(event) => setStoreFilters({ ...storeFilters, name: event.target.value })} />
                <input className={inputWithIconClass} placeholder="Email" value={storeFilters.email} onChange={(event) => setStoreFilters({ ...storeFilters, email: event.target.value })} />
                <input className={inputWithIconClass} placeholder="Address" value={storeFilters.address} onChange={(event) => setStoreFilters({ ...storeFilters, address: event.target.value })} />
              </div>
            ) : (
              <div className="grid gap-3 md:grid-cols-4">
                <input className={inputWithIconClass} placeholder="Name" value={userFilters.name} onChange={(event) => setUserFilters({ ...userFilters, name: event.target.value })} />
                <input className={inputWithIconClass} placeholder="Email" value={userFilters.email} onChange={(event) => setUserFilters({ ...userFilters, email: event.target.value })} />
                <input className={inputWithIconClass} placeholder="Address" value={userFilters.address} onChange={(event) => setUserFilters({ ...userFilters, address: event.target.value })} />
                <select className={inputClass} value={userFilters.role} onChange={(event) => setUserFilters({ ...userFilters, role: event.target.value })}>
                  <option value="">All roles</option>
                  <option value="admin">System Admin</option>
                  <option value="user">Normal User</option>
                  <option value="store_owner">Store Owner</option>
                </select>
              </div>
            )}
          </div>

          {error ? <div className="p-4"><Notice>{error}</Notice></div> : null}
          {loading ? <div className="p-10 text-center text-sm font-semibold text-slate-500">Loading records...</div> : null}

          {!loading && activeTab === 'stores' ? (
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50">
                  <tr>
                    <SortHeader label="Store" onClick={() => toggleStoreSort('name')} />
                    <SortHeader label="Email" onClick={() => toggleStoreSort('email')} />
                    <SortHeader label="Address" onClick={() => toggleStoreSort('address')} />
                    <SortHeader label="Rating" align="right" onClick={() => toggleStoreSort('average_rating')} />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {stores.length === 0 ? (
                    <tr><td colSpan="4"><EmptyState title="No stores found" description="Adjust filters or add a store." /></td></tr>
                  ) : (
                    stores.map((store) => (
                      <tr key={store.id} className="cursor-pointer transition hover:bg-slate-50" onClick={() => setSelectedStore(store)}>
                        <td className="px-4 py-4 font-bold text-slate-950">{store.name}</td>
                        <td className="px-4 py-4 text-slate-600">{store.email}</td>
                        <td className="min-w-72 px-4 py-4 text-slate-600">{store.address}</td>
                        <td className="px-4 py-4 text-right">
                          <span className="inline-flex items-center gap-2 rounded-md bg-amber-50 px-2.5 py-1 text-sm font-bold text-amber-700 ring-1 ring-amber-200">
                            <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                            {Number(store.average_rating) > 0 ? store.average_rating : '0.00'}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          ) : null}

          {!loading && activeTab === 'users' ? (
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50">
                  <tr>
                    <SortHeader label="Name" onClick={() => toggleUserSort('name')} />
                    <SortHeader label="Email" onClick={() => toggleUserSort('email')} />
                    <SortHeader label="Address" onClick={() => toggleUserSort('address')} />
                    <SortHeader label="Role" onClick={() => toggleUserSort('role')} />
                    <SortHeader label="Store rating" align="right" onClick={() => toggleUserSort('store_rating')} />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {usersList.length === 0 ? (
                    <tr><td colSpan="5"><EmptyState title="No users found" description="Adjust filters or create a user." /></td></tr>
                  ) : (
                    usersList.map((item) => (
                      <tr key={item.id} className="cursor-pointer transition hover:bg-slate-50" onClick={() => setSelectedUser(item)}>
                        <td className="px-4 py-4 font-bold text-slate-950">{item.name}</td>
                        <td className="px-4 py-4 text-slate-600">{item.email}</td>
                        <td className="min-w-72 px-4 py-4 text-slate-600">{item.address}</td>
                        <td className="px-4 py-4">
                          <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ring-1 ${roleBadgeClass(item.role)}`}>
                            {roleLabel(item.role)}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-right font-bold text-slate-900">
                          {item.role === 'store_owner' ? Number(item.store_rating || 0).toFixed(2) : '-'}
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
          title="Raw dashboard data"
          data={{
            stats,
            activeTab,
            storeFilters,
            userFilters,
            stores,
            users: usersList,
          }}
        />
      </main>

      {showStoreModal ? (
        <Modal title="Register store" subtitle="Creates a store and linked store-owner account." icon={Store} onClose={() => setShowStoreModal(false)}>
          <EntityForm form={storeForm} setForm={setStoreForm} onSubmit={handleCreateStore} loading={modalLoading} error={modalError} success={modalSuccess} submitLabel="Create store" />
        </Modal>
      ) : null}

      {showUserModal ? (
        <Modal title="Create user" subtitle="Create a normal user or another system administrator." icon={UserPlus} onClose={() => setShowUserModal(false)}>
          <EntityForm form={userForm} setForm={setUserForm} onSubmit={handleCreateUser} loading={modalLoading} error={modalError} success={modalSuccess} submitLabel="Create user" includeRole />
        </Modal>
      ) : null}

      {selectedStore ? (
        <Modal title="Store details" icon={Store} onClose={() => setSelectedStore(null)}>
          <div className="space-y-4 text-sm">
            <Detail label="Store name" value={selectedStore.name} />
            <Detail label="Email" value={selectedStore.email} />
            <Detail label="Address" value={selectedStore.address} />
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Community rating</p>
              <div className="mt-2 flex items-center gap-3">
                <RatingStars value={Math.round(Number(selectedStore.average_rating || 0))} />
                <span className="font-bold text-slate-950">{Number(selectedStore.average_rating || 0).toFixed(2)} / 5</span>
                <span className="text-slate-500">({selectedStore.total_ratings || 0} ratings)</span>
              </div>
            </div>
          </div>
        </Modal>
      ) : null}

      {selectedUser ? (
        <Modal title="User details" icon={Users} onClose={() => setSelectedUser(null)}>
          <div className="space-y-4 text-sm">
            <Detail label="Name" value={selectedUser.name} />
            <Detail label="Email" value={selectedUser.email} />
            <Detail label="Address" value={selectedUser.address} />
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Role</p>
              <span className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-xs font-bold ring-1 ${roleBadgeClass(selectedUser.role)}`}>
                {roleLabel(selectedUser.role)}
              </span>
            </div>
            {selectedUser.role === 'store_owner' ? (
              <>
                <Detail label="Managed store" value={selectedUser.store_name || 'N/A'} />
                <Detail label="Store rating" value={Number(selectedUser.store_rating || 0).toFixed(2)} />
              </>
            ) : null}
          </div>
        </Modal>
      ) : null}
    </div>
  );
}

function EntityForm({ form, setForm, onSubmit, loading, error, success, submitLabel, includeRole = false }) {
  return (
    <form className="space-y-4" onSubmit={onSubmit}>
      {error ? <Notice><span className="inline-flex items-center gap-2"><AlertCircle className="h-4 w-4" />{error}</span></Notice> : null}
      {success ? <Notice tone="success">{success}</Notice> : null}
      {includeRole ? (
        <Field label="Role">
          <select className={inputClass} value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })}>
            <option value="user">Normal User</option>
            <option value="admin">System Administrator</option>
          </select>
        </Field>
      ) : null}
      <Field label={includeRole ? 'Full name' : 'Store name'} icon={Search} hint={`${form.name.length}/60 characters, minimum 20`}>
        <input className={inputWithIconClass} required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Minimum 20 characters" />
      </Field>
      <Field label="Email address" icon={Mail}>
        <input className={inputWithIconClass} type="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="name@example.com" />
      </Field>
      <Field label="Address" icon={MapPin} hint={`${form.address.length}/400 characters`}>
        <textarea className={`${inputClass} pl-9`} required rows="3" value={form.address} onChange={(event) => setForm({ ...form, address: event.target.value })} placeholder="Full address" />
      </Field>
      <Field label="Password" hint="8-16 characters, at least one uppercase letter and one special character">
        <input className={inputClass} type="password" required value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} placeholder="Password" />
      </Field>
      <div className="flex justify-end gap-3 pt-2">
        <PrimaryButton type="submit" disabled={loading}>
          {loading ? 'Saving...' : submitLabel}
        </PrimaryButton>
      </div>
    </form>
  );
}

function Detail({ label, value }) {
  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 break-words font-semibold text-slate-950">{value}</p>
    </div>
  );
}
