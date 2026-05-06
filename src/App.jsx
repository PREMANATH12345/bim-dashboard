// import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
// import { AdminAuthProvider } from './context/AdminAuthContext';
// import ProtectedRoute from './components/ProtectedRoute';
// import Header from './components/Header';
// import Dashboard from './pages/Dashboard';
// import BlogList from './pages/blogs/BlogList';
// import BlogForm from './pages/blogs/BlogForm';
// import CourseForm from './pages/courses/courseForm';
// import CourseList from './pages/courses/CourseList';


// const App = () => {
//   return (
//     <AdminAuthProvider>
//       <Router>
//         <div className="min-h-screen bg-gray-50">
//           <ProtectedRoute>
//             <Header />
//             <main>
//               <Routes>
//                 <Route path="/" element={<Dashboard />} />
//                 <Route path="/blogs" element={<BlogList />} />
//                 <Route path="/blogs/create" element={<BlogForm />} />
//                 <Route path="/blogs/edit/:id" element={<BlogForm />} />
//                 <Route path="*" element={<Navigate to="/" replace />} />
//                 <Route path="/courses" element={<CourseList />} />
//                 <Route path="/courses/create" element={<CourseForm />} />
//                 <Route path="/courses/edit/:id" element={<CourseForm />} />
//               </Routes>
//             </main>
//           </ProtectedRoute>
//         </div>
//       </Router>
//     </AdminAuthProvider>
//   );
// };

// export default App;











































import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AdminAuthProvider } from './context/AdminAuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import AdminLogin from './pages/AdminLogin'; // Add this import
import Header from './components/Header';
import Dashboard from './pages/Dashboard';
import BlogList from './pages/blogs/BlogList';
import BlogForm from './pages/blogs/BlogForm';
import CourseForm from './pages/courses/CourseForm';
import CourseList from './pages/courses/CourseList';
import CreateAbout from './pages/CreateAbout';

// Add this route
<Route path="/admin/about/create" element={<CreateAbout />} />

const App = () => {
  return (
    <AdminAuthProvider>
      <Router>
        <div className="min-h-screen bg-gray-50">
          <Routes>
            {/* Add public admin login route */}
            <Route path="/admin/login" element={<AdminLogin />} />
            
            {/* Protected routes */}
            <Route path="/*" element={
              <ProtectedRoute>
                <Header />
                <main>
                  <Routes>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/blogs" element={<BlogList />} />
                    <Route path="/blogs/create" element={<BlogForm />} />
                    <Route path="/blogs/edit/:id" element={<BlogForm />} />
                    <Route path="/courses" element={<CourseList />} />
                    <Route path="/courses/create" element={<CourseForm />} />
                    <Route path="/courses/edit/:id" element={<CourseForm />} />
                    <Route path="/about/create" element={<CreateAbout />} />
                    <Route path="*" element={<Navigate to="/" replace />} />
                  </Routes>
                </main>
              </ProtectedRoute>
            } />
          </Routes>
        </div>
      </Router>
    </AdminAuthProvider>
  );
};

export default App;
