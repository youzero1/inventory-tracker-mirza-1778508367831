import { Package, DollarSign, Hash, AlertCircle } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { useProducts } from '@/hooks/useProducts';
import type { Product } from '@/types';
import styles from './ProductsPage.module.css';

function formatPrice(price: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(price);
}

function getStockStatus(quantity: number): 'low' | 'medium' | 'ok' {
  if (quantity <= 5) return 'low';
  if (quantity <= 15) return 'medium';
  return 'ok';
}

function ProductRow({ product }: { product: Product }) {
  const status = getStockStatus(product.quantity);
  return (
    <tr className={styles.row}>
      <td className={styles.tdName}>
        <div className={styles.nameCell}>
          <div className={styles.productIcon}>
            <Package size={14} />
          </div>
          <span>{product.name}</span>
        </div>
      </td>
      <td className={styles.td}>
        <span className={`${styles.badge} ${styles[`badge_${status}`]}`}>
          {product.quantity}
        </span>
      </td>
      <td className={styles.tdPrice}>{formatPrice(product.price)}</td>
    </tr>
  );
}

export default function ProductsPage() {
  const { products, loading, error } = useProducts();

  const totalValue = products.reduce((sum, p) => sum + p.price * p.quantity, 0);
  const totalItems = products.length;
  const lowStockCount = products.filter((p) => getStockStatus(p.quantity) === 'low').length;

  return (
    <div className={styles.page}>
      <Navbar />
      <main className={styles.main}>
        <div className={styles.container}>
          <div className={styles.pageHeader}>
            <div>
              <h1 className={styles.pageTitle}>Product Inventory</h1>
              <p className={styles.pageSubtitle}>View all products and stock levels</p>
            </div>
          </div>

          {/* Summary Cards */}
          <div className={styles.statsGrid}>
            <div className={styles.statCard}>
              <div className={styles.statIcon} data-color="blue">
                <Package size={20} />
              </div>
              <div className={styles.statBody}>
                <span className={styles.statLabel}>Total Products</span>
                <span className={styles.statValue}>{totalItems}</span>
              </div>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statIcon} data-color="green">
                <DollarSign size={20} />
              </div>
              <div className={styles.statBody}>
                <span className={styles.statLabel}>Inventory Value</span>
                <span className={styles.statValue}>{formatPrice(totalValue)}</span>
              </div>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statIcon} data-color="orange">
                <Hash size={20} />
              </div>
              <div className={styles.statBody}>
                <span className={styles.statLabel}>Low Stock Items</span>
                <span className={styles.statValue}>{lowStockCount}</span>
              </div>
            </div>
          </div>

          {/* Table */}
          <div className={styles.tableCard}>
            <div className={styles.tableHeader}>
              <h2 className={styles.tableTitle}>Products</h2>
              {!loading && (
                <span className={styles.tableCount}>{products.length} items</span>
              )}
            </div>

            {loading && (
              <div className={styles.loadingWrap}>
                <div className={styles.spinner} />
                <span>Loading products…</span>
              </div>
            )}

            {error && (
              <div className={styles.errorWrap}>
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}

            {!loading && !error && (
              <div className={styles.tableScroll}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th className={styles.th}>Product Name</th>
                      <th className={styles.th}>Quantity</th>
                      <th className={styles.th}>Price</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((product) => (
                      <ProductRow key={product.id} product={product} />
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
