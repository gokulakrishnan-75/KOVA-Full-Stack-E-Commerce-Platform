import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, ChevronRight, ShoppingBag } from 'lucide-react';
import { fetchMyOrders } from '../services/orderService';
import type { Order } from '../types';
import {
  ORDER_STATUS_META,
  extractApiError,
  formatCurrency,
  formatDate,
} from '../utils/format';
import { EmptyState, ErrorBanner, LoadingSpinner } from '../components/Feedback';

export function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadOrders = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchMyOrders();
      setOrders(data);
    } catch (err) {
      setError(extractApiError(err, 'Could not fetch your order history.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-[#E4E2DC] pb-6">
        <p className="text-xs font-semibold tracking-widest text-[#9A5B32] uppercase">
          Account
        </p>
        <h1 className="mt-1 text-3xl font-bold text-[#18181B]">Order History</h1>
        <p className="mt-1 text-sm text-[#71717A]">
          Track and inspect your previous KOVA orders.
        </p>
      </div>

      <div className="mt-8">
        {error ? (
          <ErrorBanner message={error} onRetry={loadOrders} />
        ) : loading ? (
          <LoadingSpinner label="Loading your orders..." />
        ) : orders.length === 0 ? (
          <EmptyState
            icon={<Package className="h-6 w-6" />}
            title="No orders yet"
            description="Once you place an order, it will appear here with tracking status and receipt details."
            action={
              <Link
                to="/products"
                className="inline-flex items-center gap-2 rounded-full bg-[#18181B] px-6 py-3 text-sm font-semibold text-white hover:bg-[#27272A]"
              >
                <ShoppingBag className="h-4 w-4" />
                Browse Catalog
              </Link>
            }
          />
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const statusMeta = ORDER_STATUS_META[order.status];
              return (
                <Link
                  key={order.id}
                  to={`/orders/${order.id}`}
                  className="group block rounded-3xl border border-[#E4E2DC] bg-white p-5 transition hover:border-zinc-300 hover:shadow-md sm:p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="font-mono text-base font-bold text-[#18181B]">
                        {order.orderNumber}
                      </p>
                      <p className="mt-0.5 text-xs text-[#71717A]">
                        {formatDate(order.createdAt)} &middot;{' '}
                        {order.items.reduce((sum, i) => sum + i.quantity, 0)} item(s)
                      </p>
                    </div>

                    <div className="flex items-center gap-4">
                      <span
                        className={`rounded-full border px-3 py-1 text-xs font-semibold ${statusMeta.className}`}
                      >
                        {statusMeta.label}
                      </span>
                      <span className="text-base font-bold tabular-nums text-[#18181B]">
                        {formatCurrency(order.total)}
                      </span>
                      <ChevronRight className="h-4 w-4 text-zinc-400 transition group-hover:translate-x-0.5 group-hover:text-[#18181B]" />
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {order.items.slice(0, 4).map((item) => (
                      <div
                        key={item.product + item.sku}
                        className="flex items-center gap-2 rounded-xl bg-[#FAF9F7] px-2.5 py-1.5"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-8 w-8 rounded-lg object-cover"
                        />
                        <span className="max-w-[160px] truncate text-xs font-medium text-[#18181B]">
                          {item.name} &times;{item.quantity}
                        </span>
                      </div>
                    ))}
                    {order.items.length > 4 && (
                      <span className="self-center px-2 text-xs text-[#71717A]">
                        +{order.items.length - 4} more
                      </span>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

