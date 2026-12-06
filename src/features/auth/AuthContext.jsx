import React, { createContext, useContext, useState } from 'react';
import {
  apiRequest,
  clearAuthSession,
  getStoredUser,
  setAuthSession,
} from '../../shared/api.js';

const AuthContext = createContext({
  user: null,
  isAdmin: false,
  login: async () => {},
  register: async () => {},
  logout: () => {},
});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getStoredUser());

  const login = async (email, password) => {
    const res = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: { email, password },
    });
    setAuthSession(res);
    const nextUser = {
      userId: res.userId,
      email: res.email,
      fullName: res.fullName,
      role: res.role,
    };
    setUser(nextUser);
    return nextUser;
  };

  const register = async (fullName, email, password) => {
    const res = await apiRequest('/api/auth/register', {
      method: 'POST',
      body: { fullName, email, password },
    });
    setAuthSession(res);
    const nextUser = {
      userId: res.userId,
      email: res.email,
      fullName: res.fullName,
      role: res.role,
    };
    setUser(nextUser);
    return nextUser;
  };

  const logout = () => {
    clearAuthSession();
    setUser(null);
  };

  const isAdmin = Boolean(user && user.role === 'ROLE_ADMIN');

  return (
    <AuthContext.Provider value={{ user, isAdmin, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
