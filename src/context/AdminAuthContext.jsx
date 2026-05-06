// import React, { createContext, useContext, useState, useEffect } from 'react';

// const AdminAuthContext = createContext();

// export const useAdminAuth = () => {
//   const context = useContext(AdminAuthContext);
//   if (!context) {
//     throw new Error('useAdminAuth must be used within AdminAuthProvider');
//   }
//   return context;
// };

// export const AdminAuthProvider = ({ children }) => {
//   const [admin, setAdmin] = useState(null);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     checkAuthStatus();
//   }, []);

//   const checkAuthStatus = async () => {
//     try {
//       // const response = await fetch('https://apibimback.rxsquare.in/api/auth/me', {
//             const response = await fetch('`${API_BASE_URL}/auth/me', {

//         credentials: 'include'
//       });
      
//       if (response.ok) {
//         const data = await response.json();
//         if (data.user && data.user.role === 'admin') {
//           setAdmin(data.user);
//         }
//       }
//     } catch (error) {
//       console.error('Auth check failed:', error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const logout = async () => {
//     try {
//       // await fetch('https://apibimback.rxsquare.in/api/auth/logout', {
//             await fetch('`${API_BASE_URL}/auth/logout', {

//         method: 'POST',
//         credentials: 'include'
//       });
//       setAdmin(null);
//       localStorage.removeItem('adminToken');
//        window.location.href = '/admin/login';;
//     } catch (error) {
//       console.error('Logout failed:', error);
//     }
//   };

//   return (
//     <AdminAuthContext.Provider value={{ admin, loading, logout }}>
//       {children}
//     </AdminAuthContext.Provider>
//   );
// };









import React, { createContext, useContext, useState, useEffect } from 'react';

const AdminAuthContext = createContext();


export const useAdminAuth = () => {
  const context = useContext(AdminAuthContext);
  if (!context) {
    throw new Error('useAdminAuth must be used within AdminAuthProvider');
  }
  return context;
};

export const AdminAuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;


  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/me`, {
        credentials: 'include'
      });
      
      if (response.ok) {
        const data = await response.json();
        if (data.user && data.user.role === 'admin') {
          setAdmin(data.user);
        }
      }
    } catch (error) {
      console.error('Auth check failed:', error);
    } finally {
      setLoading(false);
    }
  };

  // Add this login method
  const login = async (email, password) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok && data.user && data.user.role === 'admin') {
        setAdmin(data.user);
        return { success: true, message: data.message };
      } else if (response.ok && data.user && data.user.role !== 'admin') {
        return { success: false, message: 'Access denied. Admin privileges required.' };
      } else {
        return { success: false, message: data.message };
      }
    } catch (error) {
      return { success: false, message: 'Network error. Please try again.' };
    }
  };

  const logout = async () => {
    try {
      await fetch(`${API_BASE_URL}/auth/logout`, {
        method: 'POST',
        credentials: 'include'
      });
      setAdmin(null);
      localStorage.removeItem('adminToken');
      window.location.href = '/admin/login';
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  return (
    <AdminAuthContext.Provider value={{ admin, loading, login, logout }}>
      {children}
    </AdminAuthContext.Provider>
  );
};