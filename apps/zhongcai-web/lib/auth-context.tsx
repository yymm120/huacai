"use client";

import { AuthUser, authApi } from "lib/api";
import {
  ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

interface AuthState {
  user: AuthUser | null;
  /** 首次挂载时正在恢复会话（GET /users/me 校验 cookie）。 */
  loading: boolean;
  login: (phone: string, code: string) => Promise<AuthUser>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  // 恢复会话：带 cookie 请求 /users/me，成功即已登录；401 视为未登录。
  // Next dev 的 StrictMode 会双执行 effect：用 ref 防重入。
  const restoreStarted = useRef(false);
  useEffect(() => {
    if (restoreStarted.current) return;
    restoreStarted.current = true;
    async function restore() {
      try {
        const { data } = await authApi.getMe();
        setUser(data);
      } catch {
        setUser(null);
      } finally {
        setLoading(false);
      }
    }
    restore();
  }, []);

  const login = useCallback(async (phone: string, code: string) => {
    const { data } = await authApi.login(phone, code);
    setUser(data);
    return data;
  }, []);

  const logout = useCallback(async () => {
    // 尽力销毁服务端会话；网络失败也清空本地登录态
    try {
      await authApi.logout();
    } catch {
      // ignore
    }
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth 必须在 AuthProvider 内使用");
  return ctx;
}
