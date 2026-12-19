import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Truck,
  ShieldCheck,
  RotateCcw,
  Sparkles,
  Headphones,
  Monitor,
  Smartphone,
  Briefcase,
  Lamp,
} from 'lucide-react';
import { fetchProducts } from '../services/productService';
import type { Product, ProductCategory } from '../types';
import { ProductCard } from '../components/ProductCard';
import { ErrorBanner, ProductGridSkeleton } from '../components/Feedback';
import { extractApiError } from '../utils/format';

const CATEGORY_CARDS: Array<{
  name: ProductCategory;
  subtitle: string;
  icon: typeof Headphones;
  image: string;
}> = [
  {
    name: 'Audio',
    subtitle: 'Studio headphones & speakers',
    icon: Headphones,
    image: '/images/prod-headphones.jpg',
  },
  {
    name: 'Workspace',
    subtitle: 'Keyboards, stands & tools',
    icon: Monitor,
    image: '/images/prod-keyboard.jpg',
  },
  {
    name: 'Electronics',
    subtitle: 'Wearables & portable power',
    icon: Smartphone,
    image: '/images/prod-watch.jpg',
  },
  {
    name: 'Accessories',
    subtitle: 'Carry & desk essentials',
    icon: Briefcase,
    image: '/images/prod-backpack.jpg',
  },
  {
    name: 'Home & Living',
    subtitle: 'Lighting & ceramic objects',
    icon: Lamp,
    image: '/images/prod-lamp.jpg',
  },
];

export function HomePage() {
  const [featured, setFeatured] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadFeatured = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchProducts({ featured: true, limit: 8 });
      setFeatured(res.products);
    } catch (err) {
      setError(extractApiError(err, 'Unable to load featured products.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFeatured();
  }, []);

  return (
    <div>
      {/* Hero section */}
      <section className="relative overflow-hidden border-b border-[#E4E2DC] bg-[#F2F0EB]">
        <div className="mx-auto max-w-7xl">
          <div className="relative min-h-[500px] sm:min-h-[560px] lg:min-h-[620px]">
            <img
              src="/images/hero-banner.jpg"
              alt="Minimalist oak desk with KOVA headphones, keyboard, lamp, and mug"
              className="absolute inset-0 h-full w-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#FAF9F7]/95 via-[#FAF9F7]/75 to-transparent" />

            <div className="relative z-10 flex min-h-[500px] max-w-xl flex-col justify-center px-6 py-16 sm:min-h-[560px] sm:px-10 lg:min-h-[620px] lg:px-12">
              <span className="animate-fade-up inline-flex w-fit items-center gap-1.5 rounded-full border border-[#D8D4CA] bg-white/80 px-3.5 py-1 text-xs font-semibold tracking-wide text-[#52525B] backdrop-blur-sm">
                <Sparkles className="h-3.5 w-3.5 text-[#9A5B32]" />
                Autumn / Winter Collection
              </span>
              <h1 className="animate-fade-up mt-5 text-4xl font-bold leading-[1.08] tracking-tight text-[#18181B] sm:text-5xl lg:text-6xl">
                Objects designed for calm focus.
              </h1>
              <p className="animate-fade-up mt-5 max-w-md text-base leading-relaxed text-[#52525B]">
                Discover precision audio, anodized workspace hardware, and enduring everyday carry crafted without visual clutter.
              </p>

              <div className="animate-fade-up mt-8 flex flex-wrap items-center gap-3">
                <Link
                  to="/products"
                  className="inline-flex items-center gap-2 rounded-full bg-[#18181B] px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-[#27272A]"
                >
                  Shop Collection
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/products?category=Audio"
                  className="inline-flex items-center gap-2 rounded-full border border-[#18181B]/20 bg-white/80 px-6 py-3.5 text-sm font-semibold text-[#18181B] backdrop-blur-sm transition hover:bg-white"
                >
                  Explore Audio
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Value props strip */}
      <section className="border-b border-[#E4E2DC] bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-7 sm:grid-cols-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F4F3F0] text-[#18181B]">
              <Truck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[#18181B]">Free Express Shipping</p>
              <p className="text-xs text-[#71717A]">On all orders over $100</p>
            </div>
          </div>
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F4F3F0] text-[#18181B]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[#18181B]">2-Year Hardware Warranty</p>
              <p className="text-xs text-[#71717A]">Comprehensive coverage on tech</p>
            </div>
          </div>
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F4F3F0] text-[#18181B]">
              <RotateCcw className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[#18181B]">30-Day Hassle-Free Returns</p>
              <p className="text-xs text-[#71717A]">Try at home with peace of mind</p>
            </div>
          </div>
        </div>
      </section>

      {/* Shop by Category */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-widest text-[#9A5B32] uppercase">
              Browse
            </p>
            <h2 className="mt-1 text-2xl font-bold text-[#18181B] sm:text-3xl">
              Shop by Category
            </h2>
          </div>
          <Link
            to="/products"
            className="hidden items-center gap-1.5 text-sm font-semibold text-[#18181B] transition hover:text-[#9A5B32] sm:inline-flex"
          >
            View all
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {CATEGORY_CARDS.map((cat) => (
            <Link
              key={cat.name}
              to={`/products?category=${encodeURIComponent(cat.name)}`}
              className="group overflow-hidden rounded-2xl border border-[#E4E2DC] bg-white transition hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-md"
            >
              <div className="aspect-square overflow-hidden bg-[#F4F3F0]">
                <img
                  src={cat.image}
                  alt={cat.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-3.5">
                <p className="text-sm font-bold text-[#18181B] group-hover:text-[#9A5B32]">
                  {cat.name}
                </p>
                <p className="mt-0.5 text-xs text-[#71717A]">{cat.subtitle}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-widest text-[#9A5B32] uppercase">
              Curated Picks
            </p>
            <h2 className="mt-1 text-2xl font-bold text-[#18181B] sm:text-3xl">
              Featured Essentials
            </h2>
          </div>
          <Link
            to="/products"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#18181B] transition hover:text-[#9A5B32]"
          >
            Shop all
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8">
          {error ? (
            <ErrorBanner message={error} onRetry={loadFeatured} />
          ) : loading ? (
            <ProductGridSkeleton count={6} />
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Editorial highlight banner */}
      <section className="mx-auto mt-16 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid overflow-hidden rounded-3xl bg-[#18181B] text-white lg:grid-cols-2">
          <div className="flex flex-col justify-center p-8 sm:p-12 lg:p-16">
            <span className="text-xs font-semibold tracking-widest text-[#D4A27E] uppercase">
              Acoustic Engineering
            </span>
            <h2 className="mt-3 text-3xl font-bold leading-tight sm:text-4xl">
              Pure studio sound, anywhere you work.
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-zinc-400">
              Pair our flagship Aether Studio ANC headphones with the Monolith Acoustic Speaker for seamless transitions from deep focus to room-filling listening.
            </p>
            <div className="mt-8">
              <Link
                to="/products?category=Audio"
                className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#18181B] transition hover:bg-zinc-200"
              >
                Shop Audio
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
          <div className="relative min-h-[280px] bg-[#27272A]">
            <img
              src="/images/prod-speaker.jpg"
              alt="Monolith Acoustic Speaker"
              loading="lazy"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>
    </div>
  );
}

