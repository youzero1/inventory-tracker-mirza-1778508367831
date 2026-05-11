import { useState, useEffect } from 'react';
import type { Product } from '@/types';

const PRODUCTS_KEY = 'inventory_products';

const DEFAULT_PRODUCTS: Product[] = [
  { id: 1, name: 'Wireless Keyboard', quantity: 45, price: 89.99 },
  { id: 2, name: 'USB-C Hub', quantity: 30, price: 49.99 },
  { id: 3, name: 'Monitor Stand', quantity: 12, price: 34.99 },
  { id: 4, name: 'Webcam HD 1080p', quantity: 8, price: 129.99 },
  { id: 5, name: 'Laptop Sleeve 15"', quantity: 60, price: 24.99 },
  { id: 6, name: 'Mechanical Mouse', quantity: 22, price: 69.99 },
  { id: 7, name: 'Desk Lamp LED', quantity: 17, price: 44.99 },
  { id: 8, name: 'Cable Management Kit', quantity: 5, price: 19.99 },
  { id: 9, name: 'Ergonomic Chair Cushion', quantity: 14, price: 59.99 },
  { id: 10, name: 'Screen Cleaning Kit', quantity: 100, price: 9.99 },
];

function getStoredProducts(): Product[] {
  try {
    const raw = localStorage.getItem(PRODUCTS_KEY);
    if (raw) return JSON.parse(raw);
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(DEFAULT_PRODUCTS));
    return DEFAULT_PRODUCTS;
  } catch {
    return DEFAULT_PRODUCTS;
  }
}

type UseProductsResult = {
  products: Product[];
  loading: boolean;
  error: string | null;
};

export function useProducts(): UseProductsResult {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const data = getStoredProducts();
        setProducts(data);
      } catch {
        setError('Failed to load products');
      } finally {
        setLoading(false);
      }
    }, 400);
    return () => clearTimeout(timer);
  }, []);

  return { products, loading, error };
}
