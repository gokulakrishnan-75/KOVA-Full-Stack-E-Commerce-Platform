import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { CheckCircle2, ArrowLeft, MapPin, CreditCard, Package } from 'lucide-react';
import { fetchOrderById } from '../services/orderService';
import type { Order } from '../types';
import {
  ORDER_STATUS_META,
  PAYMENT_METHOD_LABELS,
  extractApiError,
  formatCurrency,
  formatDateTime,
} from '../utils/format';
import { ErrorBanner, LoadingSpinner } from '../components/Feedback';

export function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const state = location.state as { justPlaced?: boolean; order?: Order } | null;

  const [order, setOrder] = useState<Order | null>(state?.order ?? null);
  const [loading, setLoading] = useState(!state?.order);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    if (state?.order && state.order.id === id) {
      setOrder(state.order);
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);
    setError(null);
    fetchOrderById(id)
      .then((res) => {
        if (active) setOrder(res);
      })
      .catch((err) => {
        if (active) setError(extractApiError(err, 'Could not load order details.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, state?.order]);

  if (loading) {
    return <LoadingSpinner label="Loading order details..." className="py-28" />;
  }

  if (error || !order) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20">
        <ErrorBanner message={error || 'Order not found.'} />
        <Link
          to="/orders"
          className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#18181B] hover:text-[#9A5B32]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to My Orders
        </Link>
      </div>
    );
  }

  const statusMeta = ORDER_STATUS_META[order.status];

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/orders"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#52525B] hover:text-[#18181B]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to My Orders
      </Link>

      {state?.justPlaced && (
        <div className="animate-fade-up mt-6 flex items-start gap-4 rounded-3xl border border-emerald-200 bg-emerald-50 p-6">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-emerald-950">Order Confirmed</h1>
            <p className="mt-1 text-sm text-emerald-900">
              Thank you for your order! Confirmation number{' '}
              <strong className="font-mono">{order.orderNumber}</strong> has been saved to your account.
            </p>
          </div>
        </div>
      )}

      <div className="mt-6 rounded-3xl border border-[#E4E2DC] bg-white p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E4E2DC] pb-6">
          <div>
            <p className="text-xs font-semibold tracking-wider text-[#71717A] uppercase">
              Order ID
            </p>
            <h2 className="mt-1 font-mono text-2xl font-bold text-[#18181B]">
              {order.orderNumber}
            </h2>
            <p className="mt-1 text-xs text-[#71717A]">
              Placed on {formatDateTime(order.createdAt)}
            </p>
          </div>
          <span
            className={`inline-flex items-center rounded-full border px-3.5 py-1 text-xs font-semibold ${statusMeta.className}`}
          >
            {statusMeta.label}
          </span>
        </div>

        {/* Ordered Items */}
        <div className="mt-6">
          <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-[#18181B] uppercase">
            <Package className="h-4 w-4" />
            Items ({order.items.reduce((sum, i) => sum + i.quantity, 0)})
          </div>
          <ul className="mt-4 divide-y divide-[#E4E2DC]">
            {order.items.map((item) => (
              <li key={item.product + item.sku} className="flex items-center gap-4 py-4">
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-16 w-16 rounded-xl bg-[#F4F3F0] object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-[#18181B]">{item.name}</p>
                  <p className="text-xs text-[#71717A]">
                    SKU: {item.sku} &middot; Qty {item.quantity} &times;{' '}
                    {formatCurrency(item.finalUnitPrice)}
                  </p>
                </div>
                <span className="text-sm font-bold tabular-nums text-[#18181B]">
                  {formatCurrency(item.lineTotal)}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Delivery & Payment + Totals */}
        <div className="mt-8 grid gap-6 border-t border-[#E4E2DC] pt-6 sm:grid-cols-2">
          <div className="space-y-4">
            <div className="rounded-2xl bg-[#FAF9F7] p-4">
              <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-[#18181B] uppercase">
                <MapPin className="h-3.5 w-3.5" />
                Delivery Address
              </div>
              <p className="mt-2 text-sm font-semibold text-[#18181B]">
                {order.shippingAddress.name}
              </p>
              <p className="text-sm text-[#52525B]">{order.shippingAddress.address}</p>
              <p className="text-sm text-[#52525B]">
                {order.shippingAddress.city}, {order.shippingAddress.state}{' '}
                {order.shippingAddress.postalCode}
              </p>
              <p className="mt-1 text-xs text-[#71717A]">
                {order.shippingAddress.email} &middot; {order.shippingAddress.phone}
              </p>
            </div>

            <div className="rounded-2xl bg-[#FAF9F7] p-4">
              <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-[#18181B] uppercase">
                <CreditCard className="h-3.5 w-3.5" />
                Payment
              </div>
              <p className="mt-2 text-sm font-medium text-[#18181B]">
                {PAYMENT_METHOD_LABELS[order.paymentMethod]}
              </p>
              <p className="mt-0.5 text-xs text-[#71717A]">
                Status:{' '}
                {order.paymentStatus === 'simulated_paid'
                  ? 'Paid (Simulated)'
                  : 'Pending Cash on Delivery'}
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-[#FAF9F7] p-5">
            <h3 className="text-xs font-bold tracking-wider text-[#18181B] uppercase">
              Amount Summary
            </h3>
            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between text-[#52525B]">
                <dt>Subtotal</dt>
                <dd className="tabular-nums font-medium text-[#18181B]">
                  {formatCurrency(order.subtotal)}
                </dd>
              </div>
              <div className="flex justify-between text-[#52525B]">
                <dt>Shipping</dt>
                <dd className="tabular-nums font-medium text-[#18181B]">
                  {order.shippingFee === 0 ? 'Free' : formatCurrency(order.shippingFee)}
                </dd>
              </div>
              <div className="flex justify-between text-[#52525B]">
                <dt>Tax</dt>
                <dd className="tabular-nums font-medium text-[#18181B]">
                  {formatCurrency(order.tax)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-[#E4E2DC] pt-3 text-base font-bold text-[#18181B]">
                <dt>Total Paid</dt>
                <dd className="tabular-nums">{formatCurrency(order.total)}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}

