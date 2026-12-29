import { createContext, useContext, useEffect, useState } from "react";
import API from "../services/api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem("token"));
  const [loading, setLoading] = useState(true);

  const fetchUser = async (overrideToken) => {
    const activeToken = overrideToken || localStorage.getItem("token");

    if (!activeToken) {
      setUser(null);
      setToken(null);
      return null;
    }

    try {
      const response = await fetch(API.me, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${activeToken}`,
        },
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setUser(null);
        setToken(null);
        return null;
      }

      localStorage.setItem("user", JSON.stringify(data.user));
      setUser(data.user);
      setToken(activeToken);
      return data.user;
    } catch (error) {
      console.error("Failed to fetch user:", error);
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      setUser(null);
      setToken(null);
      return null;
    }
  };

  const login = async (authToken) => {
    localStorage.setItem("token", authToken);
    setToken(authToken);
    return await fetchUser(authToken);
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    setToken(null);
  };

  useEffect(() => {
    const initializeAuth = async () => {
      const savedToken = localStorage.getItem("token");

      if (!savedToken) {
        setLoading(false);
        return;
      }

      try {
        await fetchUser(savedToken);
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const isAuthenticated = Boolean(user && token);

  return (
    <AuthContext.Provider
      value={{
        login,
        fetchUser,
        logout,
        user,
        token,
        isAuthenticated,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
