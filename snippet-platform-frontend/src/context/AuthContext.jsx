import { createContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  // ================= LOAD USER =================
  useEffect(() => {

    const savedUser = localStorage.getItem('user');
    const token = localStorage.getItem('token');

    if (savedUser && token) {
      try {

        setUser(JSON.parse(savedUser));

      } catch (error) {

        console.error(error);

        localStorage.removeItem('user');
        localStorage.removeItem('token');
      }
    }

    setLoading(false);

  }, []);

  // ================= LOGIN =================
  const login = (data) => {

    localStorage.setItem('token', data.token);

    // Backend returns id + username directly
    const userData = {
      id: data.id,
      username: data.username
    };

    localStorage.setItem('user', JSON.stringify(userData));

    setUser(userData);

    navigate('/profile');
  };

  // ================= LOGOUT =================
  const logout = () => {

    localStorage.removeItem('token');
    localStorage.removeItem('user');

    setUser(null);

    navigate('/login');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        loading
      }}
    >
      {!loading && children}
    </AuthContext.Provider>
  );
};