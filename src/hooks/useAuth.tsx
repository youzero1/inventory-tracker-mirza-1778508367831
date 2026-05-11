import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import type { AuthState, User } from '@/types';

type AuthContextType = {
  authState: AuthState;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | null>(null);

// In-memory user store (simulates a backend for demo purposes)
const USERS_KEY = 'inventory_users';
const TOKEN_KEY = 'inventory_token';
const USER_KEY = 'inventory_user';

type StoredUser = {
  id: number;
  email: string;
  passwordHash: string;
};

function getStoredUsers(): StoredUser[] {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveStoredUsers(users: StoredUser[]): void {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

// Simple hash (for demo — NOT cryptographically secure, just simulates hashing)
function simpleHash(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash;
  }
  return hash.toString(16);
}

function generateToken(user: User): string {
  const payload = btoa(JSON.stringify({ id: user.id, email: user.email, exp: Date.now() + 86400000 }));
  return `demo.${payload}.sig`;
}

function parseToken(token: string): User | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const payload = JSON.parse(atob(parts[1]));
    if (payload.exp < Date.now()) return null;
    return { id: payload.id, email: payload.email };
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    token: null,
    isAuthenticated: false,
  });

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    const userRaw = localStorage.getItem(USER_KEY);
    if (token && userRaw) {
      const user = parseToken(token);
      if (user) {
        setAuthState({ user, token, isAuthenticated: true });
      } else {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
      }
    }
  }, []);

  const login = async (email: string, password: string): Promise<void> => {
    const users = getStoredUsers();
    const hash = simpleHash(password);
    const found = users.find((u) => u.email === email && u.passwordHash === hash);
    if (!found) {
      throw new Error('Invalid email or password');
    }
    const user: User = { id: found.id, email: found.email };
    const token = generateToken(user);
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    setAuthState({ user, token, isAuthenticated: true });
  };

  const register = async (email: string, password: string): Promise<void> => {
    const users = getStoredUsers();
    if (users.find((u) => u.email === email)) {
      throw new Error('An account with this email already exists');
    }
    const newUser: StoredUser = {
      id: Date.now(),
      email,
      passwordHash: simpleHash(password),
    };
    users.push(newUser);
    saveStoredUsers(users);
    const user: User = { id: newUser.id, email: newUser.email };
    const token = generateToken(user);
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    setAuthState({ user, token, isAuthenticated: true });
  };

  const logout = (): void => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setAuthState({ user: null, token: null, isAuthenticated: false });
  };

  return (
    <AuthContext.Provider value={{ authState, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
