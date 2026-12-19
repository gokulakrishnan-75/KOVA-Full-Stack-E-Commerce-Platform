import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export function NotFoundPage() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center justify-center px-4 py-28 text-center">
      <p className="text-xs font-bold tracking-widest text-[#9A5B32] uppercase">404</p>
      <h1 className="mt-2 text-3xl font-bold text-[#18181B]">Page not found</h1>
      <p className="mt-2 text-sm text-[#71717A]">
        The page you are looking for might have moved or does not exist.
      </p>
      <Link
        to="/"
        className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#18181B] px-6 py-3 text-sm font-semibold text-white hover:bg-[#27272A]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Home
      </Link>
    </div>
  );
}

