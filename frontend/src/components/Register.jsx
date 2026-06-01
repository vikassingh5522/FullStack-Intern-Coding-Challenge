import { useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Lock, Mail, MapPin, User, UserPlus } from 'lucide-react';
import { api } from '../utils/api';
import { Field, Notice, PrimaryButton, SecondaryButton, inputClass, inputWithIconClass } from './ui';

function validateForm(formData) {
  if (formData.name.trim().length < 20 || formData.name.trim().length > 60) {
    return 'Name must be between 20 and 60 characters.';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
    return 'Please enter a valid email address.';
  }
  if (formData.address.trim().length === 0 || formData.address.trim().length > 400) {
    return 'Address must not be empty and cannot exceed 400 characters.';
  }
  if (formData.password.length < 8 || formData.password.length > 16) {
    return 'Password must be between 8 and 16 characters.';
  }
  if (!/[A-Z]/.test(formData.password)) {
    return 'Password must contain at least one uppercase letter.';
  }
  if (!/[^A-Za-z0-9]/.test(formData.password)) {
    return 'Password must contain at least one special character.';
  }
  if (formData.password !== formData.confirmPassword) {
    return 'Passwords do not match.';
  }
  return '';
}

export default function Register({ onRegisterSuccess, navigateToLogin }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    address: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const passwordChecks = useMemo(
    () => [
      { label: '8-16 characters', valid: formData.password.length >= 8 && formData.password.length <= 16 },
      { label: 'Uppercase letter', valid: /[A-Z]/.test(formData.password) },
      { label: 'Special character', valid: /[^A-Za-z0-9]/.test(formData.password) },
    ],
    [formData.password]
  );

  const handleChange = (event) => {
    setFormData((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    const validationError = validateForm(formData);
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    try {
      const data = await api.register(formData.name, formData.email, formData.password, formData.address);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      onRegisterSuccess(data.user);
    } catch (err) {
      setError(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-10">
      <section className="mx-auto max-w-2xl rounded-lg border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/70">
        <div className="mb-6 flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
            <UserPlus className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-700">New user</p>
            <h1 className="mt-1 text-2xl font-bold text-slate-950">Create account</h1>
            <p className="mt-1 text-sm text-slate-500">Self registration creates a normal user account.</p>
          </div>
        </div>

        {error ? (
          <div className="mb-4">
            <Notice>
              <span className="inline-flex items-center gap-2">
                <AlertCircle className="h-4 w-4" />
                {error}
              </span>
            </Notice>
          </div>
        ) : null}

        <form className="grid gap-4" onSubmit={handleSubmit}>
          <Field label="Full name" icon={User} hint={`${formData.name.length}/60 characters, minimum 20`}>
            <input
              name="name"
              type="text"
              required
              value={formData.name}
              onChange={handleChange}
              className={inputWithIconClass}
              placeholder="Example: Aarav Sharma Residential User"
            />
          </Field>

          <Field label="Email address" icon={Mail}>
            <input
              name="email"
              type="email"
              required
              value={formData.email}
              onChange={handleChange}
              className={inputWithIconClass}
              placeholder="name@example.com"
            />
          </Field>

          <Field label="Address" icon={MapPin} hint={`${formData.address.length}/400 characters`}>
            <textarea
              name="address"
              required
              rows="3"
              value={formData.address}
              onChange={handleChange}
              className={`${inputClass} pl-9`}
              placeholder="Full residential address"
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Password" icon={Lock}>
              <input
                name="password"
                type="password"
                required
                value={formData.password}
                onChange={handleChange}
                className={inputWithIconClass}
                placeholder="8-16 chars"
              />
            </Field>
            <Field label="Confirm password" icon={Lock}>
              <input
                name="confirmPassword"
                type="password"
                required
                value={formData.confirmPassword}
                onChange={handleChange}
                className={inputWithIconClass}
                placeholder="Re-enter password"
              />
            </Field>
          </div>

          <div className="grid gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3 sm:grid-cols-3">
            {passwordChecks.map((check) => (
              <span key={check.label} className={`inline-flex items-center gap-2 text-xs font-bold ${check.valid ? 'text-emerald-700' : 'text-slate-500'}`}>
                <CheckCircle2 className="h-4 w-4" />
                {check.label}
              </span>
            ))}
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:justify-end">
            <SecondaryButton onClick={navigateToLogin}>Back to sign in</SecondaryButton>
            <PrimaryButton type="submit" disabled={loading}>
              {loading ? 'Creating...' : 'Create account'}
            </PrimaryButton>
          </div>
        </form>
      </section>
    </main>
  );
}
