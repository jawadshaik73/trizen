import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  AuthResponse,
  getSessionApi,
  googleLoginApi,
  loginApi,
  registerProviderApi,
} from '../api/auth';
import { getStoredToken, setStoredToken } from '../api/client';
import { ProfileCompleteness, ProviderProfile, UserSession } from '../types';

interface AuthContextValue {
  user: UserSession | null;
  profile: ProviderProfile | null;
  completeness: ProfileCompleteness | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<AuthResponse>;
  register: (input: { name: string; email: string; password: string; phone?: string }) => Promise<AuthResponse>;
  loginWithGoogle: (idToken: string) => Promise<AuthResponse>;
  refreshSession: () => Promise<void>;
  setProviderSnapshot: (profile: ProviderProfile, completeness: ProfileCompleteness) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserSession | null>(null);
  const [profile, setProfile] = useState<ProviderProfile | null>(null);
  const [completeness, setCompleteness] = useState<ProfileCompleteness | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const refreshSession = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      setProfile(null);
      setCompleteness(null);
      setIsLoading(false);
      return;
    }

    try {
      const session = await getSessionApi();
      setUser(session.user);
      setProfile(session.profile);
      setCompleteness(session.completeness);
    } catch {
      setStoredToken(null);
      setUser(null);
      setProfile(null);
      setCompleteness(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshSession();
  }, [refreshSession]);

  const applyAuth = (res: AuthResponse) => {
    setStoredToken(res.token);
    setUser(res.user);
    setProfile(res.profile);
    setCompleteness(res.completeness);
    return res;
  };

  const login = async (email: string, password: string) => {
    const res = await loginApi({ email, password });
    return applyAuth(res);
  };

  const register = async (input: {
    name: string;
    email: string;
    password: string;
    phone?: string;
  }) => {
    const res = await registerProviderApi(input);
    return applyAuth(res);
  };

  const loginWithGoogle = async (idToken: string) => {
    const res = await googleLoginApi(idToken);
    return applyAuth(res);
  };

  const setProviderSnapshot = useCallback(
    (nextProfile: ProviderProfile, nextCompleteness: ProfileCompleteness) => {
      setProfile(nextProfile);
      setCompleteness(nextCompleteness);
      if (nextProfile.profilePhoto?.fileUrl) {
        setUser((prev) =>
          prev ? { ...prev, name: nextProfile.fullName, avatarUrl: nextProfile.profilePhoto?.fileUrl } : prev
        );
      }
    },
    []
  );

  const logout = () => {
    setStoredToken(null);
    setUser(null);
    setProfile(null);
    setCompleteness(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        completeness,
        isLoading,
        login,
        register,
        loginWithGoogle,
        refreshSession,
        setProviderSnapshot,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
