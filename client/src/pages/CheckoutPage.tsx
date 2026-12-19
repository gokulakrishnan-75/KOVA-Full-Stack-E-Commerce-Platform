import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CreditCard,
  Smartphone,
  Banknote,
  ShieldCheck,
  Loader2,
  ShoppingBag,
  Info,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { createOrder } from '../services/orderService';
import type { PaymentMethod, ShippingAddress } from '../types';
import { extractApiError, formatCurrency } from '../utils/format';
import { getLineSubtotal } from '../utils/cart';
import { EmptyState, ErrorBanner } from '../components/Feedback';

type FieldErrors = Partial<Record<keyof ShippingAddress, string>>;

function validateShipping(values: ShippingAddress): FieldErrors {
  const errors: FieldErrors = {};
  if (values.name.trim().length < 2) errors.name = 'Please enter your full name.';
  if (!/^\S+@\S+\.\S+$/.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }
  if (values.phone.trim().length < 7) {
    errors.phone = 'Please enter a valid phone number.';
  }
  if (values.address.trim().length < 5) {
    errors.address = 'Please enter your street delivery address.';
  }
  if (values.city.trim().length < 2) errors.city = 'City is required.';
  if (values.state.trim().length < 2) errors.state = 'State / Province is required.';
  if (values.postalCode.trim().length < 3) {
    errors.postalCode = 'Postal code is required.';
  }
  return errors;
}

const PAYMENT_OPTIONS: Array<{
  id: PaymentMethod;
  title: string;
  description: string;
  icon: typeof CreditCard;
}> = [
  {
    id: 'card_mock',
    title: 'Simulated Card Payment',
    description: 'Instant demo approval — no card numbers collected.',
    icon: CreditCard,
  },
  {
    id: 'upi_mock',
    title: 'Simulated Instant Pay (UPI)',
    description: 'Instant mock wallet confirmation for testing.',
    icon: Smartphone,
  },
  {
    id: 'cod',
    title: 'Cash on Delivery',
    description: 'Simulated pay-on-arrival option.',
    icon: Banknote,
  },
];

export function CheckoutPage() {
  const { user } = useAuth();
  const { items, subtotal, shippingFee, tax, total, clearCart } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [shipping, setShipping] = useState<ShippingAddress>({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: user?.address?.street || '',
    city: user?.address?.city || '',
    state: user?.address?.state || '',
    postalCode: user?.address?.postalCode || '',
  });
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card_mock');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <EmptyState
          icon={<ShoppingBag className="h-6 w-6" />}
          title="Nothing to check out yet"
          description="Add at least one item to your shopping bag before proceeding to checkout."
          action={
            <Link
              to="/products"
              className="rounded-full bg-[#18181B] px-6 py-3 text-sm font-semibold text-white hover:bg-[#27272A]"
            >
              Explore Products
            </Link>
          }
        />
      </div>
    );
  }

  const handleChange = (field: keyof ShippingAddress, value: string) => {
    setShipping((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const errors = validateShipping(shipping);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setSubmitError('Please fix the highlighted delivery fields before placing your order.');
      return;
    }

    setSubmitting(true);
    try {
      const order = await createOrder({
        items: items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
        shippingAddress: shipping,
        paymentMethod,
      });

      clearCart();
      showToast(`Order ${order.orderNumber} placed successfully!`, 'success');
      navigate(`/orders/${order.id}`, { state: { justPlaced: true, order } });
    } catch (err) {
      setSubmitError(extractApiError(err, 'Could not place your order. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  const inputCls = (field: keyof ShippingAddress) =>
    `mt-1.5 w-full rounded-xl border bg-white px-4 py-2.5 text-sm text-[#18181B] outline-none transition placeholder:text-zinc-400 ${
      fieldErrors[field]
        ? 'border-red-400 focus:border-red-600'
        : 'border-[#E4E2DC] focus:border-[#18181B]'
    }`;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-[#E4E2DC] pb-6">
        <p className="text-xs font-semibold tracking-widest text-[#9A5B32] uppercase">
          Checkout
        </p>
        <h1 className="mt-1 text-3xl font-bold text-[#18181B]">Complete Your Order</h1>
      </div>

      {/* Educational disclaimer */}
      <div className="mt-6 flex items-start gap-3 rounded-2xl border border-[#D8C5B4] bg-[#F5EBE3]/70 px-5 py-3.5 text-xs text-[#6B3F22]">
        <Info className="mt-0.5 h-4 w-4 shrink-0" />
        <p>
          <strong>Educational Demo Checkout:</strong> Payments are simulated for this project. Do not enter real credit card numbers or banking credentials.
        </p>
      </div>

      {submitError && (
        <div className="mt-6">
          <ErrorBanner message={submitError} />
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="mt-8 grid gap-10 lg:grid-cols-12">
        {/* Form column */}
        <div className="space-y-8 lg:col-span-7">
          <section className="rounded-3xl border border-[#E4E2DC] bg-white p-6 sm:p-8">
            <h2 className="text-lg font-bold text-[#18181B]">Delivery Details</h2>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="ship-name" className="text-xs font-semibold text-[#52525B]">
                  Full Name *
                </label>
                <input
                  id="ship-name"
                  type="text"
                  value={shipping.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  placeholder="Alex Morgan"
                  className={inputCls('name')}
                />
                {fieldErrors.name && (
                  <p className="mt-1 text-xs text-red-600">{fieldErrors.name}</p>
                )}
              </div>

              <div>
                <label htmlFor="ship-email" className="text-xs font-semibold text-[#52525B]">
                  Email Address *
                </label>
                <input
                  id="ship-email"
                  type="email"
                  value={shipping.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  placeholder="alex@example.com"
                  className={inputCls('email')}
                />
                {fieldErrors.email && (
                  <p className="mt-1 text-xs text-red-600">{fieldErrors.email}</p>
                )}
              </div>

              <div>
                <label htmlFor="ship-phone" className="text-xs font-semibold text-[#52525B]">
                  Phone Number *
                </label>
                <input
                  id="ship-phone"
                  type="tel"
                  value={shipping.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  placeholder="+1 555 014 2288"
                  className={inputCls('phone')}
                />
                {fieldErrors.phone && (
                  <p className="mt-1 text-xs text-red-600">{fieldErrors.phone}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="ship-address" className="text-xs font-semibold text-[#52525B]">
                  Street Address *
                </label>
                <input
                  id="ship-address"
                  type="text"
                  value={shipping.address}
                  onChange={(e) => handleChange('address', e.target.value)}
                  placeholder="420 Market Street, Apt 5B"
                  className={inputCls('address')}
                />
                {fieldErrors.address && (
                  <p className="mt-1 text-xs text-red-600">{fieldErrors.address}</p>
                )}
              </div>

              <div>
                <label htmlFor="ship-city" className="text-xs font-semibold text-[#52525B]">
                  City *
                </label>
                <input
                  id="ship-city"
                  type="text"
                  value={shipping.city}
                  onChange={(e) => handleChange('city', e.target.value)}
                  placeholder="San Francisco"
                  className={inputCls('city')}
                />
                {fieldErrors.city && (
                  <p className="mt-1 text-xs text-red-600">{fieldErrors.city}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="ship-state" className="text-xs font-semibold text-[#52525B]">
                    State *
                  </label>
                  <input
                    id="ship-state"
                    type="text"
                    value={shipping.state}
                    onChange={(e) => handleChange('state', e.target.value)}
                    placeholder="CA"
                    className={inputCls('state')}
                  />
                  {fieldErrors.state && (
                    <p className="mt-1 text-xs text-red-600">{fieldErrors.state}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="ship-postal" className="text-xs font-semibold text-[#52525B]">
                    Postal Code *
                  </label>
                  <input
                    id="ship-postal"
                    type="text"
                    value={shipping.postalCode}
                    onChange={(e) => handleChange('postalCode', e.target.value)}
                    placeholder="94105"
                    className={inputCls('postalCode')}
                  />
                  {fieldErrors.postalCode && (
                    <p className="mt-1 text-xs text-red-600">{fieldErrors.postalCode}</p>
                  )}
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-3xl border border-[#E4E2DC] bg-white p-6 sm:p-8">
            <h2 className="text-lg font-bold text-[#18181B]">Simulated Payment Method</h2>
            <p className="mt-1 text-xs text-[#71717A]">
              Choose how this mock order should be marked upon confirmation.
            </p>
            <div className="mt-5 space-y-3">
              {PAYMENT_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const active = paymentMethod === opt.id;
                return (
                  <label
                    key={opt.id}
                    className={`flex cursor-pointer items-start gap-3.5 rounded-2xl border p-4 transition ${
                      active
                        ? 'border-[#18181B] bg-[#FAF9F7] ring-1 ring-[#18181B]'
                        : 'border-[#E4E2DC] bg-white hover:border-zinc-400'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={opt.id}
                      checked={active}
                      onChange={() => setPaymentMethod(opt.id)}
                      className="mt-1 accent-[#18181B]"
                    />
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F4F3F0] text-[#18181B]">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#18181B]">{opt.title}</p>
                      <p className="text-xs text-[#71717A]">{opt.description}</p>
                    </div>
                  </label>
                );
              })}
            </div>
          </section>
        </div>

        {/* Summary column */}
        <aside className="lg:col-span-5">
          <div className="sticky top-28 rounded-3xl border border-[#E4E2DC] bg-white p-6 sm:p-8">
            <h2 className="text-lg font-bold text-[#18181B]">Order Summary</h2>

            <ul className="mt-5 max-h-72 divide-y divide-[#E4E2DC] overflow-y-auto pr-1">
              {items.map((item) => (
                <li key={item.productId} className="flex items-center gap-3.5 py-3">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-14 w-14 rounded-xl bg-[#F4F3F0] object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-[#18181B]">
                      {item.name}
                    </p>
                    <p className="text-xs text-[#71717A]">
                      Qty {item.quantity} &times; {formatCurrency(item.finalUnitPrice)}
                    </p>
                  </div>
                  <span className="text-sm font-semibold tabular-nums text-[#18181B]">
                    {formatCurrency(getLineSubtotal(item))}
                  </span>
                </li>
              ))}
            </ul>

            <dl className="mt-5 space-y-2.5 border-t border-[#E4E2DC] pt-5 text-sm">
              <div className="flex justify-between text-[#52525B]">
                <dt>Subtotal</dt>
                <dd className="font-medium tabular-nums text-[#18181B]">
                  {formatCurrency(subtotal)}
                </dd>
              </div>
              <div className="flex justify-between text-[#52525B]">
                <dt>Shipping</dt>
                <dd className="font-medium tabular-nums text-[#18181B]">
                  {shippingFee === 0 ? 'Free' : formatCurrency(shippingFee)}
                </dd>
              </div>
              <div className="flex justify-between text-[#52525B]">
                <dt>Tax (8%)</dt>
                <dd className="font-medium tabular-nums text-[#18181B]">
                  {formatCurrency(tax)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-[#E4E2DC] pt-3 text-base font-bold text-[#18181B]">
                <dt>Order Total</dt>
                <dd className="tabular-nums">{formatCurrency(total)}</dd>
              </div>
            </dl>

            <button
              type="submit"
              disabled={submitting}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[#18181B] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#27272A] disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Placing Order...
                </>
              ) : (
                <>
                  <ShieldCheck className="h-4 w-4" />
                  Place Demo Order &middot; {formatCurrency(total)}
                </>
              )}
            </button>
          </div>
        </aside>
      </form>
    </div>
  );
}

