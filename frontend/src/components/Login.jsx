import { useState } from 'react';
import { AlertCircle, Lock, Mail, Shield } from 'lucide-react';
import { api } from '../utils/api';
import { Field, Notice, PrimaryButton, SecondaryButton, inputWithIconClass } from './ui';

export default function Login({ onLoginSuccess, navigateToRegister }) {
  const [email, setEmail] = useState('admin@dashboard.com');
  const [password, setPassword] = useState('Admin123!');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = await api.login(email, password);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      onLoginSuccess(data.user);
    } catch (err) {
      setError(err.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-100">
      <div className="mx-auto grid min-h-screen max-w-6xl items-center gap-8 px-4 py-10 lg:grid-cols-[1fr_420px] lg:px-8">
        <section className="hidden lg:block">
          <div className="max-w-xl">
            <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-lg bg-slate-950 text-white shadow-sm">
              <Shield className="h-6 w-6" />
            </div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">Store Rating Platform</p>
            <h1 className="mt-3 text-4xl font-bold tracking-tight text-slate-950">
              Role based ratings, stores, and customer feedback in one console.
            </h1>
            <p className="mt-4 text-base leading-7 text-slate-600">
              Admins manage stores and users, customers rate registered stores, and store owners monitor submitted feedback.
            </p>
            <div className="mt-8 grid max-w-lg grid-cols-3 gap-3">
              {['Admin controls', 'User ratings', 'Owner analytics'].map((item) => (
                <div key={item} className="rounded-lg border border-slate-200 bg-white p-4 text-sm font-bold text-slate-800 shadow-sm">
                  {item}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/70">
          <div className="mb-6">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-700">Welcome back</p>
            <h2 className="mt-2 text-2xl font-bold text-slate-950">Sign in</h2>
            <p className="mt-1 text-sm text-slate-500">Use your platform account to continue.</p>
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

          <form className="space-y-4" onSubmit={handleSubmit}>
            <Field label="Email address" icon={Mail}>
              <input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className={inputWithIconClass}
                placeholder="name@example.com"
              />
            </Field>

            <Field label="Password" icon={Lock}>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className={inputWithIconClass}
                placeholder="Enter password"
              />
            </Field>

            <PrimaryButton type="submit" disabled={loading} className="w-full">
              {loading ? 'Signing in...' : 'Sign in'}
            </PrimaryButton>
          </form>

          <div className="mt-5 border-t border-slate-200 pt-5">
            <p className="mb-3 text-sm text-slate-600">Need a normal user account?</p>
            <SecondaryButton onClick={navigateToRegister} className="w-full">
              Create account
            </SecondaryButton>
          </div>
        </section>
      </div>
    </main>
  );
}
