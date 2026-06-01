import { useState } from 'react';
import Login from './components/Login';
import Register from './components/Register';
import AdminDashboard from './components/AdminDashboard';
import UserDashboard from './components/UserDashboard';
import StoreOwnerDashboard from './components/StoreOwnerDashboard';
import ChangePasswordModal from './components/ChangePasswordModal';
import './App.css';

function getSavedUser() {
  const savedUser = localStorage.getItem('user');
  const token = localStorage.getItem('token');

  if (!savedUser || !token) return null;

  try {
    return JSON.parse(savedUser);
  } catch {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    return null;
  }
}

export default function App() {
  const [user, setUser] = useState(getSavedUser);
  const [currentView, setCurrentView] = useState(() => (getSavedUser() ? 'dashboard' : 'login'));
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);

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

      <ChangePasswordModal 
        isOpen={isChangePasswordOpen} 
        onClose={() => setIsChangePasswordOpen(false)} 
      />
    </>
  );
}
