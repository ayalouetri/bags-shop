import React, { createContext, useContext, useMemo, useReducer, useEffect } from 'react';

const AuthContext = createContext();

function authReducer(state, action) {
  switch (action.type) {
    case 'login':
      return {
        ...state,
        user: action.user,
        token: action.token,
        isAuthenticated: true,
      };
    case 'logout':
      return {
        ...state,
        user: null,
        token: null,
        isAuthenticated: false,
      };
    case 'set_loading':
      return {
        ...state,
        loading: action.loading,
      };
    default:
      return state;
  }
}

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, {
    user: null,
    token: null,
    isAuthenticated: false,
    loading: true,
  });

  // Check for existing token on mount
  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (token) {
      try {
        // Decode JWT token to get user info
        const payload = JSON.parse(atob(token.split('.')[1]));
        dispatch({
          type: 'login',
          user: { id: payload.id, email: payload.email, role: payload.role },
          token,
        });
      } catch (error) {
        // Invalid token, remove it
        localStorage.removeItem('adminToken');
      }
    }
    dispatch({ type: 'set_loading', loading: false });
  }, []);

  const value = useMemo(() => ({
    ...state,
    login: (user, token) => {
      localStorage.setItem('adminToken', token);
      dispatch({ type: 'login', user, token });
    },
    logout: () => {
      localStorage.removeItem('adminToken');
      dispatch({ type: 'logout' });
    },
    isAdmin: state.user?.role === 'admin',
  }), [state]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
