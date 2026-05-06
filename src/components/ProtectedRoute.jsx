// import React from 'react';
// import { useAdminAuth } from '../context/AdminAuthContext';
// import Loader from './Loader';

// const ProtectedRoute = ({ children }) => {
//   const { admin, loading } = useAdminAuth();

//   if (loading) {
//     return <Loader />;
//   }

//   if (!admin) {
//     return (
//       <div className="min-h-screen flex items-center justify-center bg-gray-50">
//         <div className="text-center">
//           <h1 className="text-2xl font-bold text-gray-800 mb-4">Admin Access Required</h1>
//           <p className="text-gray-600 mb-6">Please login as admin to access the dashboard.</p>
//           <a 
//             href="https://bimeducation.in/login"
//             className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
//           >
//             Go to Login
//           </a>
//         </div>
//       </div>
//     );
//   }

//   return children;
// };

// export default ProtectedRoute;













import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAdminAuth } from '../context/AdminAuthContext';
import Loader from './Loader';

const ProtectedRoute = ({ children }) => {
  const { admin, loading } = useAdminAuth();

  if (loading) {
    return <Loader />;
  }

  if (!admin) {
    return <Navigate to="/admin/login" replace />;
  }

  return children;
};

export default ProtectedRoute;