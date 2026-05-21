import { FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await api.post('/auth/forgot-password', { email });
      setSubmitted(true);
    } catch (err) {
      const msg =
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ??
        'Something went wrong. Try again.';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-100">
      <div className="bg-white p-8 rounded-lg shadow-md w-96 flex flex-col gap-4">
        <h2 className="text-2xl font-semibold">Reset your password</h2>

        {submitted ? (
          <>
            <p className="text-sm text-slate-600">
              If an account exists for <span className="font-medium">{email}</span>, we've sent
              a password reset link. Check your inbox (and spam folder).
            </p>
            <p className="text-xs text-slate-500">
              The link expires in 1 hour.
            </p>
            <Link to="/login" className="text-brand-600 hover:underline text-sm">
              Back to sign in
            </Link>
          </>
        ) : (
          <form onSubmit={onSubmit} className="flex flex-col gap-4">
            <p className="text-sm text-slate-600">
              Enter your account email and we'll send you a link to reset your password.
            </p>
            <label className="flex flex-col gap-1 text-sm">
              <span className="text-slate-700">Email</span>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input"
                autoFocus
              />
            </label>

            {error && (
              <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded px-3 py-2">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white rounded px-4 py-2 font-medium"
            >
              {submitting ? 'Sending…' : 'Send reset link'}
            </button>

            <Link to="/login" className="text-brand-600 hover:underline text-sm text-center">
              Back to sign in
            </Link>
          </form>
        )}
      </div>
    </div>
  );
}
