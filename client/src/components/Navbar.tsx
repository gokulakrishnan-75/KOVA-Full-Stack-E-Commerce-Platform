import { useState, type FormEvent } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  Search,
  User,
  Menu,
  X,
  ShieldCheck,
  LogOut,
  Package,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const navLinks = [
  { to: '/', label: 'Home', end: true },
  { to: '/products', label: 'Shop All' },
  { to: '/products?category=Audio', label: 'Audio' },
  { to: '/products?category=Workspace', label: 'Workspace' },
  { to: '/products?category=Electronics', label: 'Electronics' },
];

export function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { itemCount, openDrawer } = useCart();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    navigate(trimmed ? `/products?search=${encodeURIComponent(trimmed)}` : '/products');
    setSearchOpen(false);
    setMobileOpen(false);
  };

  const handleLogout = () => {
    logout();
    setAccountOpen(false);
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E4E2DC]/80 bg-[#FAF9F7]/90 backdrop-blur-md">
      {/* Top announcement strip */}
      <div className="bg-[#18181B] px-4 py-1.5 text-center text-[11px] font-medium tracking-wide text-zinc-200">
        Complimentary express shipping on orders over $100 &middot; Demo store (simulated checkout)
      </div>

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Mobile menu trigger + Brand */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            className="inline-flex rounded-lg p-2 text-[#18181B] transition hover:bg-[#F4F3F0] lg:hidden"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <Link
            to="/"
            className="flex items-center gap-2 font-[var(--font-display)] text-xl font-bold tracking-[0.14em] text-[#18181B]"
          >
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#9A5B32]" />
            KOVA
          </Link>
        </div>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-7 lg:flex" aria-label="Primary">
          {navLinks.map((link) => (
            <NavLink
              key={link.label}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `text-sm font-medium transition-colors ${
                  isActive && link.end
                    ? 'text-[#18181B]'
                    : 'text-[#52525B] hover:text-[#18181B]'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
          {isAdmin && (
            <NavLink
              to="/admin"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#9A5B32]/30 bg-[#F5EBE3] px-3 py-1 text-xs font-semibold text-[#9A5B32] transition hover:bg-[#ecdcd0]"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin
            </NavLink>
          )}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Expandable search */}
          <div className="relative flex items-center">
            {searchOpen ? (
              <form
                onSubmit={handleSearch}
                className="flex items-center rounded-full border border-[#E4E2DC] bg-white px-3 py-1.5 shadow-sm"
              >
                <Search className="h-4 w-4 shrink-0 text-zinc-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search products..."
                  autoFocus
                  className="ml-2 w-36 bg-transparent text-sm text-[#18181B] outline-none placeholder:text-zinc-400 sm:w-48"
                />
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  className="ml-1 text-zinc-400 hover:text-zinc-700"
                  aria-label="Close search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="rounded-full p-2 text-[#18181B] transition hover:bg-[#F4F3F0]"
                aria-label="Search products"
              >
                <Search className="h-5 w-5" />
              </button>
            )}
          </div>

          {/* Account dropdown */}
          <div className="relative">
            {isAuthenticated ? (
              <>
                <button
                  type="button"
                  onClick={() => setAccountOpen((o) => !o)}
                  className="inline-flex items-center gap-2 rounded-full p-2 text-sm font-medium text-[#18181B] transition hover:bg-[#F4F3F0] sm:px-3"
                  aria-label="Account menu"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#18181B] text-xs font-semibold text-white">
                    {user?.name?.charAt(0).toUpperCase()}
                  </span>
                  <span className="hidden max-w-[100px] truncate sm:inline">
                    {user?.name?.split(' ')[0]}
                  </span>
                </button>
                {accountOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setAccountOpen(false)}
                    />
                    <div className="animate-fade-up absolute right-0 z-20 mt-2 w-56 rounded-2xl border border-[#E4E2DC] bg-white p-2 shadow-xl">
                      <div className="border-b border-[#E4E2DC] px-3 py-2.5">
                        <p className="truncate text-sm font-semibold text-[#18181B]">
                          {user?.name}
                        </p>
                        <p className="truncate text-xs text-[#71717A]">{user?.email}</p>
                      </div>
                      <div className="py-1">
                        <Link
                          to="/profile"
                          onClick={() => setAccountOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-[#18181B] transition hover:bg-[#F4F3F0]"
                        >
                          <User className="h-4 w-4 text-zinc-500" />
                          Profile Settings
                        </Link>
                        <Link
                          to="/orders"
                          onClick={() => setAccountOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-[#18181B] transition hover:bg-[#F4F3F0]"
                        >
                          <Package className="h-4 w-4 text-zinc-500" />
                          My Orders
                        </Link>
                        {isAdmin && (
                          <Link
                            to="/admin"
                            onClick={() => setAccountOpen(false)}
                            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[#9A5B32] transition hover:bg-[#F5EBE3]"
                          >
                            <ShieldCheck className="h-4 w-4" />
                            Admin Dashboard
                          </Link>
                        )}
                      </div>
                      <div className="border-t border-[#E4E2DC] pt-1">
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-red-700 transition hover:bg-red-50"
                        >
                          <LogOut className="h-4 w-4" />
                          Sign Out
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium text-[#18181B] transition hover:bg-[#F4F3F0]"
              >
                <User className="h-4 w-4" />
                <span className="hidden sm:inline">Sign In</span>
              </Link>
            )}
          </div>

          {/* Cart button */}
          <button
            type="button"
            onClick={openDrawer}
            className="relative inline-flex items-center gap-1.5 rounded-full bg-[#18181B] px-3.5 py-2 text-sm font-medium text-white transition hover:bg-[#27272A]"
            aria-label={`Open shopping cart with ${itemCount} items`}
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="tabular-nums" data-testid="cart-badge">
              {itemCount}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile drawer menu */}
      {mobileOpen && (
        <div className="border-t border-[#E4E2DC] bg-[#FAF9F7] px-4 py-4 lg:hidden">
          <form onSubmit={handleSearch} className="mb-4 flex items-center rounded-xl border border-[#E4E2DC] bg-white px-3 py-2">
            <Search className="h-4 w-4 text-zinc-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products..."
              className="ml-2 w-full bg-transparent text-sm outline-none"
            />
          </form>
          <nav className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                to={link.to}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-medium text-[#18181B] hover:bg-[#F4F3F0]"
              >
                {link.label}
              </Link>
            ))}
            <Link
              to="/cart"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2.5 text-sm font-medium text-[#18181B] hover:bg-[#F4F3F0]"
            >
              Shopping Cart ({itemCount})
            </Link>
            {isAdmin && (
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-semibold text-[#9A5B32] hover:bg-[#F5EBE3]"
              >
                Admin Dashboard
              </Link>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}

