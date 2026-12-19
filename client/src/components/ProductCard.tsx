import { Link } from 'react-router-dom';
import { Star, Plus, ShoppingBag } from 'lucide-react';
import type { Product } from '../types';
import { formatCurrency } from '../utils/format';
import { getDiscountedPrice } from '../utils/cart';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart } = useCart();
  const { showToast } = useToast();

  const finalPrice = product.finalPrice ?? getDiscountedPrice(product.price, product.discount);
  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= 5;

  const handleQuickAdd = () => {
    const res = addToCart(product, 1);
    if (res.ok) {
      showToast(`Added "${product.name}" to your bag.`, 'success');
    } else if (res.message) {
      showToast(res.message, 'error');
    }
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#E4E2DC] bg-white transition-all duration-300 hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-[0_14px_34px_-12px_rgba(24,24,27,0.12)]">
      {/* Image */}
      <div className="relative aspect-square overflow-hidden bg-[#F4F3F0]">
        <Link to={`/products/${product.id}`} className="block h-full w-full">
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        </Link>

        {/* Badges */}
        <div className="pointer-events-none absolute top-3 left-3 flex flex-col gap-1.5">
          {isOutOfStock ? (
            <span className="rounded-full bg-[#18181B] px-2.5 py-1 text-[11px] font-semibold tracking-wide text-white">
              Out of Stock
            </span>
          ) : product.discount > 0 ? (
            <span className="rounded-full bg-[#9A5B32] px-2.5 py-1 text-[11px] font-semibold tracking-wide text-white">
              -{product.discount}%
            </span>
          ) : null}
          {isLowStock && (
            <span className="rounded-full border border-amber-200 bg-amber-50/95 px-2.5 py-0.5 text-[10px] font-semibold text-amber-800 backdrop-blur-sm">
              Only {product.stock} left
            </span>
          )}
        </div>

        {/* Hover Quick Add button */}
        <button
          type="button"
          onClick={handleQuickAdd}
          disabled={isOutOfStock}
          aria-label={`Add ${product.name} to cart`}
          className="absolute right-3 bottom-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#18181B] text-white shadow-md transition-all duration-200 hover:bg-[#9A5B32] disabled:cursor-not-allowed disabled:bg-zinc-300 sm:opacity-0 sm:group-hover:opacity-100"
        >
          {isOutOfStock ? <ShoppingBag className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
        </button>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-xs text-[#71717A]">
          <span className="font-medium tracking-wide uppercase">{product.category}</span>
          <span className="inline-flex items-center gap-1 font-medium text-[#18181B]">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            {product.rating.toFixed(1)}
          </span>
        </div>

        <Link
          to={`/products/${product.id}`}
          className="mt-1.5 line-clamp-2 text-[15px] font-semibold leading-snug text-[#18181B] transition-colors hover:text-[#9A5B32]"
        >
          {product.name}
        </Link>

        <div className="mt-auto flex items-baseline justify-between gap-2 pt-3">
          <div className="flex items-baseline gap-2">
            <span className="text-base font-bold tabular-nums text-[#18181B]">
              {formatCurrency(finalPrice)}
            </span>
            {product.discount > 0 && (
              <span className="text-xs tabular-nums text-zinc-400 line-through">
                {formatCurrency(product.price)}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleQuickAdd}
            disabled={isOutOfStock}
            className="text-xs font-semibold text-[#18181B] underline-offset-4 transition hover:text-[#9A5B32] hover:underline disabled:cursor-not-allowed disabled:text-zinc-400 disabled:no-underline"
          >
            {isOutOfStock ? 'Sold Out' : 'Add'}
          </button>
        </div>
      </div>
    </article>
  );
}

