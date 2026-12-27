"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  clearSession,
  getUserById,
  readSession,
  saveSession,
  signIn as signInRequest,
  signUp as signUpRequest,
  verifyToken,
  type RegisterPayload,
} from "@/services/api";
import type { User } from "@/types";

interface AuthContextValue {
  user: User | null;
  token: string | null;
  ready: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (payload: RegisterPayload) => Promise<User>;
  logout: () => void;
  applyToken: (token: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

async function loadProfile(token: string): Promise<User> {
  const verified = await verifyToken(token);
  return getUserById(verified.decoded.id, token);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const session = readSession();
    if (!session.token) {
      setReady(true);
      return;
    }
    setToken(session.token);
    setUser(session.user);
    setReady(true);
    loadProfile(session.token)
      .then((profile) => {
        setUser(profile);
        saveSession(session.token as string, profile);
      })
      .catch(() => {
        clearSession();
        setUser(null);
        setToken(null);
      });
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const response = await signInRequest({ email, password });
    const profile = await loadProfile(response.token);
    saveSession(response.token, profile);
    setToken(response.token);
    setUser(profile);
    return profile;
  }, []);

  const register = useCallback(async (payload: RegisterPayload) => {
    const response = await signUpRequest(payload);
    const profile = await loadProfile(response.token);
    saveSession(response.token, profile);
    setToken(response.token);
    setUser(profile);
    return profile;
  }, []);

  const applyToken = useCallback(async (newToken: string) => {
    const profile = await loadProfile(newToken);
    saveSession(newToken, profile);
    setToken(newToken);
    setUser(profile);
  }, []);

  const logout = useCallback(() => {
    clearSession();
    setUser(null);
    setToken(null);
  }, []);

  const value = useMemo(
    () => ({ user, token, ready, login, register, logout, applyToken }),
    [user, token, ready, login, register, logout, applyToken],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
