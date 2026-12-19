import { Link } from 'react-router-dom';
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight, ArrowLeft } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatCurrency } from '../utils/format';
import { FREE_SHIPPING_THRESHOLD, getLineSubtotal } from '../utils/cart';
import { EmptyState } from '../components/Feedback';

export function CartPage() {
  const {
    items,
    itemCount,
    subtotal,
    savings,
    shippingFee,
    tax,
    total,
    freeShippingRemaining,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <EmptyState
          icon={<ShoppingBag className="h-6 w-6" />}
          title="Your shopping bag is empty"
          description="Looks like you haven't added any items yet. Explore our latest electronics, audio, and workspace products."
          action={
            <Link
              to="/products"
              className="inline-flex items-center gap-2 rounded-full bg-[#18181B] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#27272A]"
            >
              Start Shopping
              <ArrowRight className="h-4 w-4" />
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E4E2DC] pb-6">
        <div>
          <h1 className="text-3xl font-bold text-[#18181B]">Shopping Bag</h1>
          <p className="mt-1 text-sm text-[#71717A]">
            {itemCount} item{itemCount === 1 ? '' : 's'} in your bag
          </p>
        </div>
        <button
          type="button"
          onClick={clearCart}
          className="text-xs font-semibold text-red-700 hover:underline"
        >
          Clear Bag
        </button>
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-12">
        {/* Items */}
        <div className="space-y-4 lg:col-span-8">
          {freeShippingRemaining > 0 ? (
            <div className="rounded-2xl border border-[#E4E2DC] bg-[#F4F3F0] px-5 py-3.5 text-sm text-[#52525B]">
              Add{' '}
              <strong className="text-[#18181B]">
                {formatCurrency(freeShippingRemaining)}
              </strong>{' '}
              more to unlock complimentary shipping (orders over {formatCurrency(FREE_SHIPPING_THRESHOLD)}).
            </div>
          ) : (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-3.5 text-sm font-medium text-emerald-800">
              Your order qualifies for complimentary express shipping.
            </div>
          )}

          <div className="divide-y divide-[#E4E2DC] overflow-hidden rounded-3xl border border-[#E4E2DC] bg-white">
            {items.map((item) => (
              <div
                key={item.productId}
                className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center"
              >
                <Link
                  to={`/products/${item.productId}`}
                  className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-[#F4F3F0]"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-full w-full object-cover"
                  />
                </Link>

                <div className="min-w-0 flex-1">
                  <p className="font-mono text-[11px] text-[#71717A]">{item.sku}</p>
                  <Link
                    to={`/products/${item.productId}`}
                    className="mt-0.5 block text-base font-semibold text-[#18181B] hover:text-[#9A5B32]"
                  >
                    {item.name}
                  </Link>
                  <div className="mt-1 flex items-baseline gap-2 text-sm">
                    <span className="font-medium tabular-nums text-[#18181B]">
                      {formatCurrency(item.finalUnitPrice)}
                    </span>
                    {item.discount > 0 && (
                      <span className="text-xs tabular-nums text-zinc-400 line-through">
                        {formatCurrency(item.unitPrice)}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-6 sm:justify-end">
                  <div className="inline-flex items-center rounded-full border border-[#E4E2DC] bg-[#FAF9F7]">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                      className="p-2 text-zinc-600 hover:text-[#18181B]"
                      aria-label={`Decrease quantity of ${item.name}`}
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span
                      className="min-w-[32px] text-center text-sm font-semibold tabular-nums"
                      data-testid={`qty-${item.productId}`}
                    >
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                      disabled={item.quantity >= item.stock}
                      className="p-2 text-zinc-600 hover:text-[#18181B] disabled:opacity-30"
                      aria-label={`Increase quantity of ${item.name}`}
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="w-24 text-right">
                    <p
                      className="text-base font-bold tabular-nums text-[#18181B]"
                      data-testid={`subtotal-${item.productId}`}
                    >
                      {formatCurrency(getLineSubtotal(item))}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeFromCart(item.productId)}
                    className="rounded-lg p-2 text-zinc-400 transition hover:bg-red-50 hover:text-red-600"
                    aria-label={`Remove ${item.name}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <Link
            to="/products"
            className="inline-flex items-center gap-2 pt-2 text-sm font-semibold text-[#52525B] hover:text-[#18181B]"
          >
            <ArrowLeft className="h-4 w-4" />
            Continue Shopping
          </Link>
        </div>

        {/* Summary */}
        <aside className="lg:col-span-4">
          <div className="sticky top-28 rounded-3xl border border-[#E4E2DC] bg-white p-6">
            <h2 className="text-lg font-bold text-[#18181B]">Order Summary</h2>
            <dl className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between text-[#52525B]">
                <dt>Subtotal ({itemCount} items)</dt>
                <dd className="font-medium tabular-nums text-[#18181B]">
                  {formatCurrency(subtotal)}
                </dd>
              </div>
              {savings > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <dt>Discount Savings</dt>
                  <dd className="font-medium tabular-nums">-{formatCurrency(savings)}</dd>
                </div>
              )}
              <div className="flex justify-between text-[#52525B]">
                <dt>Shipping</dt>
                <dd className="font-medium tabular-nums text-[#18181B]">
                  {shippingFee === 0 ? 'Free' : formatCurrency(shippingFee)}
                </dd>
              </div>
              <div className="flex justify-between text-[#52525B]">
                <dt>Estimated Tax (8%)</dt>
                <dd className="font-medium tabular-nums text-[#18181B]">
                  {formatCurrency(tax)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-[#E4E2DC] pt-3 text-base font-bold text-[#18181B]">
                <dt>Total</dt>
                <dd className="tabular-nums" data-testid="cart-total">
                  {formatCurrency(total)}
                </dd>
              </div>
            </dl>

            <Link
              to="/checkout"
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[#18181B] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#27272A]"
            >
              Proceed to Checkout
              <ArrowRight className="h-4 w-4" />
            </Link>
            <p className="mt-3 text-center text-[11px] text-[#71717A]">
              Final prices and stock are re-verified securely on our server.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

