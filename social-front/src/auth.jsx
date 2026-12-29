import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { io } from "socket.io-client";
import { API, getAccess, request, setSessionEndHandler, setTokens } from "./api.js";
import { useToast } from "./components/Toast.jsx";
import { notificationText } from "./utils.js";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const toast = useToast();
  const [loggedIn, setLoggedIn] = useState(() => Boolean(getAccess()));
  const [me, setMe] = useState(null);
  const [error, setError] = useState(null);
  const [unread, setUnread] = useState(0);

  const logout = useCallback(() => {
    setTokens(null);
    setLoggedIn(false);
    setMe(null);
    setError(null);
    setUnread(0);
  }, []);

  const login = useCallback((tokens) => {
    setTokens(tokens);
    setLoggedIn(true);
  }, []);

  const refreshMe = useCallback(async () => {
    setError(null);
    try {
      setMe(await request("/users/me"));
    } catch (e) {
      setError(e);
    }
  }, []);

  useEffect(() => setSessionEndHandler(logout), [logout]);
  useEffect(() => { if (loggedIn) refreshMe(); }, [loggedIn, refreshMe]);

  // الإشعارات اللحظية
  useEffect(() => {
    if (!me?._id) return;
    const socket = io(API, { auth: (cb) => cb({ authorization: `Bearer ${getAccess()}` }) });
    socket.on("notification:new", (n) => {
      setUnread((count) => count + 1);
      toast(`🔔 ${notificationText[n.type]}`);
    });
    return () => { socket.disconnect(); };
  }, [me?._id, toast]);

  return (
    <AuthContext.Provider value={{ loggedIn, me, error, login, logout, refreshMe, unread, setUnread }}>
      {children}
    </AuthContext.Provider>
  );
}
