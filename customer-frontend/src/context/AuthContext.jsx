import { createContext, useContext, useEffect, useState } from 'react';
import api, { TOKEN_KEY } from '../services/api';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

// Only this role may sign in to this app. The backend still enforces access.
const ROLE = 'customer';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  };

  // Restore the session after a page refresh.
  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) return setLoading(false);
    api.get('/auth/me')
      .then(({ data }) => (data.user.role === ROLE ? setUser(data.user) : logout()))
      .catch(logout)
      .finally(() => setLoading(false));
  }, []);


  const signIn = async (path, body, config) => {
    const { data } = await api.post(path, body, config);
    if (data.user.role !== ROLE) throw new Error(`This account cannot use the ${ROLE} app.`);
    localStorage.setItem(TOKEN_KEY, data.token);
    setUser(data.user);
  };


  const value = {
    user,
    loading,
    logout,
    login: (body) => signIn('/auth/login', body),
    register: (body) => signIn('/auth/register', body),
    updateUser: (changes) => setUser((u) => ({ ...u, ...changes })),
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
