import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Loader2, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { extractApiError } from '../utils/format';
import { ErrorBanner } from '../components/Feedback';

export function RegisterPage() {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        password,
        phone: phone.trim() || undefined,
      });
      showToast('Account created! Welcome to KOVA.', 'success');
      navigate('/');
    } catch (err) {
      setError(extractApiError(err, 'Could not create your account.'));
    } finally {
      setSubmitting(false);
    }
  };

  const inputCls =
    'mt-1.5 w-full rounded-xl border border-[#E4E2DC] bg-white px-4 py-2.5 text-sm outline-none transition focus:border-[#18181B]';

  return (
    <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-14 sm:py-20">
      <div className="rounded-3xl border border-[#E4E2DC] bg-white p-8 shadow-sm">
        <p className="text-xs font-semibold tracking-widest text-[#9A5B32] uppercase">
          Get Started
        </p>
        <h1 className="mt-1.5 text-2xl font-bold text-[#18181B]">Create your account</h1>
        <p className="mt-1 text-sm text-[#71717A]">
          Save your shipping details and track every order seamlessly.
        </p>

        {error && (
          <div className="mt-5">
            <ErrorBanner message={error} />
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          <div>
            <label htmlFor="reg-name" className="text-xs font-semibold text-[#52525B]">
              Full Name *
            </label>
            <input
              id="reg-name"
              type="text"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Alex Morgan"
              className={inputCls}
            />
          </div>

          <div>
            <label htmlFor="reg-email" className="text-xs font-semibold text-[#52525B]">
              Email Address *
            </label>
            <input
              id="reg-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className={inputCls}
            />
          </div>

          <div>
            <label htmlFor="reg-phone" className="text-xs font-semibold text-[#52525B]">
              Phone Number (optional)
            </label>
            <input
              id="reg-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+1 555 014 2288"
              className={inputCls}
            />
          </div>

          <div>
            <label htmlFor="reg-password" className="text-xs font-semibold text-[#52525B]">
              Password * (min. 8 characters)
            </label>
            <input
              id="reg-password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a strong password"
              className={inputCls}
            />
          </div>

          <div>
            <label htmlFor="reg-confirm" className="text-xs font-semibold text-[#52525B]">
              Confirm Password *
            </label>
            <input
              id="reg-confirm"
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter password"
              className={inputCls}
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
                Create Account
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#71717A]">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-[#18181B] hover:text-[#9A5B32]">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

