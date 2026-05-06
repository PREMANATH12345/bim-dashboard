import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Save, CheckCircle, AlertCircle, Plus, Minus } from 'lucide-react';

const CourseForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = !!id;
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    description: '',
    long_description: '',
    image_url: '',
    category: '',
    duration: '',
    students: 0,
    rating: 0,
    price: '',
    quiz_price: 0,
    instructor: { name: '', bio: '', image: '' },
    whatYouWillGain: {},
    courseHighlights: {},
    howItWorks: {},
    preview_content: ''
  });

  const [courseQuizzes, setCourseQuizzes] = useState([])
  const [allQuizzes, setAllQuizzes] = useState([])
  const [quizMsg, setQuizMsg] = useState('')
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    if (isEditing) {
      fetchCourse();
      fetchCourseQuizzes();
      fetchAllQuizzes();
    }
  }, [id, isEditing]);

  useEffect(() => {
    return () => {
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  const fetchCourse = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/courses/admin/${id}`, {
        credentials: 'include'
      });
      if (response.ok) {
        const data = await response.json();
        const course = data.course;
        setFormData({
          title: course.title,
          slug: course.slug || '',
          description: course.description,
          long_description: course.long_description || '',
          image_url: course.image_url || '',
          category: course.category || '',
          duration: course.duration || '',
          students: course.students || 0,
          rating: course.rating || 0,
          price: course.price || '',
          quiz_price: course.quiz_price || 0,
          instructor: course.instructor || { name: '', bio: '', image: '' },
          whatYouWillGain: course.whatYouWillGain || {},
          courseHighlights: course.courseHighlights || {},
          howItWorks: course.howItWorks || {},
          preview_content: course.preview_content || ''
        });
      } else {
        setMessage({ type: 'error', text: 'Failed to fetch course' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Network error' });
    } finally {
      setLoading(false);
    }
  };

  const fetchCourseQuizzes = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/courses/admin/${id}/quizzes`, {
        credentials: 'include'
      });
      if (res.ok) {
        const d = await res.json();
        setCourseQuizzes(d.quizzes || []);
      }
    } catch (error) {
      console.error('Error fetching course quizzes:', error);
    }
  };

  const fetchAllQuizzes = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/courses/admin/quizzes/all`, {
        credentials: 'include'
      });
      if (res.ok) {
        const d = await res.json();
        setAllQuizzes(d.quizzes || []);
      }
    } catch (error) {
      console.error('Error fetching all quizzes:', error);
    }
  };

  const handleAddSingleQuiz = async (quizId) => {
    try {
      const res = await fetch(`${API_BASE_URL}/courses/admin/${id}/quizzes`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quizId })
      });
      if (res.ok) {
        setQuizMsg('Quiz linked successfully!');
        fetchCourseQuizzes();
        setTimeout(() => setQuizMsg(''), 3000);
      } else {
        setQuizMsg('Failed to link quiz');
      }
    } catch (error) {
      setQuizMsg('Failed to link quiz');
    }
  };

  const handleRemoveQuiz = async (quizId) => {
    if (!window.confirm('Remove this quiz from course?')) return;
    try {
      await fetch(`${API_BASE_URL}/courses/admin/${id}/quizzes/${quizId}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      fetchCourseQuizzes();
    } catch (error) {
      console.error('Error removing quiz:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name === 'title') {
      const slug = value
        .toLowerCase()
        .replace(/[^a-z0-9 -]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .trim('-');
      setFormData(prev => ({ ...prev, [name]: value, slug }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleInstructorChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      instructor: { ...prev.instructor, [field]: value }
    }));
  };

  const handleImageUpload = async (file) => {
    setUploading(true);
    const fd = new FormData();
    fd.append('image', file);
    try {
      const response = await fetch(`${API_BASE_URL}/upload`, {
        method: 'POST',
        credentials: 'include',
        body: fd,
      });
      if (response.ok) {
        const data = await response.json();
        setFormData(prev => ({ ...prev, image_url: data.imageUrl }));
        setImagePreview(URL.createObjectURL(file));
      } else {
        setMessage({ type: 'error', text: 'Image upload failed' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Upload error' });
    } finally {
      setUploading(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
      setFormData(prev => ({ ...prev, image_url: '' }));
      handleImageUpload(file);
    }
  };

  const handleImageUrlChange = (e) => {
    const url = e.target.value;
    setFormData(prev => ({ ...prev, image_url: url }));
    setImageFile(null);
    setImagePreview('');
  };

  const handleObjectChange = (field, key, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: { ...prev[field], [key]: value }
    }));
  };

  const addObjectItem = (field) => {
    const newKey = `item_${Object.keys(formData[field]).length + 1}`;
    setFormData(prev => ({
      ...prev,
      [field]: { ...prev[field], [newKey]: '' }
    }));
  };

  const removeObjectItem = (field, key) => {
    if (Object.keys(formData[field]).length === 1) return;
    const { [key]: removed, ...rest } = formData[field];
    setFormData(prev => ({ ...prev, [field]: rest }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage({ type: '', text: '' });

    try {
      const payload = {
        ...formData,
        students: parseInt(formData.students),
        rating: parseFloat(formData.rating),
        price: formData.price.toString(),
        quiz_price: parseFloat(formData.quiz_price) || 0
      };

      const url = isEditing
        ? `${API_BASE_URL}/courses/admin/update/${id}`
        : `${API_BASE_URL}/courses/admin/create`;

      const method = isEditing ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        setMessage({
          type: 'success',
          text: isEditing ? 'Course updated successfully!' : 'Course created successfully!'
        });
        setTimeout(() => {
          navigate('/admin/courses');
        }, 2000);
      } else {
        const data = await response.json();
        setMessage({ type: 'error', text: data.message || 'Failed to save course' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Network error' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[rgba(6,29,49,1)] to-[rgb(51,68,127)] p-8">
        <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-6">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-2 text-gray-600">Loading course...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[rgba(6,29,49,1)] to-[rgb(51,68,127)] p-8">
      <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-6">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900">
            {isEditing ? 'Edit Course' : 'Create New Course'}
          </h2>
          <p className="text-gray-600">
            {isEditing ? 'Update your course details' : 'Create a new course'}
          </p>
        </div>

        {message.text && (
          <div className={`mb-6 p-4 rounded-lg flex items-center space-x-2 ${
            message.type === 'success'
              ? 'bg-green-50 text-green-700 border border-green-200'
              : 'bg-red-50 text-red-700 border border-red-200'
          }`}>
            {message.type === 'success'
              ? <CheckCircle className="w-5 h-5" />
              : <AlertCircle className="w-5 h-5" />
            }
            <span>{message.text}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">

          {/* ── Basic Information ── */}
          <div className="bg-white shadow rounded-lg p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-6">Basic Information</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Title *</label>
                <input
                  type="text"
                  name="title"
                  required
                  value={formData.title}
                  onChange={handleInputChange}
                  className="block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter course title"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Slug (URL) *</label>
                <input
                  type="text"
                  name="slug"
                  required
                  value={formData.slug}
                  onChange={handleInputChange}
                  className="block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="course-url-slug"
                />
                <p className="text-xs text-gray-500 mt-1">Auto-generated from title.</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Category *</label>
                <input
                  type="text"
                  name="category"
                  required
                  value={formData.category}
                  onChange={handleInputChange}
                  className="block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="e.g., Web Development, Design"
                />
              </div>
            </div>

            <div className="mt-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Short Description *</label>
              <textarea
                name="description"
                rows="3"
                required
                value={formData.description}
                onChange={handleInputChange}
                className="block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Brief description of the course"
              />
            </div>

            <div className="mt-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Long Description</label>
              <textarea
                name="long_description"
                rows="5"
                value={formData.long_description}
                onChange={handleInputChange}
                className="block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Detailed description of the course"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Duration</label>
                <input
                  type="text"
                  name="duration"
                  value={formData.duration}
                  onChange={handleInputChange}
                  className="block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="e.g., 8 weeks, 40 hours"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Students</label>
                <input
                  type="number"
                  name="students"
                  min="0"
                  value={formData.students}
                  onChange={handleInputChange}
                  className="block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Rating</label>
                <input
                  type="number"
                  name="rating"
                  min="0"
                  max="5"
                  step="0.1"
                  value={formData.rating}
                  onChange={handleInputChange}
                  className="block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Course Price</label>
                <input
                  type="text"
                  name="price"
                  value={formData.price}
                  onChange={handleInputChange}
                  className="block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="e.g., ₹9999, Free"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Quiz Access Price (₹)
                </label>
                <input
                  type="number"
                  name="quiz_price"
                  min="0"
                  value={formData.quiz_price}
                  onChange={handleInputChange}
                  className="block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="e.g., 499"
                />
                <p className="text-xs text-gray-500 mt-1">
                  User pays once to unlock all quizzes in this course. Set 0 for free access.
                </p>
              </div>
            </div>

            {/* Course Image */}
            <div className="mt-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Course Image</label>

              {(imagePreview || formData.image_url) && (
                <div className="mb-4">
                  <img
                    src={imagePreview || formData.image_url}
                    alt="Preview"
                    className="w-32 h-32 object-cover rounded-lg border"
                    onError={e => e.target.style.display = 'none'}
                  />
                </div>
              )}

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Upload Image</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  disabled={uploading || !!formData.image_url}
                  className="block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:opacity-50"
                />
                {uploading && <p className="text-sm text-gray-500 mt-1">Uploading...</p>}
              </div>

              <div className="relative mb-4">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-300" />
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-white text-gray-500">OR</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Paste Image URL</label>
                <input
                  type="url"
                  name="image_url"
                  value={formData.image_url}
                  onChange={handleImageUrlChange}
                  disabled={!!imageFile}
                  className="block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:opacity-50"
                  placeholder="https://example.com/image.jpg"
                />
              </div>
            </div>

            {/* Preview Content */}
            <div className="mt-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Preview Content (Iframe URL)
              </label>
              <input
                type="url"
                name="preview_content"
                value={formData.preview_content}
                onChange={handleInputChange}
                className="block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="https://prebill.rxsquare.in/s/9-25-BDB5"
              />
              <p className="text-xs text-gray-500 mt-1">
                Enter the URL for the course preview iframe content
              </p>
            </div>
          </div>

          {/* ── Instructor Information ── */}
          <div className="bg-white shadow rounded-lg p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-6">Instructor Information</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Instructor Name</label>
                <input
                  type="text"
                  value={formData.instructor.name}
                  onChange={(e) => handleInstructorChange('name', e.target.value)}
                  className="block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Instructor name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Instructor Image URL</label>
                <input
                  type="url"
                  value={formData.instructor.image}
                  onChange={(e) => handleInstructorChange('image', e.target.value)}
                  className="block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="https://example.com/instructor.jpg"
                />
              </div>
            </div>

            <div className="mt-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Instructor Bio</label>
              <textarea
                rows="4"
                value={formData.instructor.bio}
                onChange={(e) => handleInstructorChange('bio', e.target.value)}
                className="block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Instructor biography"
              />
            </div>
          </div>

          {/* ── What You Will Gain ── */}
          <div className="bg-white shadow rounded-lg p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-medium text-gray-900">What You Will Gain</h3>
              <button
                type="button"
                onClick={() => addObjectItem('whatYouWillGain')}
                className="text-sm bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700 flex items-center space-x-1"
              >
                <Plus className="w-4 h-4" />
                <span>Add Item</span>
              </button>
            </div>
            <div className="space-y-4">
              {Object.entries(formData.whatYouWillGain).map(([key, value]) => (
                <div key={key} className="flex items-center space-x-2">
                  <input
                    type="text"
                    placeholder="Key (e.g., skill1)"
                    value={key}
                    onChange={(e) => {
                      const newKey = e.target.value;
                      const oldValue = formData.whatYouWillGain[key];
                      const newObj = { ...formData.whatYouWillGain };
                      delete newObj[key];
                      newObj[newKey] = oldValue;
                      setFormData(prev => ({ ...prev, whatYouWillGain: newObj }));
                    }}
                    className="w-1/3 border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                  <input
                    type="text"
                    value={value}
                    onChange={(e) => handleObjectChange('whatYouWillGain', key, e.target.value)}
                    className="flex-1 border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="What students will learn"
                  />
                  {Object.keys(formData.whatYouWillGain).length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeObjectItem('whatYouWillGain', key)}
                      className="text-red-600 hover:text-red-800 p-2"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* ── Course Highlights ── */}
          <div className="bg-white shadow rounded-lg p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-medium text-gray-900">Course Highlights</h3>
              <button
                type="button"
                onClick={() => addObjectItem('courseHighlights')}
                className="text-sm bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700 flex items-center space-x-1"
              >
                <Plus className="w-4 h-4" />
                <span>Add Highlight</span>
              </button>
            </div>
            <div className="space-y-4">
              {Object.entries(formData.courseHighlights).map(([key, value]) => (
                <div key={key} className="flex items-center space-x-2">
                  <input
                    type="text"
                    placeholder="Key (e.g., feature1)"
                    value={key}
                    onChange={(e) => {
                      const newKey = e.target.value;
                      const oldValue = formData.courseHighlights[key];
                      const newObj = { ...formData.courseHighlights };
                      delete newObj[key];
                      newObj[newKey] = oldValue;
                      setFormData(prev => ({ ...prev, courseHighlights: newObj }));
                    }}
                    className="w-1/3 border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                  <input
                    type="text"
                    value={value}
                    onChange={(e) => handleObjectChange('courseHighlights', key, e.target.value)}
                    className="flex-1 border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Course highlight"
                  />
                  {Object.keys(formData.courseHighlights).length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeObjectItem('courseHighlights', key)}
                      className="text-red-600 hover:text-red-800 p-2"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* ── How It Works ── */}
          <div className="bg-white shadow rounded-lg p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-medium text-gray-900">How It Works</h3>
              <button
                type="button"
                onClick={() => addObjectItem('howItWorks')}
                className="text-sm bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700 flex items-center space-x-1"
              >
                <Plus className="w-4 h-4" />
                <span>Add Step</span>
              </button>
            </div>
            <div className="space-y-4">
              {Object.entries(formData.howItWorks).map(([key, value]) => (
                <div key={key} className="flex items-center space-x-2">
                  <input
                    type="text"
                    placeholder="Key (e.g., step1)"
                    value={key}
                    onChange={(e) => {
                      const newKey = e.target.value;
                      const oldValue = formData.howItWorks[key];
                      const newObj = { ...formData.howItWorks };
                      delete newObj[key];
                      newObj[newKey] = oldValue;
                      setFormData(prev => ({ ...prev, howItWorks: newObj }));
                    }}
                    className="w-1/3 border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                  <input
                    type="text"
                    value={value}
                    onChange={(e) => handleObjectChange('howItWorks', key, e.target.value)}
                    className="flex-1 border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Step in the learning process"
                  />
                  {Object.keys(formData.howItWorks).length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeObjectItem('howItWorks', key)}
                      className="text-red-600 hover:text-red-800 p-2"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* ── Linked Quizzes (edit mode only) ── */}
          {isEditing && (
            <div className="bg-white shadow rounded-lg p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-1">Linked Quizzes</h3>
              <p className="text-sm text-gray-500 mb-4">
                Users pay ₹{formData.quiz_price || 0} once to unlock all quizzes in this course.
                {formData.quiz_price == 0 && ' (Currently free — set Quiz Access Price above to charge.)'}
              </p>

              {/* Already linked */}
              {courseQuizzes.length > 0 && (
                <div className="space-y-2 mb-6">
                  {courseQuizzes.map(q => (
                    <div
                      key={q.quiz_id}
                      className="flex items-center justify-between p-3 border rounded-lg bg-gray-50"
                    >
                      <div className="flex items-center gap-3 flex-wrap">
                        <span className="font-medium text-sm text-gray-900">{q.title}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                          q.quiz_for_website === 'paid'
                            ? 'bg-purple-100 text-purple-800'
                            : 'bg-green-100 text-green-800'
                        }`}>
                          {q.quiz_for_website}
                        </span>
                        <span className="text-xs text-gray-400">{q.visible_questions} questions</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveQuiz(q.quiz_id)}
                        className="text-red-600 hover:text-red-800 text-sm px-3 py-1 border border-red-200 rounded-md hover:bg-red-50 flex-shrink-0"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {courseQuizzes.length === 0 && (
                <p className="text-gray-400 text-sm mb-4">No quizzes linked to this course yet.</p>
              )}

              {/* Available to add */}
              <div className="border-t pt-4">
                <p className="text-sm font-medium text-gray-700 mb-3">
                  Available quizzes to add ({allQuizzes.filter(q => !courseQuizzes.find(cq => cq.quiz_id === q.quiz_id)).length})
                </p>

                {allQuizzes
                  .filter(q => !courseQuizzes.find(cq => cq.quiz_id === q.quiz_id))
                  .map(quiz => (
                    <div
                      key={quiz.quiz_id}
                      className="flex items-center justify-between p-3 border rounded-lg mb-2 bg-white hover:bg-gray-50"
                    >
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-medium text-gray-900">{quiz.title}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                          quiz.quiz_for_website === 'paid'
                            ? 'bg-purple-100 text-purple-800'
                            : 'bg-green-100 text-green-800'
                        }`}>
                          {quiz.quiz_for_website}
                        </span>
                        <span className="text-xs text-gray-400">{quiz.visible_questions} questions</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleAddSingleQuiz(quiz.quiz_id)}
                        className="bg-blue-600 hover:bg-blue-700 text-white text-sm px-3 py-1.5 rounded-md flex-shrink-0"
                      >
                        + Add
                      </button>
                    </div>
                  ))
                }

                {allQuizzes.filter(q => !courseQuizzes.find(cq => cq.quiz_id === q.quiz_id)).length === 0
                  && allQuizzes.length > 0 && (
                  <p className="text-gray-400 text-sm text-center py-3">
                    All available quizzes are already linked.
                  </p>
                )}

                {allQuizzes.length === 0 && (
                  <p className="text-gray-400 text-sm text-center py-3">
                    No quizzes found in the system.
                  </p>
                )}
              </div>

              {quizMsg && (
                <p className={`text-sm mt-3 font-medium ${
                  quizMsg.includes('Failed') ? 'text-red-600' : 'text-green-600'
                }`}>
                  {quizMsg}
                </p>
              )}
            </div>
          )}

          {/* ── Submit buttons ── */}
          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={() => navigate('/admin/courses')}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center space-x-2"
            >
              {saving && (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              )}
              <Save className="w-4 h-4" />
              <span>{saving ? 'Saving...' : (isEditing ? 'Update Course' : 'Create Course')}</span>
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};

export default CourseForm;