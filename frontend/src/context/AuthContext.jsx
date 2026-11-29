import { createContext, useCallback, useEffect, useState } from 'react';
import * as authApi from '../api/auth.api';
import {
  clearAccessToken,
  registerAuthFailureHandler,
  setAccessToken,
} from '../api/axios';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const handleForceLogout = useCallback(() => {
    clearAccessToken();
    setUser(null);
  }, []);

  useEffect(() => {
    registerAuthFailureHandler(handleForceLogout);
  }, [handleForceLogout]);

  useEffect(() => {
    let active = true;
    const bootstrap = async () => {
      try {
        const res = await authApi.refresh();
        if (!active) return;
        setAccessToken(res.data.accessToken);
        setUser(res.data.user);
      } catch {
        if (!active) return;
        clearAccessToken();
        setUser(null);
      } finally {
        if (active) setLoading(false);
      }
    };
    bootstrap();
    return () => {
      active = false;
    };
  }, []);

  const login = async (credentials) => {
    const res = await authApi.login(credentials);
    setAccessToken(res.data.accessToken);
    setUser(res.data.user);
    return res.data.user;
  };

  const register = async (payload) => {
    const res = await authApi.register(payload);
    setAccessToken(res.data.accessToken);
    setUser(res.data.user);
    return res.data.user;
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch {
      // ignore network/session errors on logout
    } finally {
      clearAccessToken();
      setUser(null);
    }
  };

  const refreshUser = async () => {
    const res = await authApi.getMe();
    setUser(res.data.user);
    return res.data.user;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout,
        setUser,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
