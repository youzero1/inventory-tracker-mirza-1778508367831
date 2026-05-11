export type Product = {
  id: number;
  name: string;
  quantity: number;
  price: number;
};

export type User = {
  id: number;
  email: string;
};

export type AuthState = {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
};
