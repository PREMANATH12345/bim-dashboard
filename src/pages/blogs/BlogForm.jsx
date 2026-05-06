import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Save, X, CheckCircle, AlertCircle } from 'lucide-react';


const BlogForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = !!id;
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

  
  const [formData, setFormData] = useState({
    title: '',
    slug: '', 
    excerpt: '',
    author: '',
    image_url: '',
    category: '',
    tags: '',
    read_time: 5,
    content: {
      sections: [
        { type: 'paragraph', content: '' }
      ]
    }
  });

  const [imageFile, setImageFile] = useState(null);
const [uploading, setUploading] = useState(false);
const [imagePreview, setImagePreview] = useState('');
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });


  useEffect(() => {
  if (formData.image_url) {
    setImagePreview(formData.image_url);
  }
}, [formData.image_url]);



  useEffect(() => {
    if (isEditing) {
      fetchBlog();
    }
  }, [id, isEditing]);

  const fetchBlog = async () => {
    try {
      // const response = await fetch(`https://apibimback.rxsquare.in/api/blog/admin/${id}`, {
            const response = await fetch(`${API_BASE_URL}/blog/admin/${id}`, {

        credentials: 'include'
      });
      
      if (response.ok) {
        const data = await response.json();
        const blog = data.blog;
        setFormData({
          title: blog.title,
          excerpt: blog.excerpt || '',
          slug:blog.slug ||"",
          author: blog.author,
          image_url: blog.image_url || '',
          category: blog.category || '',
          tags: blog.tags ? blog.tags.join(', ') : '',
          read_time: blog.read_time || 5,
          content: blog.content
        });
      } else {
        setMessage({ type: 'error', text: 'Failed to fetch blog' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Network error' });
    } finally {
      setLoading(false);
    }
  };

  // const handleInputChange = (e) => {
  //   const { name, value } = e.target;
  //   setFormData(prev => ({
  //     ...prev,
  //     [name]: value
  //   }));
  // };

// Update handleInputChange to auto-generate slug
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    // setFormData(prev => ({
    //   ...prev,
    //   [name]: value
    // }));
    if (name === 'title') {
    const slug = value
      .toLowerCase()
      .replace(/[^a-z0-9 -]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim('-');
    
    setFormData(prev => ({
      ...prev,
      [name]: value,
      slug: slug
    }));
  } else {
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  }
  };


  const handleFileChange = async (e) => {
  const file = e.target.files[0];
  if (file) {
    setImageFile(file);
    setFormData(prev => ({ ...prev, image_url: '' }));
    
    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => setImagePreview(e.target.result);
    reader.readAsDataURL(file);
    
    // Upload file
    await uploadImage(file);
  }
};


const handleImageUrlChange = (e) => {
  const url = e.target.value;
  setFormData(prev => ({ ...prev, image_url: url }));
  setImageFile(null);
  setImagePreview(url);
};


const uploadImage = async (file) => {
  const formData = new FormData();
  formData.append('image', file);
  
  setUploading(true);
  try {
    const response = await fetch(`${API_BASE_URL}/upload`, {
      method: 'POST',
      credentials: 'include',
      body: formData
    });
    
    const data = await response.json();
    if (data.success) {
      setFormData(prev => ({ ...prev, image_url: data.imageUrl }));
      setImagePreview(data.imageUrl);
    }
  } catch (error) {
    console.error('Upload error:', error);
  } finally {
    setUploading(false);
  }
};


  const handleContentChange = (index, newContent) => {
    setFormData(prev => ({
      ...prev,
      content: {
        ...prev.content,
        sections: prev.content.sections.map((section, i) =>
          i === index ? { ...section, content: newContent } : section
        )
      }
    }));
  };

  const addContentSection = (type = 'paragraph') => {
    setFormData(prev => ({
      ...prev,
      content: {
        ...prev.content,
        sections: [...prev.content.sections, { type, content: '' }]
      }
    }));
  };

  const removeContentSection = (index) => {
    if (formData.content.sections.length === 1) return;
    
    setFormData(prev => ({
      ...prev,
      content: {
        ...prev.content,
        sections: prev.content.sections.filter((_, i) => i !== index)
      }
    }));
  };

  const handleSubmit = async (e) => {

    e.preventDefault();
    setSaving(true);
    setMessage({ type: '', text: '' });

    try {
      const payload = {
        ...formData,
        tags: formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag),
        read_time: parseInt(formData.read_time)
      };


      const url = isEditing 
  
                ? `${API_BASE_URL}/blog/admin/${id}`
        : `${API_BASE_URL}/blog/admin/create`;
        
      const method = isEditing ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        setMessage({ 
          type: 'success', 
          text: isEditing ? 'Blog updated successfully!' : 'Blog created successfully!' 
        });
        setTimeout(() => {
          navigate('/blogs');
        }, 2000);
      } else {
        const data = await response.json();
        setMessage({ type: 'error', text: data.message || 'Failed to save blog' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Network error' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading blog...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900">
          {isEditing ? 'Edit Blog' : 'Create New Blog'}
        </h2>
        <p className="text-gray-600">
          {isEditing ? 'Update your blog post' : 'Write a new blog post'}
        </p>
      </div>

      {message.text && (
        <div className={`mb-6 p-4 rounded-lg flex items-center space-x-2 ${
          message.type === 'success'
            ? 'bg-green-50 text-green-700 border border-green-200'
            : 'bg-red-50 text-red-700 border border-red-200'
        }`}>
          {message.type === 'success' ? (
            <CheckCircle className="w-5 h-5" />
          ) : (
            <AlertCircle className="w-5 h-5" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="bg-white shadow rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-6">Basic Information</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Title *
              </label>
              <input
                type="text"
                name="title"
                required
                value={formData.title}
                onChange={handleInputChange}
                className="block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter blog title"
              />
            </div>

                <div>
  <label className="block text-sm font-medium text-gray-700 mb-2">
    Slug (URL) *
  </label>
  <input
    type="text"
    name="slug"
    required
    value={formData.slug}
    onChange={handleInputChange}
    className="block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
    placeholder="course-url-slug"
  />
  <p className="text-xs text-gray-500 mt-1">
    URL-friendly version of the title. Will be auto-generated from title.
  </p>
</div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Author *
              </label>
              <input
                type="text"
                name="author"
                required
                value={formData.author}
                onChange={handleInputChange}
                className="block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Author name"
              />
            </div>
          </div>

          <div className="mt-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Excerpt
            </label>
            <textarea
              name="excerpt"
              rows="3"
              value={formData.excerpt}
              onChange={handleInputChange}
              className="block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Brief description of the blog post"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Category
              </label>
              <input
                type="text"
                name="category"
                value={formData.category}
                onChange={handleInputChange}
                className="block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g., Technology, Tutorial"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tags (comma separated)
              </label>
              <input
                type="text"
                name="tags"
                value={formData.tags}
                onChange={handleInputChange}
                className="block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="BIM, Revit, Architecture"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Read Time (minutes)
              </label>
              <input
                type="number"
                name="read_time"
                min="1"
                value={formData.read_time}
                onChange={handleInputChange}
                className="block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>

        <div className="mt-6">
  <label className="block text-sm font-medium text-gray-700 mb-2">
    Blog Image
  </label>
  
  {/* Image Preview */}
  {imagePreview && (
    <div className="mb-4">
      <img 
        src={imagePreview} 
        alt="Preview" 
        className="w-32 h-32 object-cover rounded-lg border"
      />
    </div>
  )}
  
  {/* File Upload */}
  <div className="mb-4">
    <label className="block text-sm font-medium text-gray-700 mb-2">
      Upload Image
    </label>
    <input
      type="file"
      accept="image/*"
      onChange={handleFileChange}
      disabled={uploading || formData.image_url}
      className="block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:opacity-50"
    />
    {uploading && <p className="text-sm text-gray-500 mt-1">Uploading...</p>}
  </div>

  {/* OR separator */}
  <div className="relative mb-4">
    <div className="absolute inset-0 flex items-center">
      <div className="w-full border-t border-gray-300" />
    </div>
    <div className="relative flex justify-center text-sm">
      <span className="px-2 bg-white text-gray-500">OR</span>
    </div>
  </div>

  {/* URL Input */}
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-2">
      Paste Image URL
    </label>
    <input
      type="url"
      name="image_url"
      value={formData.image_url}
      onChange={handleImageUrlChange}
      disabled={imageFile}
      className="block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:opacity-50"
      placeholder="https://example.com/image.jpg"
    />
  </div>
</div>
        </div>

        <div className="bg-white shadow rounded-lg p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-medium text-gray-900">Content Sections</h3>
            <div className="space-x-2">
              <button
                type="button"
                onClick={() => addContentSection('paragraph')}
                className="text-sm bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700"
              >
                Add Paragraph
              </button>
              <button
                type="button"
                onClick={() => addContentSection('heading')}
                className="text-sm bg-gray-600 text-white px-3 py-1 rounded hover:bg-gray-700"
              >
                Add Heading
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {formData.content.sections.map((section, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-gray-700 capitalize">
                    {section.type}
                  </span>
                  {formData.content.sections.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeContentSection(index)}
                      className="text-red-600 hover:text-red-800"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
                {section.type === 'heading' ? (
                  <input
                    type="text"
                    value={section.content}
                    onChange={(e) => handleContentChange(index, e.target.value)}
                    className="block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-semibold"
                    placeholder="Enter heading text"
                  />
                ) : (
                  <textarea
                    rows="4"
                    value={section.content}
                    onChange={(e) => handleContentChange(index, e.target.value)}
                    className="block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter paragraph content"
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        

        <div className="flex justify-end space-x-4">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center space-x-2"
          >
            {saving && <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>}
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : (isEditing ? 'Update Blog' : 'Create Blog')}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default BlogForm;