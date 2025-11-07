import React, { useState, useContext } from "react";
import type { ReactNode } from "react";

const AUTH_URL = "http://localhost:7777/auth";

interface AuthUser {
  id: string;
  email?: string;
  accessToken?: string;
  refreshToken?: string;
  isProfileComplete?: boolean;
  profile_pic_url?: string;
  bio?: string;
  twofaRequired?: boolean;
  tempToken?: string;
}

interface AuthContextType {
  authUser: AuthUser | null;
  isLoggedIn: boolean;
  setAuthUser: (user: AuthUser | null) => void;
  setIsLoggedIn: (loggedIn: boolean) => void;
  login: (formData: {
    identifier: string;
    password: string;
    rememberMe?: boolean;
  }) => Promise<{ success: boolean; message?: string }>;
  logout: () => Promise<void>;
}

interface AuthProviderProps {
  children: ReactNode;
}

const AuthContext = React.createContext<AuthContextType | undefined>(undefined);

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [authUser, setAuthUser] = useState<AuthUser | null>(() => {
    const stored = localStorage.getItem("authUser");
    return stored ? JSON.parse(stored) : null;
  });
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(
    !!localStorage.getItem("accessToken")
  );

  const login: AuthContextType["login"] = async (formData) => {
    try {
      const response = await fetch(`${AUTH_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          message: data.message || "Login failed",
        };
      }

      if (data.twofaRequired) {
        localStorage.setItem("tempToken", data.tempToken);
        return {
          success: true,
          message: "2FA required",
        };
      }

      setAuthUser(data);
      setIsLoggedIn(true);

      localStorage.setItem("authUser", JSON.stringify(data));
      localStorage.setItem("accessToken", data.accessToken);
      localStorage.setItem("refreshToken", data.refreshToken);

      return { success: true, message: "Login successful" };
    } catch (error: any) {
      return {
        success: false,
        message: error.message || "Network error",
      };
    }
  };

  const logout = async () => {
    localStorage.removeItem("authUser");
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("tempToken");

    setAuthUser(null);
    setIsLoggedIn(false);
  };

  const value: AuthContextType = {
    authUser,
    isLoggedIn,
    setAuthUser,
    setIsLoggedIn,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
