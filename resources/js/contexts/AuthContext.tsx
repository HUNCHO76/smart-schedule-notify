import React, { createContext, useContext, useEffect, useState } from 'react';
import api from '@/lib/api';

interface AuthUser {
  id: number;
  name: string;
  email: string;
}

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  signUp: (email: string, password: string, fullName: string, phoneNumber: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);
const REGISTER_ROUTE = '/register';
const LOGIN_ROUTE = '/login';

/** Fetch the Sanctum CSRF cookie so all subsequent POST/PUT/DELETE work. */
const initCsrf = () => api.get('/sanctum/csrf-cookie');

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/api/auth/user')
      .then(({ data }) => setUser(data))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const signUp = async (email: string, password: string, fullName: string, phoneNumber: string) => {
    await initCsrf();
    const { data } = await api.post(REGISTER_ROUTE, {
      name: fullName.trim(),
      email: email.trim(),
      password,
      password_confirmation: password,
      phone_number: phoneNumber.trim(),
    });
    setUser(data.user);
  };

  const signIn = async (email: string, password: string) => {
    await initCsrf();
    const { data } = await api.post(LOGIN_ROUTE, { email: email.trim(), password });
    setUser(data.user);
  };

  const signOut = async () => {
    await api.post('/logout');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, signUp, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
