import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Star,
  Minus,
  Plus,
  ShoppingBag,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Truck,
  ShieldCheck,
} from 'lucide-react';
import { fetchProductById } from '../services/productService';
import type { Product } from '../types';
import { formatCurrency, extractApiError } from '../utils/format';
import { getDiscountedPrice } from '../utils/cart';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { ProductCard } from '../components/ProductCard';
import { ErrorBanner, LoadingSpinner } from '../components/Feedback';

export function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { addToCart } = useCart();
  const { showToast } = useToast();

  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let active = true;
    setLoading(true);
    setError(null);
    setQuantity(1);

    fetchProductById(id)
      .then((res) => {
        if (!active) return;
        setProduct(res.product);
        setRelated(res.related);
      })
      .catch((err) => {
        if (!active) return;
        setError(extractApiError(err, 'Product could not be loaded.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return <LoadingSpinner label="Loading product details..." className="py-32" />;
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20">
        <ErrorBanner message={error || 'Product not found.'} />
        <Link
          to="/products"
          className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#18181B] hover:text-[#9A5B32]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to catalog
        </Link>
      </div>
    );
  }

  const finalPrice = product.finalPrice ?? getDiscountedPrice(product.price, product.discount);
  const isOutOfStock = product.stock <= 0;
  const specEntries = Object.entries(product.specs || {});

  const handleAddToCart = () => {
    const res = addToCart(product, quantity);
    if (res.ok) {
      showToast(`Added ${quantity} × "${product.name}" to your bag.`, 'success');
    } else if (res.message) {
      showToast(res.message, 'error');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-2 text-xs text-[#71717A]">
        <Link to="/" className="hover:text-[#18181B]">
          Home
        </Link>
        <span>/</span>
        <Link to="/products" className="hover:text-[#18181B]">
          Shop
        </Link>
        <span>/</span>
        <Link
          to={`/products?category=${encodeURIComponent(product.category)}`}
          className="hover:text-[#18181B]"
        >
          {product.category}
        </Link>
        <span>/</span>
        <span className="truncate font-medium text-[#18181B]">{product.name}</span>
      </nav>

      {/* Main layout */}
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
        {/* Image */}
        <div className="lg:col-span-6">
          <div className="relative overflow-hidden rounded-3xl border border-[#E4E2DC] bg-[#F4F3F0]">
            <img
              src={product.image}
              alt={product.name}
              className="aspect-square w-full object-cover"
            />
            {product.discount > 0 && !isOutOfStock && (
              <span className="absolute top-4 left-4 rounded-full bg-[#9A5B32] px-3 py-1 text-xs font-bold text-white">
                Save {product.discount}%
              </span>
            )}
          </div>
        </div>

        {/* Info */}
        <div className="flex flex-col lg:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold tracking-widest text-[#9A5B32] uppercase">
              {product.category}
            </span>
            <span className="font-mono text-[#71717A]">SKU: {product.sku}</span>
          </div>

          <h1 className="mt-2.5 text-3xl font-bold leading-tight text-[#18181B] sm:text-4xl">
            {product.name}
          </h1>

          {/* Rating */}
          <div className="mt-3 flex items-center gap-2 text-sm">
            <div className="flex items-center gap-0.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`h-4 w-4 ${
                    i < Math.round(product.rating)
                      ? 'fill-amber-400 text-amber-400'
                      : 'text-zinc-200'
                  }`}
                />
              ))}
            </div>
            <span className="font-semibold text-[#18181B]">{product.rating.toFixed(1)}</span>
            <span className="text-[#71717A]">({product.numReviews} reviews)</span>
          </div>

          {/* Price */}
          <div className="mt-6 flex items-baseline gap-3">
            <span className="text-3xl font-bold tabular-nums text-[#18181B]">
              {formatCurrency(finalPrice)}
            </span>
            {product.discount > 0 && (
              <>
                <span className="text-lg tabular-nums text-zinc-400 line-through">
                  {formatCurrency(product.price)}
                </span>
                <span className="rounded-full bg-[#F5EBE3] px-2.5 py-0.5 text-xs font-semibold text-[#9A5B32]">
                  {product.discount}% OFF
                </span>
              </>
            )}
          </div>

          {/* Stock badge */}
          <div className="mt-5">
            {isOutOfStock ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-semibold text-red-700">
                <XCircle className="h-3.5 w-3.5" />
                Currently out of stock
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
                <CheckCircle2 className="h-3.5 w-3.5" />
                In stock — {product.stock} unit{product.stock === 1 ? '' : 's'} ready to ship
              </span>
            )}
          </div>

          <p className="mt-6 text-sm leading-relaxed text-[#52525B] sm:text-base">
            {product.description}
          </p>

          {/* Add to cart controls */}
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center rounded-full border border-[#E4E2DC] bg-white px-2 py-1">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={isOutOfStock || quantity <= 1}
                className="rounded-full p-2 text-zinc-600 transition hover:bg-[#F4F3F0] hover:text-[#18181B] disabled:opacity-30"
                aria-label="Decrease quantity"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="min-w-[40px] text-center text-sm font-bold tabular-nums">
                {isOutOfStock ? 0 : quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                disabled={isOutOfStock || quantity >= product.stock}
                className="rounded-full p-2 text-zinc-600 transition hover:bg-[#F4F3F0] hover:text-[#18181B] disabled:opacity-30"
                aria-label="Increase quantity"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleAddToCart}
              disabled={isOutOfStock}
              className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#18181B] px-8 py-3.5 text-sm font-semibold text-white transition hover:bg-[#27272A] disabled:cursor-not-allowed disabled:bg-zinc-300"
            >
              <ShoppingBag className="h-4 w-4" />
              {isOutOfStock ? 'Out of Stock' : `Add to Bag · ${formatCurrency(finalPrice * quantity)}`}
            </button>
          </div>

          {/* Perks */}
          <div className="mt-8 grid grid-cols-1 gap-3 border-t border-[#E4E2DC] pt-6 sm:grid-cols-2">
            <div className="flex items-center gap-2.5 text-xs text-[#52525B]">
              <Truck className="h-4 w-4 shrink-0 text-[#18181B]" />
              Free express shipping over $100
            </div>
            <div className="flex items-center gap-2.5 text-xs text-[#52525B]">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#18181B]" />
              2-year KOVA limited warranty
            </div>
          </div>

          {/* Specs table */}
          {specEntries.length > 0 && (
            <div className="mt-8 overflow-hidden rounded-2xl border border-[#E4E2DC] bg-white">
              <div className="border-b border-[#E4E2DC] bg-[#FAF9F7] px-5 py-3">
                <h2 className="text-xs font-bold tracking-wider text-[#18181B] uppercase">
                  Specifications
                </h2>
              </div>
              <dl className="divide-y divide-[#E4E2DC]">
                {specEntries.map(([label, val]) => (
                  <div
                    key={label}
                    className="grid grid-cols-2 gap-4 px-5 py-3 text-sm"
                  >
                    <dt className="font-medium text-[#71717A]">{label}</dt>
                    <dd className="text-right font-medium text-[#18181B]">{val}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </div>

      {/* Related products */}
      {related.length > 0 && (
        <section className="mt-20 border-t border-[#E4E2DC] pt-14">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-xs font-semibold tracking-widest text-[#9A5B32] uppercase">
                You May Also Like
              </p>
              <h2 className="mt-1 text-2xl font-bold text-[#18181B]">
                Related in {product.category}
              </h2>
            </div>
          </div>
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

