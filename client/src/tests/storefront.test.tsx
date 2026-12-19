import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import { CartProvider } from '../context/CartContext';
import { ToastProvider } from '../context/ToastContext';
import { ProductsPage } from '../pages/ProductsPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { ProductCard } from '../components/ProductCard';
import { Navbar } from '../components/Navbar';
import type { Product } from '../types';
import * as productService from '../services/productService';

vi.mock('../services/productService', () => ({
  fetchProducts: vi.fn(),
  fetchProductById: vi.fn(),
  createProduct: vi.fn(),
  updateProduct: vi.fn(),
  deleteProduct: vi.fn(),
}));

const mockProducts: Product[] = [
  {
    id: 'prod-1',
    sku: 'KOVA-AUD-001',
    name: 'Aether Studio ANC Headphones',
    description: 'Hybrid noise cancelling wireless headphones.',
    category: 'Audio',
    image: '/images/prod-headphones.jpg',
    price: 200,
    discount: 10,
    finalPrice: 180,
    stock: 4,
    inStock: true,
    rating: 4.9,
    numReviews: 100,
    soldCount: 250,
    featured: true,
  },
  {
    id: 'prod-2',
    sku: 'KOVA-WRK-001',
    name: 'Tactile Mechanical Keyboard',
    description: 'Aluminum gasket-mounted keyboard.',
    category: 'Workspace',
    image: '/images/prod-keyboard.jpg',
    price: 150,
    discount: 0,
    finalPrice: 150,
    stock: 0,
    inStock: false,
    rating: 4.7,
    numReviews: 80,
    soldCount: 150,
    featured: true,
  },
];

function renderWithProviders(ui: React.ReactElement, initialRoute = '/') {
  return render(
    <MemoryRouter initialEntries={[initialRoute]}>
      <ToastProvider>
        <AuthProvider>
          <CartProvider>{ui}</CartProvider>
        </AuthProvider>
      </ToastProvider>
    </MemoryRouter>
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  localStorage.clear();
  vi.mocked(productService.fetchProducts).mockResolvedValue({
    products: mockProducts,
    categories: ['Electronics', 'Audio', 'Workspace', 'Accessories', 'Home & Living'],
    meta: { page: 1, limit: 48, total: 2, totalPages: 1 },
  });
});

describe('ProductsPage listing, search, and category filtering', () => {
  it('renders product listings and shows out-of-stock status', async () => {
    renderWithProviders(<ProductsPage />, '/products');

    expect(await screen.findByText('Aether Studio ANC Headphones')).toBeInTheDocument();
    expect(screen.getByText('Tactile Mechanical Keyboard')).toBeInTheDocument();
    expect(screen.getByText('Out of Stock')).toBeInTheDocument();
  });

  it('calls API with category filter when category tab is clicked', async () => {
    const user = userEvent.setup();
    renderWithProviders(<ProductsPage />, '/products');

    await screen.findByText('Aether Studio ANC Headphones');
    await user.click(screen.getByRole('tab', { name: 'Audio' }));

    await waitFor(() => {
      expect(productService.fetchProducts).toHaveBeenCalledWith(
        expect.objectContaining({ category: 'Audio' })
      );
    });
  });

  it('calls API with debounced search query', async () => {
    const user = userEvent.setup();
    renderWithProviders(<ProductsPage />, '/products');

    await screen.findByText('Aether Studio ANC Headphones');
    const searchInput = screen.getByRole('searchbox', { name: /search products/i });
    await user.type(searchInput, 'Aether');

    await waitFor(() => {
      expect(productService.fetchProducts).toHaveBeenCalledWith(
        expect.objectContaining({ search: 'Aether' })
      );
    });
  });
});

describe('Shopping cart flows', () => {
  it('adds product to cart, updates navbar badge, and updates quantities & calculations', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <>
        <Navbar />
        <ProductCard product={mockProducts[0]} />
        <CartPage />
      </>
    );

    expect(screen.getByTestId('cart-badge')).toHaveTextContent('0');
    expect(screen.getByText(/your shopping bag is empty/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /add aether studio anc headphones to cart/i }));
    expect(screen.getByTestId('cart-badge')).toHaveTextContent('1');
    expect(screen.getByTestId('subtotal-prod-1')).toHaveTextContent('$180.00');

    // Increase quantity to 2 -> subtotal 360, tax 28.80, free shipping -> total 388.80
    await user.click(
      screen.getByRole('button', { name: /increase quantity of aether studio anc headphones/i })
    );
    expect(screen.getByTestId('qty-prod-1')).toHaveTextContent('2');
    expect(screen.getByTestId('subtotal-prod-1')).toHaveTextContent('$360.00');
    expect(screen.getByTestId('cart-total')).toHaveTextContent('$388.80');
  });

  it('disables add-to-cart button for out-of-stock products', () => {
    renderWithProviders(<ProductCard product={mockProducts[1]} />);
    expect(
      screen.getByRole('button', { name: /add tactile mechanical keyboard to cart/i })
    ).toBeDisabled();
  });
});

describe('Checkout validation', () => {
  it('shows clear field validation messages when submitting empty delivery details', async () => {
    const user = userEvent.setup();
    localStorage.setItem(
      'kova_shopping_cart_v1',
      JSON.stringify([
        {
          productId: 'prod-1',
          sku: 'KOVA-AUD-001',
          name: 'Aether Studio ANC Headphones',
          image: '/images/prod-headphones.jpg',
          unitPrice: 200,
          discount: 10,
          finalUnitPrice: 180,
          stock: 4,
          quantity: 1,
        },
      ])
    );

    renderWithProviders(
      <Routes>
        <Route path="/checkout" element={<CheckoutPage />} />
      </Routes>,
      '/checkout'
    );

    await user.click(screen.getByRole('button', { name: /place demo order/i }));

    expect(await screen.findByText('Please enter your full name.')).toBeInTheDocument();
    expect(screen.getByText('Please enter a valid email address.')).toBeInTheDocument();
    expect(screen.getByText('Please enter a valid phone number.')).toBeInTheDocument();
    expect(screen.getByText('Please enter your street delivery address.')).toBeInTheDocument();
    expect(screen.getByText('City is required.')).toBeInTheDocument();
    expect(screen.getByText('Postal code is required.')).toBeInTheDocument();
  });
});

