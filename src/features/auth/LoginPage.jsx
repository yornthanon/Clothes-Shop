import React, { useState } from 'react';
import { navigate } from '../../shared/router.js';
import { useAuth } from './AuthContext.jsx';

export function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submitLogin = async (targetEmail, targetPassword) => {
    setError('');
    setLoading(true);
    try {
      const loggedUser = await login(targetEmail, targetPassword);
      if (loggedUser.role === 'ROLE_ADMIN') {
        navigate('/admin');
      } else {
        navigate('/');
      }
    } catch (err) {
      setError(err.message || 'Sign in failed');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    submitLogin(email, password);
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12 animate-fade-up">
      <div className="w-full max-w-md rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#16161B] p-8 shadow-sm">
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-neutral-900 dark:text-white mb-1">
            Clothes Shop Account
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-900 dark:text-white">
            Sign in to continue
          </h1>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1">
            Shop clothes as a customer or manage inventory and orders as an admin.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5 mb-6">
          <button
            type="button"
            onClick={() => {
              setEmail('demo@clothesshop.com');
              setPassword('Demo123!');
              submitLogin('demo@clothesshop.com', 'Demo123!');
            }}
            className="px-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-[#1E1E24] hover:border-[#111113] dark:hover:border-white text-left transition-colors"
          >
            <div className="text-xs font-semibold text-neutral-900 dark:text-white">Customer Demo</div>
            <div className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate">demo@clothesshop.com</div>
          </button>

          <button
            type="button"
            onClick={() => {
              setEmail('admin@clothesshop.com');
              setPassword('Admin123!');
              submitLogin('admin@clothesshop.com', 'Admin123!');
            }}
            className="px-3 py-2 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-[#1E1E24] hover:border-[#111113] dark:hover:border-white text-left transition-colors"
          >
            <div className="text-xs font-semibold text-neutral-900 dark:text-white">Admin Demo</div>
            <div className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate">admin@clothesshop.com</div>
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-xl bg-neutral-100 dark:bg-neutral-900 border border-neutral-400 dark:border-neutral-700 px-3.5 py-2.5 text-xs text-neutral-900 dark:text-neutral-100">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
              Email address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#1E1E24] text-sm text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neutral-400/30 focus:border-[#111113] dark:focus:border-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#1E1E24] text-sm text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neutral-400/30 focus:border-[#111113] dark:focus:border-white"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-[#111113] hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-[#111113] text-sm font-semibold transition-colors disabled:opacity-60"
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-neutral-600 dark:text-neutral-400">
          New to Clothes Shop?{' '}
          <a
            href="/register"
            onClick={(e) => {
              e.preventDefault();
              navigate('/register');
            }}
            className="font-semibold text-neutral-900 dark:text-white hover:underline"
          >
            Create an account
          </a>
        </p>
      </div>
    </div>
  );
}
