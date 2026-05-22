import { createContext, useContext, useMemo, useState } from "react";
import api from "../api/client.js";

const AuthContext = createContext(null);

const readStoredUser = () => {
  const storedUser = localStorage.getItem("taskforgeUser");
  return storedUser ? JSON.parse(storedUser) : null;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(readStoredUser);
  const [loading, setLoading] = useState(false);

  const saveSession = (data) => {
    localStorage.setItem("taskforgeToken", data.token);
    localStorage.setItem("taskforgeUser", JSON.stringify(data.user));
    setUser(data.user);
  };

  const signup = async (formData) => {
    setLoading(true);
    try {
      const { data } = await api.post("/auth/signup", formData);
      saveSession(data);
      return data;
    } finally {
      setLoading(false);
    }
  };

  const login = async (formData) => {
    setLoading(true);
    try {
      const { data } = await api.post("/auth/login", formData);
      saveSession(data);
      return data;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("taskforgeToken");
    localStorage.removeItem("taskforgeUser");
    setUser(null);
  };

  const value = useMemo(
    () => ({
      user,
      loading,
      signup,
      login,
      logout,
      isAuthenticated: Boolean(user),
    }),
    [user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  return useContext(AuthContext);
};
