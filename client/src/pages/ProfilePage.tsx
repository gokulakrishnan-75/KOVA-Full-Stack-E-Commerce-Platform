import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Loader2, Save, Package, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { extractApiError } from '../utils/format';
import { ErrorBanner } from '../components/Feedback';

export function ProfilePage() {
  const { user, updateProfile, isAdmin } = useAuth();
  const { showToast } = useToast();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [street, setStreet] = useState(user?.address?.street || '');
  const [city, setCity] = useState(user?.address?.city || '');
  const [stateVal, setStateVal] = useState(user?.address?.state || '');
  const [postalCode, setPostalCode] = useState(user?.address?.postalCode || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError('Name must be at least 2 characters.');
      return;
    }

    setSaving(true);
    try {
      await updateProfile({
        name: name.trim(),
        phone: phone.trim(),
        address: {
          street: street.trim(),
          city: city.trim(),
          state: stateVal.trim(),
          postalCode: postalCode.trim(),
        },
      });
      showToast('Profile updated successfully.', 'success');
    } catch (err) {
      setError(extractApiError(err, 'Failed to update profile.'));
    } finally {
      setSaving(false);
    }
  };

  const inputCls =
    'mt-1.5 w-full rounded-xl border border-[#E4E2DC] bg-white px-4 py-2.5 text-sm text-[#18181B] outline-none transition focus:border-[#18181B]';

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E4E2DC] pb-6">
        <div>
          <p className="text-xs font-semibold tracking-widest text-[#9A5B32] uppercase">
            Account
          </p>
          <h1 className="mt-1 text-3xl font-bold text-[#18181B]">Profile Settings</h1>
          <p className="mt-1 text-sm text-[#71717A]">{user?.email}</p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/orders"
            className="inline-flex items-center gap-2 rounded-full border border-[#E4E2DC] bg-white px-4 py-2 text-xs font-semibold text-[#18181B] hover:bg-[#F4F3F0]"
          >
            <Package className="h-3.5 w-3.5" />
            My Orders
          </Link>
          {isAdmin && (
            <Link
              to="/admin"
              className="inline-flex items-center gap-2 rounded-full bg-[#F5EBE3] px-4 py-2 text-xs font-semibold text-[#9A5B32] hover:bg-[#ecdcd0]"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin Panel
            </Link>
          )}
        </div>
      </div>

      {error && (
        <div className="mt-6">
          <ErrorBanner message={error} />
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="mt-8 rounded-3xl border border-[#E4E2DC] bg-white p-6 sm:p-8"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="prof-name" className="text-xs font-semibold text-[#52525B]">
              Full Name
            </label>
            <input
              id="prof-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={inputCls}
            />
          </div>

          <div>
            <label htmlFor="prof-email" className="text-xs font-semibold text-[#52525B]">
              Email Address (read-only)
            </label>
            <input
              id="prof-email"
              type="email"
              value={user?.email || ''}
              disabled
              className="mt-1.5 w-full cursor-not-allowed rounded-xl border border-[#E4E2DC] bg-[#F4F3F0] px-4 py-2.5 text-sm text-[#71717A]"
            />
          </div>

          <div>
            <label htmlFor="prof-phone" className="text-xs font-semibold text-[#52525B]">
              Phone Number
            </label>
            <input
              id="prof-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+1 555 014 2288"
              className={inputCls}
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-[#52525B]">Account Role</label>
            <div className="mt-1.5 flex h-[42px] items-center rounded-xl border border-[#E4E2DC] bg-[#FAF9F7] px-4 text-xs font-semibold tracking-wider text-[#18181B] uppercase">
              {user?.role}
            </div>
          </div>

          <div className="sm:col-span-2">
            <h2 className="mt-2 text-sm font-bold text-[#18181B]">
              Default Shipping Address
            </h2>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="prof-street" className="text-xs font-semibold text-[#52525B]">
              Street Address
            </label>
            <input
              id="prof-street"
              type="text"
              value={street}
              onChange={(e) => setStreet(e.target.value)}
              placeholder="420 Market Street, Suite 5B"
              className={inputCls}
            />
          </div>

          <div>
            <label htmlFor="prof-city" className="text-xs font-semibold text-[#52525B]">
              City
            </label>
            <input
              id="prof-city"
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className={inputCls}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="prof-state" className="text-xs font-semibold text-[#52525B]">
                State
              </label>
              <input
                id="prof-state"
                type="text"
                value={stateVal}
                onChange={(e) => setStateVal(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label htmlFor="prof-postal" className="text-xs font-semibold text-[#52525B]">
                Postal Code
              </label>
              <input
                id="prof-postal"
                type="text"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                className={inputCls}
              />
            </div>
          </div>
        </div>

        <div className="mt-8 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-full bg-[#18181B] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#27272A] disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save Changes
          </button>
        </div>
      </form>
    </div>
  );
}

