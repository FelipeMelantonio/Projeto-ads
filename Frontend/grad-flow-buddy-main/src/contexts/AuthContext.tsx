import { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  decodeJwt,
  exchangeCodeForToken,
  extractRoles,
  getAccessToken,
  logoutFromKeycloak,
  roleFromAuthorities,
  startLogin,
} from "@/lib/auth";
import { api, Usuario } from "@/lib/api";

export type UserRole = "aluno" | "professor" | "orientador" | "comissao" | "coordenador" | "secretaria";

interface AuthContextType {
  role: UserRole | null;
  roles: string[];
  userName: string;
  user: Usuario | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (role: UserRole) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({
  role: null,
  roles: [],
  userName: "",
  user: null,
  isAuthenticated: false,
  isLoading: true,
  login: async () => {},
  logout: () => {},
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [role, setRole] = useState<UserRole | null>(null);
  const [roles, setRoles] = useState<string[]>([]);
  const [userName, setUserName] = useState("");
  const [user, setUser] = useState<Usuario | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const bootstrap = async () => {
      try {
        const params = new URLSearchParams(window.location.search);
        const code = params.get("code");
        if (code) {
          await exchangeCodeForToken(code);
          window.history.replaceState({}, document.title, window.location.pathname);
        }

        const token = getAccessToken();
        if (!token) {
          return;
        }

        const payload = decodeJwt(token);
        const tokenRoles = extractRoles(payload);
        setRoles(tokenRoles);
        setRole(roleFromAuthorities(tokenRoles));
        setUserName(payload.name ?? payload.preferred_username ?? payload.email ?? "");

        const me = await api.me();
        setUser(me);
        setUserName(me.nome);
      } finally {
        setIsLoading(false);
      }
    };

    bootstrap().catch(() => {
      setIsLoading(false);
    });
  }, []);

  const value = useMemo<AuthContextType>(() => ({
    role,
    roles,
    userName,
    user,
    isAuthenticated: Boolean(role && getAccessToken()),
    isLoading,
    login: startLogin,
    logout: logoutFromKeycloak,
  }), [role, roles, userName, user, isLoading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
