import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import api from '../api/axios';

const AuthContext = createContext(null);

const roleHome = {
  student: '/student',
  company: '/company',
  admin: '/admin',
};

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() =>
    localStorage.getItem('campushire_token')
  );

  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem('campushire_user');

    return storedUser ? JSON.parse(storedUser) : null;
  });

  const [profile, setProfile] = useState(null);
  const [initializing, setInitializing] = useState(Boolean(token));

  useEffect(() => {
    let ignore = false;

    async function loadMe() {
      if (!token) {
        setInitializing(false);
        return;
      }

      try {
        const { data } = await api.get('/auth/me');

        if (!ignore) {
          setUser(data.user);
          setProfile(data.profile);
          localStorage.setItem('campushire_user', JSON.stringify(data.user));
        }
      } catch (error) {
        if (!ignore) {
          setToken(null);
          setUser(null);
          setProfile(null);
        }
      } finally {
        if (!ignore) {
          setInitializing(false);
        }
      }
    }

    loadMe();

    return () => {
      ignore = true;
    };
  }, [token]);

  async function login(email, password) {
    const { data } = await api.post('/auth/login', {
      email,
      password,
    });

    localStorage.setItem('campushire_token', data.token);
    localStorage.setItem('campushire_user', JSON.stringify(data.user));

    setToken(data.token);
    setUser(data.user);
    setProfile(data.profile);

    return data;
  }

  async function signup(payload) {
    const { data } = await api.post('/auth/signup', payload);

    localStorage.setItem('campushire_token', data.token);
    localStorage.setItem('campushire_user', JSON.stringify(data.user));

    setToken(data.token);
    setUser(data.user);
    setProfile(data.profile);

    return data;
  }

  function logout() {
    localStorage.removeItem('campushire_token');
    localStorage.removeItem('campushire_user');

    setToken(null);
    setUser(null);
    setProfile(null);

    window.location.href = '/login';
  }

  const value = useMemo(
    () => ({
      token,
      user,
      profile,
      initializing,
      isAuthenticated: Boolean(token && user),
      roleHome,
      login,
      signup,
      logout,
      setProfile,
    }),
    [token, user, profile, initializing]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }

  return context;
}