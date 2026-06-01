import { useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Lock } from 'lucide-react';
import { api } from '../utils/api';
import { Field, Modal, Notice, PrimaryButton, SecondaryButton, inputClass } from './ui';

export default function ChangePasswordModal({ isOpen, onClose }) {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const checks = useMemo(
    () => [
      { label: '8-16 characters', valid: password.length >= 8 && password.length <= 16 },
      { label: 'Uppercase letter', valid: /[A-Z]/.test(password) },
      { label: 'Special character', valid: /[^A-Za-z0-9]/.test(password) },
    ],
    [password]
  );

  if (!isOpen) return null;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');

    if (checks.some((check) => !check.valid)) {
      setError('Password must be 8-16 characters and include uppercase and special characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await api.changePassword(password);
      setSuccess('Password updated successfully.');
      setPassword('');
      setConfirmPassword('');
      window.setTimeout(() => {
        setSuccess('');
        onClose();
      }, 1200);
    } catch (err) {
      setError(err.message || 'Failed to update password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal title="Update password" subtitle="Set a new password for the signed-in account." icon={Lock} onClose={onClose}>
      <form className="space-y-4" onSubmit={handleSubmit}>
        {error ? (
          <Notice>
            <span className="inline-flex items-center gap-2">
              <AlertCircle className="h-4 w-4" />
              {error}
            </span>
          </Notice>
        ) : null}
        {success ? (
          <Notice tone="success">
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4" />
              {success}
            </span>
          </Notice>
        ) : null}

        <Field label="New password">
          <input
            type="password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className={inputClass}
            placeholder="8-16 chars, uppercase, special"
          />
        </Field>

        <div className="grid gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3 sm:grid-cols-3">
          {checks.map((check) => (
            <span key={check.label} className={`inline-flex items-center gap-2 text-xs font-bold ${check.valid ? 'text-emerald-700' : 'text-slate-500'}`}>
              <CheckCircle2 className="h-4 w-4" />
              {check.label}
            </span>
          ))}
        </div>

        <Field label="Confirm new password">
          <input
            type="password"
            required
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            className={inputClass}
            placeholder="Re-enter password"
          />
        </Field>

        <div className="flex justify-end gap-3 pt-2">
          <SecondaryButton onClick={onClose}>Cancel</SecondaryButton>
          <PrimaryButton type="submit" disabled={loading}>
            {loading ? 'Updating...' : 'Update password'}
          </PrimaryButton>
        </div>
      </form>
    </Modal>
  );
}
