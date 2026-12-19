import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useToast } from '../context/ToastContext';

export function Footer() {
  const [email, setEmail] = useState('');
  const { showToast } = useToast();

  const handleSubscribe = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      showToast('Please enter a valid email address.', 'error');
      return;
    }
    showToast('Thanks for joining the KOVA newsletter (demo).', 'success');
    setEmail('');
  };

  return (
    <footer className="mt-24 border-t border-[#E4E2DC] bg-[#18181B] text-zinc-300">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Brand */}
          <div className="lg:col-span-4">
            <Link
              to="/"
              className="inline-flex items-center gap-2 font-[var(--font-display)] text-xl font-bold tracking-[0.14em] text-white"
            >
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#9A5B32]" />
              KOVA
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-zinc-400">
              Thoughtfully engineered electronics, acoustics, and workspace objects designed for calm, focused daily living.
            </p>

            <form onSubmit={handleSubscribe} className="mt-6 flex max-w-sm gap-2">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email for product drops"
                className="w-full rounded-full border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-zinc-500 focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Subscribe to newsletter"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-[#18181B] transition hover:bg-zinc-200"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          </div>

          {/* Links */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-8">
            <div>
              <h3 className="text-xs font-semibold tracking-wider text-white uppercase">
                Shop
              </h3>
              <ul className="mt-4 space-y-3 text-sm">
                <li>
                  <Link to="/products" className="transition hover:text-white">
                    All Products
                  </Link>
                </li>
                <li>
                  <Link to="/products?category=Audio" className="transition hover:text-white">
                    Audio
                  </Link>
                </li>
                <li>
                  <Link to="/products?category=Workspace" className="transition hover:text-white">
                    Workspace
                  </Link>
                </li>
                <li>
                  <Link to="/products?category=Electronics" className="transition hover:text-white">
                    Electronics
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold tracking-wider text-white uppercase">
                Account
              </h3>
              <ul className="mt-4 space-y-3 text-sm">
                <li>
                  <Link to="/profile" className="transition hover:text-white">
                    Profile
                  </Link>
                </li>
                <li>
                  <Link to="/orders" className="transition hover:text-white">
                    Order History
                  </Link>
                </li>
                <li>
                  <Link to="/cart" className="transition hover:text-white">
                    Shopping Cart
                  </Link>
                </li>
                <li>
                  <Link to="/login" className="transition hover:text-white">
                    Sign In
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold tracking-wider text-white uppercase">
                Store Info
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-zinc-400">
                <li>Free shipping over $100</li>
                <li>30-day return policy</li>
                <li>2-year product warranty</li>
                <li className="text-xs text-zinc-500">
                  Educational project — simulated payments only
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-zinc-800 pt-8 text-xs text-zinc-500 sm:flex-row sm:items-center">
          <p>&copy; {new Date().getFullYear()} KOVA Storefront. Built for full-stack e-commerce demonstration.</p>
          <p>No real payment credentials are ever collected.</p>
        </div>
      </div>
    </footer>
  );
}

