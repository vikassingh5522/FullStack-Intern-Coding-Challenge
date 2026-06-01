import React, { useState, useEffect } from 'react';
import Login from './components/Login';
import Register from './components/Register';
import AdminDashboard from './components/AdminDashboard';
import UserDashboard from './components/UserDashboard';
import StoreOwnerDashboard from './components/StoreOwnerDashboard';
import ChangePasswordModal from './components/ChangePasswordModal';
import './App.css';

export default function App() {
  const [user, setUser] = useState(null);
  const [currentView, setCurrentView] = useState('login'); // 'login', 'register', 'dashboard'
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user session exists in localStorage
    const savedUser = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    
    if (savedUser && token) {
      setUser(JSON.parse(savedUser));
      setCurrentView('dashboard');
    }
    setLoading(false);
  }, []);

  const handleLoginSuccess = (loggedInUser) => {
    setUser(loggedInUser);
    setCurrentView('dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setCurrentView('login');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <svg className="animate-spin h-10 w-10 text-primary-600" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
      </div>
    );
  }

  // Session routing logic
  return (
    <>
      {user === null ? (
        currentView === 'register' ? (
          <Register 
            onRegisterSuccess={handleLoginSuccess} 
            navigateToLogin={() => setCurrentView('login')} 
          />
        ) : (
          <Login 
            onLoginSuccess={handleLoginSuccess} 
            navigateToRegister={() => setCurrentView('register')} 
          />
        )
      ) : (
        <>
          {user.role === 'admin' && (
            <AdminDashboard 
              user={user} 
              onLogout={handleLogout} 
              onChangePasswordClick={() => setIsChangePasswordOpen(true)} 
            />
          )}
          {user.role === 'user' && (
            <UserDashboard 
              user={user} 
              onLogout={handleLogout} 
              onChangePasswordClick={() => setIsChangePasswordOpen(true)} 
            />
          )}
          {user.role === 'store_owner' && (
            <StoreOwnerDashboard 
              user={user} 
              onLogout={handleLogout} 
              onChangePasswordClick={() => setIsChangePasswordOpen(true)} 
            />
          )}
        </>
      )}

      {/* Global Change Password Modal Overlay */}
      <ChangePasswordModal 
        isOpen={isChangePasswordOpen} 
        onClose={() => setIsChangePasswordOpen(false)} 
      />
    </>
  );
}
