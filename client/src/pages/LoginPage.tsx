import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Loader2, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { extractApiError } from '../utils/format';
import { ErrorBanner } from '../components/Feedback';

export function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setSubmitting(true);
    try {
      const loggedUser = await login(email.trim(), password);
      showToast(`Welcome back, ${loggedUser.name.split(' ')[0]}!`, 'success');
      navigate(loggedUser.role === 'admin' && from === '/' ? '/admin' : from, {
        replace: true,
      });
    } catch (err) {
      setError(extractApiError(err, 'Invalid email or password.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-16 sm:py-24">
      <div className="rounded-3xl border border-[#E4E2DC] bg-white p-8 shadow-sm">
        <p className="text-xs font-semibold tracking-widest text-[#9A5B32] uppercase">
          Welcome Back
        </p>
        <h1 className="mt-1.5 text-2xl font-bold text-[#18181B]">Sign in to KOVA</h1>
        <p className="mt-1 text-sm text-[#71717A]">
          Access your orders, saved profile, and checkout faster.
        </p>

        {error && (
          <div className="mt-5">
            <ErrorBanner message={error} />
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          <div>
            <label htmlFor="login-email" className="text-xs font-semibold text-[#52525B]">
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1.5 w-full rounded-xl border border-[#E4E2DC] bg-white px-4 py-2.5 text-sm outline-none transition focus:border-[#18181B]"
            />
          </div>

          <div>
            <label htmlFor="login-password" className="text-xs font-semibold text-[#52525B]">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="mt-1.5 w-full rounded-xl border border-[#E4E2DC] bg-white px-4 py-2.5 text-sm outline-none transition focus:border-[#18181B]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-[#18181B] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#27272A] disabled:opacity-60"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                Sign In
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#71717A]">
          New to KOVA?{' '}
          <Link to="/register" className="font-semibold text-[#18181B] hover:text-[#9A5B32]">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}

