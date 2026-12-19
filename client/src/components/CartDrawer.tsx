import { Link } from 'react-router-dom';
import { X, Minus, Plus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatCurrency } from '../utils/format';
import { FREE_SHIPPING_THRESHOLD, getLineSubtotal } from '../utils/cart';

export function CartDrawer() {
  const {
    items,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeFromCart,
    subtotal,
    shippingFee,
    total,
    itemCount,
    freeShippingRemaining,
  } = useCart();

  if (!isDrawerOpen) return null;

  const shippingProgress = Math.min(
    100,
    Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100)
  );

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping cart">
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-[2px] transition-opacity"
        onClick={closeDrawer}
      />

      <aside className="animate-slide-in-right relative flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E4E2DC] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#18181B]" />
            <h2 className="text-base font-bold text-[#18181B]">
              Your Bag ({itemCount})
            </h2>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            className="rounded-full p-2 text-zinc-500 transition hover:bg-[#F4F3F0] hover:text-[#18181B]"
            aria-label="Close cart drawer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Free shipping indicator */}
        {items.length > 0 && (
          <div className="border-b border-[#E4E2DC] bg-[#FAF9F7] px-6 py-3">
            <p className="text-xs font-medium text-[#52525B]">
              {freeShippingRemaining > 0 ? (
                <>
                  Add <strong className="text-[#18181B]">{formatCurrency(freeShippingRemaining)}</strong> more for complimentary shipping.
                </>
              ) : (
                <span className="font-semibold text-emerald-700">
                  Complimentary express shipping unlocked.
                </span>
              )}
            </p>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E4E2DC]">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  freeShippingRemaining === 0 ? 'bg-emerald-600' : 'bg-[#18181B]'
                }`}
                style={{ width: `${shippingProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#F4F3F0] text-zinc-400">
                <ShoppingBag className="h-7 w-7" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-[#18181B]">
                Your bag is empty
              </h3>
              <p className="mt-1 max-w-xs text-sm text-[#71717A]">
                Explore our curated collection of headphones, workspace essentials, and everyday gear.
              </p>
              <Link
                to="/products"
                onClick={closeDrawer}
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#18181B] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#27272A]"
              >
                Browse Products
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-[#E4E2DC]">
              {items.map((item) => (
                <li key={item.productId} className="flex gap-4 py-4">
                  <Link
                    to={`/products/${item.productId}`}
                    onClick={closeDrawer}
                    className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-[#F4F3F0]"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  </Link>

                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={`/products/${item.productId}`}
                        onClick={closeDrawer}
                        className="line-clamp-2 text-sm font-semibold text-[#18181B] hover:text-[#9A5B32]"
                      >
                        {item.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.productId)}
                        className="rounded-md p-1 text-zinc-400 transition hover:bg-red-50 hover:text-red-600"
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <p className="mt-0.5 text-xs tabular-nums text-[#71717A]">
                      {formatCurrency(item.finalUnitPrice)} each
                    </p>

                    <div className="mt-auto flex items-center justify-between pt-2">
                      <div className="inline-flex items-center rounded-full border border-[#E4E2DC] bg-[#FAF9F7]">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                          className="p-1.5 text-zinc-600 hover:text-[#18181B]"
                          aria-label={`Decrease quantity of ${item.name}`}
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="min-w-[26px] text-center text-xs font-semibold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                          disabled={item.quantity >= item.stock}
                          className="p-1.5 text-zinc-600 hover:text-[#18181B] disabled:opacity-30"
                          aria-label={`Increase quantity of ${item.name}`}
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <span className="text-sm font-bold tabular-nums text-[#18181B]">
                        {formatCurrency(getLineSubtotal(item))}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-[#E4E2DC] bg-[#FAF9F7] px-6 py-5">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#52525B]">
                <span>Subtotal</span>
                <span className="tabular-nums font-medium text-[#18181B]">
                  {formatCurrency(subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-[#52525B]">
                <span>Shipping</span>
                <span className="tabular-nums">
                  {shippingFee === 0 ? 'Free' : formatCurrency(shippingFee)}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#E4E2DC] pt-2 text-base font-bold text-[#18181B]">
                <span>Estimated Total</span>
                <span className="tabular-nums">{formatCurrency(total)}</span>
              </div>
            </div>
            <p className="mt-1 text-[11px] text-[#71717A]">
              Includes estimated 8% tax. Final totals verified at order placement.
            </p>
            <div className="mt-4 flex flex-col gap-2">
              <Link
                to="/checkout"
                onClick={closeDrawer}
                className="flex items-center justify-center gap-2 rounded-full bg-[#18181B] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#27272A]"
              >
                Proceed to Checkout
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/cart"
                onClick={closeDrawer}
                className="flex items-center justify-center rounded-full border border-[#E4E2DC] bg-white px-5 py-2.5 text-sm font-medium text-[#18181B] transition hover:bg-[#F4F3F0]"
              >
                View Full Bag
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}

