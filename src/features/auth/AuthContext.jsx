import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  apiRequest,
  clearAuthSession,
  getStoredUser,
  setAuthSession,
} from '../../shared/api.js';

const AuthContext = createContext({
  user: null,
  isAdmin: false,
  ready: false,
  login: async () => {},
  loginWithGoogle: async () => {},
  register: async () => {},
  logout: async () => {},
});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getStoredUser());
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    apiRequest('/api/auth/me')
      .then((res) => {
        if (active && res && res.token) {
          setAuthSession(res);
          setUser({
            userId: res.userId,
            email: res.email,
            fullName: res.fullName,
            role: res.role,
            authProvider: res.authProvider || 'local',
          });
        }
      })
      .catch(() => {
        // Not signed in yet
      })
      .finally(() => {
        if (active) setReady(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const applyAuthResponse = (res) => {
    setAuthSession(res);
    const nextUser = {
      userId: res.userId,
      email: res.email,
      fullName: res.fullName,
      role: res.role,
      authProvider: res.authProvider || 'local',
    };
    setUser(nextUser);
    return nextUser;
  };

  const login = async (identifier, password) => {
    const res = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: { email: identifier, password },
    });
    return applyAuthResponse(res);
  };

  const register = async (fullName, email, password) => {
    const res = await apiRequest('/api/auth/register', {
      method: 'POST',
      body: { fullName, email, password },
    });
    return applyAuthResponse(res);
  };

  const loginWithGoogle = async () => {
    const { url } = await apiRequest('/api/auth/google/url');
    return new Promise((resolve, reject) => {
      const popup = window.open(
        url,
        'google_oauth_popup',
        'width=520,height=660,menubar=no,toolbar=no,status=no'
      );
      if (!popup) {
        reject(new Error('Please allow popups in your browser to sign in with Google.'));
        return;
      }

      let settled = false;
      const cleanup = () => {
        window.removeEventListener('message', handleMessage);
        window.clearInterval(closeTimer);
      };

      const handleMessage = (event) => {
        const origin = event.origin || '';
        const allowed =
          origin === window.location.origin ||
          origin.endsWith('.run.app') ||
          origin.includes('localhost');
        if (!allowed) return;

        if (event.data?.type === 'OAUTH_AUTH_SUCCESS' && event.data?.auth) {
          settled = true;
          cleanup();
          resolve(applyAuthResponse(event.data.auth));
        } else if (event.data?.type === 'OAUTH_AUTH_ERROR') {
          settled = true;
          cleanup();
          reject(new Error(event.data.message || 'Google sign-in failed'));
        }
      };

      const closeTimer = window.setInterval(() => {
        if (popup.closed && !settled) {
          settled = true;
          cleanup();
          reject(new Error('Google sign-in window was closed.'));
        }
      }, 450);

      window.addEventListener('message', handleMessage);
    });
  };

  const logout = async () => {
    clearAuthSession();
    setUser(null);
    try {
      await apiRequest('/api/auth/logout', { method: 'POST' });
    } catch {
      // ignore network cleanup errors
    }
  };

  const isAdmin = Boolean(user && user.role === 'ROLE_ADMIN');

  return (
    <AuthContext.Provider value={{ user, isAdmin, ready, login, loginWithGoogle, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
