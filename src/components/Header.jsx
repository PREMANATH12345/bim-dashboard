import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAdminAuth } from '../context/AdminAuthContext';
import { Plus, LogOut, Menu, BookOpen, FileText } from 'lucide-react';

const Header = () => {
  const { admin, logout } = useAdminAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <h1 className="text-xl font-semibold text-gray-900">BIM Admin Dashboard</h1>
          </div>

          <div className="hidden md:flex items-center space-x-4">
            {/* Blog Management Links */}
            <Link
              to="/blogs"
              className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium flex items-center space-x-1"
            >
              <FileText className="w-4 h-4" />
              <span>Manage Blogs</span>
            </Link>
            {/* <Link
              to="/blogs/create"
              className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-700 flex items-center space-x-2"
            >
              <Plus className="w-4 h-4" />
              <span>Create Blog</span>
            </Link>
             */}
            {/* Course Management Links */}
            <Link
              to="/courses"
              className="text-gray-700 hover:text-green-600 px-3 py-2 rounded-md text-sm font-medium flex items-center space-x-1"
            >
              <BookOpen className="w-4 h-4" />
              <span>Manage Courses</span>
            </Link>
            {/* <Link
              to="/courses/create"
              className="bg-green-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-green-700 flex items-center space-x-2"
            >
              <Plus className="w-4 h-4" />
              <span>Create Course</span>
            </Link> */}
            
            {/* User Info and Logout */}
            <div className="flex items-center space-x-3 ml-4 pl-4 border-l border-gray-200">
              <span className="text-sm text-gray-700">Welcome, {admin?.name}</span>
              <button
                onClick={logout}
                className="text-gray-700 hover:text-red-600 p-2 rounded-md"
                title="Logout"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="md:hidden">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="text-gray-700 hover:text-gray-900 p-2"
            >
              <Menu className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden border-t border-gray-200 bg-white">
            <div className="px-2 pt-2 pb-3 space-y-1">
              {/* Blog Management Mobile Links */}
              <div className="text-xs font-medium text-gray-500 uppercase tracking-wider px-3 py-1">
                Blog Management
              </div>
              <Link
                to="/blogs"
                className="text-gray-700 hover:text-blue-600 block px-3 py-2 text-base font-medium flex items-center space-x-2"
                onClick={() => setIsMenuOpen(false)}
              >
                <FileText className="w-4 h-4" />
                <span>Manage Blogs</span>
              </Link>
              <Link
                to="/blogs/create"
                className="text-gray-700 hover:text-blue-600 block px-3 py-2 text-base font-medium flex items-center space-x-2"
                onClick={() => setIsMenuOpen(false)}
              >
                <Plus className="w-4 h-4" />
                <span>Create Blog</span>
              </Link>
              
              {/* Course Management Mobile Links */}
              <div className="text-xs font-medium text-gray-500 uppercase tracking-wider px-3 py-1 mt-4">
                Course Management
              </div>
              <Link
                to="/admin/courses"
                className="text-gray-700 hover:text-green-600 block px-3 py-2 text-base font-medium flex items-center space-x-2"
                onClick={() => setIsMenuOpen(false)}
              >
                <BookOpen className="w-4 h-4" />
                <span>Manage Courses</span>
              </Link>
              <Link
                to="/admin/courses/create"
                className="text-gray-700 hover:text-green-600 block px-3 py-2 text-base font-medium flex items-center space-x-2"
                onClick={() => setIsMenuOpen(false)}
              >
                <Plus className="w-4 h-4" />
                <span>Create Course</span>
              </Link>
              
              {/* Logout Button */}
              <button
                onClick={() => {
                  logout();
                  setIsMenuOpen(false);
                }}
                className="text-red-600 hover:text-red-700 block px-3 py-2 text-base font-medium w-full text-left flex items-center space-x-2"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;