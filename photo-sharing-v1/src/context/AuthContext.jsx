import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { apiRequest } from "../lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("photoSharingToken");
    if (!token) {
      setLoading(false);
      return;
    }

    apiRequest("/admin/me")
      .then((result) => setUser(result.user))
      .catch(() => {
        localStorage.removeItem("photoSharingToken");
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const value = useMemo(() => ({
    user,
    loading,
    async login(loginName, password) {
      const result = await apiRequest("/admin/login", {
        method: "POST",
        body: { login_name: loginName, password },
      });
      localStorage.setItem("photoSharingToken", result.token);
      setUser(result.user);
      return result.user;
    },
    async logout() {
      try {
        await apiRequest("/admin/logout", { method: "POST" });
      } finally {
        localStorage.removeItem("photoSharingToken");
        setUser(null);
      }
    },
  }), [user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider.");
  return context;
}
