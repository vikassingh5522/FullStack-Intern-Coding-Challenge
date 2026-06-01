import React, { useState } from 'react';
import { api } from '../utils/api';
import { X, Lock, AlertCircle, CheckCircle2 } from 'lucide-react';

export default function ChangePasswordModal({ isOpen, onClose }) {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const validatePassword = (pwd) => {
    if (pwd.length < 8 || pwd.length > 16) return false;
    if (!/[A-Z]/.test(pwd)) return false;
    if (!/[^A-Za-z0-9]/.test(pwd)) return false;
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!validatePassword(password)) {
      setError('Password does not meet requirements.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await api.changePassword(password);
      setSuccess('Password updated successfully!');
      setPassword('');
      setConfirmPassword('');
      setTimeout(() => {
        onClose();
        setSuccess('');
      }, 2000);
    } catch (err) {
      setError(err.message || 'Failed to update password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black bg-opacity-40 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl relative border border-gray-100 transform transition-all scale-100">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-600">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">Update Password</h3>
            <p className="text-xs text-gray-500">Secure your account with a new password</p>
          </div>
        </div>

        {error && (
          <div className="mb-4 rounded-lg bg-red-50 p-3.5 border border-red-200 flex gap-2.5 items-start">
            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
            <span className="text-xs font-medium text-red-800">{error}</span>
          </div>
        )}

        {success && (
          <div className="mb-4 rounded-lg bg-green-50 p-3.5 border border-green-200 flex gap-2.5 items-start">
            <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
            <span className="text-xs font-medium text-green-800">{success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="new-password" className="block text-xs font-semibold text-gray-600 uppercase mb-1">
              New Password
            </label>
            <div className="relative">
              <input
                id="new-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-3 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                placeholder="8-16 chars, 1 Uppercase, 1 Special"
              />
            </div>
            
            {/* Inline dynamic requirements builder */}
            <div className="mt-2 grid grid-cols-3 gap-1 text-[10px] text-gray-500 font-medium">
              <span className={password.length >= 8 && password.length <= 16 ? 'text-green-600 font-semibold' : ''}>
                ✓ 8-16 chars
              </span>
              <span className={/[A-Z]/.test(password) ? 'text-green-600 font-semibold' : ''}>
                ✓ 1 Uppercase
              </span>
              <span className={/[^A-Za-z0-9]/.test(password) ? 'text-green-600 font-semibold' : ''}>
                ✓ 1 Special
              </span>
            </div>
          </div>

          <div>
            <label htmlFor="confirm-new-password" className="block text-xs font-semibold text-gray-600 uppercase mb-1">
              Confirm New Password
            </label>
            <input
              id="confirm-new-password"
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full pl-3 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              placeholder="Re-enter new password"
            />
          </div>

          <div className="flex gap-3 justify-end mt-6">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg text-sm font-medium focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg transition-all-300"
            >
              {loading ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
