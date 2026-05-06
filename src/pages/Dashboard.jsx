import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FileText, CheckCircle, EyeOff, Plus, BookOpen, User} from 'lucide-react';


const Dashboard = () => {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const [stats, setStats] = useState({
    totalBlogs: 0,
    activeBlogs: 0,
    inactiveBlogs: 0,
    totalCourses: 0,
    activeCourses: 0,
    inactiveCourses: 0
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      // Fetch blog stats
      // const blogResponse = await fetch('https://apibimback.rxsquare.in/api/blog/admin/all', {
            const blogResponse = await fetch(`${API_BASE_URL}/blog/admin/all`, {

        credentials: 'include'
      });
      
      // Fetch course stats
      // const courseResponse = await fetch('https://apibimback.rxsquare.in/api/courses/admin/all', {
            const courseResponse = await fetch(`${API_BASE_URL}/courses/admin/all`, {

        credentials: 'include'
      });
      
      if (blogResponse.ok && courseResponse.ok) {
        const blogData = await blogResponse.json();
        const courseData = await courseResponse.json();
        
        const blogs = blogData.blogs;
        const courses = courseData.courses;
        
        setStats({
          totalBlogs: blogs.length,
          activeBlogs: blogs.filter(blog => blog.is_active).length,
          inactiveBlogs: blogs.filter(blog => !blog.is_active).length,
          totalCourses: courses.length,
          activeCourses: courses.filter(course => course.is_active).length,
          inactiveCourses: courses.filter(course => !course.is_active).length
        });
      }
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900">Dashboard Overview</h2>
        <p className="text-gray-600">Manage your BIM education content</p>
      </div>

      {/* Blog Statistics */}
      <div className="mb-10">
        <h3 className="text-xl font-semibold text-gray-800 mb-4">Blog Statistics</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <FileText className="w-6 h-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Blogs</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.totalBlogs}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Active Blogs</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.activeBlogs}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-gray-100 rounded-lg">
                <EyeOff className="w-6 h-6 text-gray-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Inactive Blogs</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.inactiveBlogs}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow">
          <div className="p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Blog Quick Actions</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Link
                to="/blogs/create"
                className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <Plus className="w-8 h-8 text-blue-600" />
                <div className="ml-4">
                  <p className="font-medium text-gray-900">Create New Blog</p>
                  <p className="text-sm text-gray-600">Add a new blog post</p>
                </div>
              </Link>
              <Link
                to="/blogs"
                className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <FileText className="w-8 h-8 text-green-600" />
                <div className="ml-4">
                  <p className="font-medium text-gray-900">Manage Blogs</p>
                  <p className="text-sm text-gray-600">Edit, activate, or delete blogs</p>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Course Statistics */}
      <div>
        <h3 className="text-xl font-semibold text-gray-800 mb-4">Course Statistics</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-indigo-100 rounded-lg">
                <BookOpen className="w-6 h-6 text-indigo-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Courses</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.totalCourses}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Active Courses</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.activeCourses}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-gray-100 rounded-lg">
                <EyeOff className="w-6 h-6 text-gray-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Inactive Courses</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.inactiveCourses}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow">
          <div className="p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Course Quick Actions</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Link
                to="courses/create"
                className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <Plus className="w-8 h-8 text-indigo-600" />
                <div className="ml-4">
                  <p className="font-medium text-gray-900">Create New Course</p>
                  <p className="text-sm text-gray-600">Add a new course</p>
                </div>
              </Link>
              <Link
                to="/courses"
                className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <BookOpen className="w-8 h-8 text-green-600" />
                <div className="ml-4">
                  <p className="font-medium text-gray-900">Manage Courses</p>
                  <p className="text-sm text-gray-600">Edit, activate, or delete courses</p>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </div>
      {/* About Page Section */}
      <div className="mt-10">
        <h3 className="text-xl font-semibold text-gray-800 mb-4">About Page</h3>
        <div className="bg-white rounded-lg shadow">
          <div className="p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">About Page Management</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Link
                to="/about/create"
                className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <User className="w-8 h-8 text-purple-600" />
                <div className="ml-4">
                  <p className="font-medium text-gray-900">Edit About Page</p>
                  <p className="text-sm text-gray-600">Update your about page content</p>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;