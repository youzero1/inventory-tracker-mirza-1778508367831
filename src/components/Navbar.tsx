import { LogOut, Package } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import styles from './Navbar.module.css';

export default function Navbar() {
  const { authState, logout } = useAuth();

  return (
    <nav className={styles.navbar}>
      <div className={styles.brand}>
        <Package size={22} className={styles.brandIcon} />
        <span className={styles.brandName}>Inventory</span>
      </div>
      <div className={styles.right}>
        {authState.user && (
          <span className={styles.email}>{authState.user.email}</span>
        )}
        <button className={styles.logoutBtn} onClick={logout}>
          <LogOut size={16} />
          <span>Logout</span>
        </button>
      </div>
    </nav>
  );
}
