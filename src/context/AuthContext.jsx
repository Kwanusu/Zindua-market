import { createContext, useContext, useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { initializeAuth, loginUser, loginWithGoogleUser, logoutUser, registerUser } from '../store/authSlice';

const AuthContext = createContext(undefined);

export const AuthProvider = ({ children }) => {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const loading = useSelector((state) => state.auth.loading);

  useEffect(() => {
    dispatch(initializeAuth());
  }, [dispatch]);

  const register = async (email, password, displayName) => {
    const resultAction = await dispatch(registerUser({ email, password, displayName }));
    if (registerUser.fulfilled.match(resultAction)) {
      return resultAction.payload;
    }
    throw new Error(resultAction.payload || 'Registration failed');
  };

  const login = async (email, password) => {
    const resultAction = await dispatch(loginUser({ email, password }));
    if (loginUser.fulfilled.match(resultAction)) {
      return resultAction.payload;
    }
    throw new Error(resultAction.payload || 'Login failed');
  };

  const loginWithGoogle = async () => {
    const resultAction = await dispatch(loginWithGoogleUser());
    if (loginWithGoogleUser.fulfilled.match(resultAction)) {
      return resultAction.payload;
    }
    throw new Error(resultAction.payload || 'Google login failed');
  };

  const logout = async () => {
    const resultAction = await dispatch(logoutUser());
    if (logoutUser.fulfilled.match(resultAction)) {
      return resultAction.payload;
    }
    throw new Error(resultAction.payload || 'Logout failed');
  };

  const value = useMemo(() => ({
    user,
    isAdmin: user?.role === 'admin',
    isAuthenticated: !!user,
    login,
    register,
    loginWithGoogle,
    logout,
    loading,
  }), [user, loading]);

  return <AuthContext.Provider value={value}>{!loading && children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
// import { createContext, useContext, useReducer } from 'react';

// // 1. Define the initial state and an initializer function for lazy loading
// const initialState = {
//   user: null,
// };

// const initializer = (initial) => {
//   try {
//     const storedUser = localStorage.getItem('auth_user');
//     const storedToken = localStorage.getItem('auth_token');

//     if (storedUser && storedToken) {
//       return { user: JSON.parse(storedUser) };
//     }
//   } catch (error) {
//     console.error("Failed to parse initialized auth session:", error);
//     localStorage.removeItem('auth_user');
//     localStorage.removeItem('auth_token');
//   }
//   return initial;
// };

// // 2. Define the reducer function
// const authReducer = (state, action) => {
//   switch (action.type) {
//     case 'LOGIN':
//     case 'REGISTER':
//       return {
//         ...state,
//         user: action.payload,
//       };
//     case 'LOGOUT':
//       return {
//         ...state,
//         user: null,
//       };
//     default:
//       return state;
//   }
// };

// const AuthContext = createContext(undefined);

// export const AuthProvider = ({ children }) => {
//   // 3. Initialize useReducer with the initializer function
//   const [state, dispatch] = useReducer(authReducer, initialState, initializer);

//   // Helper selectors
//   const isAuthenticated = !!state.user;
//   const isAdmin = state.user?.role === 'admin';

//   // Handle Login
//   const login = (token, userData) => {
//     localStorage.setItem('auth_token', token);
//     localStorage.setItem('auth_user', JSON.stringify(userData));
//     dispatch({ type: 'LOGIN', payload: userData });
//   };

//   // Handle Registration
//   const register = (token, userData) => {
//     localStorage.setItem('auth_token', token);
//     localStorage.setItem('auth_user', JSON.stringify(userData));
//     dispatch({ type: 'REGISTER', payload: userData });
//   };

//   // Handle Logout
//   const logout = () => {
//     localStorage.removeItem('auth_token');
//     localStorage.removeItem('auth_user');
//     dispatch({ type: 'LOGOUT' });
//   };

//   return (
//     <AuthContext.Provider value={{ user: state.user, isAdmin, isAuthenticated, login, register, logout }}>
//       {children}
//     </AuthContext.Provider>
//   );
// };

// export const useAuth = () => {
//   const context = useContext(AuthContext);
//   if (context === undefined) {
//     throw new Error('useAuth must be used within an AuthProvider');
//   }
//   return context;
// };



// import { createContext, useContext, useState } from 'react';

// const AuthContext = createContext(undefined);

// export const AuthProvider = ({ children }) => {
//   const [user, setUser] = useState(() => {
//     try {
//       const storedUser = localStorage.getItem('auth_user');
//       const storedToken = localStorage.getItem('auth_token');
      
//       if (storedUser && storedToken) {
//         return JSON.parse(storedUser);
//       }
//     } catch (error) {
//       console.error("Failed to parse initialized auth session:", error);
//       localStorage.removeItem('auth_user');
//       localStorage.removeItem('auth_token');
//     }
//     return null;
//   });

//   const isAuthenticated = !!user;

//   // Handle Login
//   const login = (token, userData) => {
//     localStorage.setItem('auth_token', token);
//     localStorage.setItem('auth_user', JSON.stringify(userData));
//     setUser();
//   };

//   // Handle Registration
//   const register = (token, userData) => {
//     localStorage.setItem('auth_token', token);
//     localStorage.setItem('auth_user', JSON.stringify(userData));
//     setUser(userData);
//   };

//   // Handle Logout
//   const logout = () => {
//     localStorage.removeItem('auth_token');
//     localStorage.removeItem('auth_user');
//     setUser(null);
//   };

//   return (
//     <AuthContext.Provider value={{ user, isAuthenticated, login, register, logout }}>
//       {children}
//     </AuthContext.Provider>
//   );
// };

// export const useAuth = () => {
//   const context = useContext(AuthContext);
//   if (context === undefined) {
//     throw new Error('useAuth must be used within an AuthProvider');
//   }
//   return context;
// };