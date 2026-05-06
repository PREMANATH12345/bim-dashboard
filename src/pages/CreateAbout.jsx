import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Save, X, CheckCircle, AlertCircle, Upload } from 'lucide-react';

const CreateAbout = () => {
  const navigate = useNavigate();
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

  const [formData, setFormData] = useState({
    sections: [
      {
        heading: '',
        paragraph: '',
        image_url: '',
        image_file: null,
        image_type: 'url' // 'url' or 'upload'
      },
      {
        heading: '',
        paragraph: '',
        image_url: '',
        image_file: null,
        image_type: 'url'
      },
      {
        heading: '',
        paragraph: '',
        image_url: '',
        image_file: null,
        image_type: 'url'
      }
    ]
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    fetchAboutData();
  }, []);

  const fetchAboutData = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/about/admin`, {
        credentials: 'include'
      });
      
      if (response.ok) {
        const data = await response.json();
        if (data.about && data.about.sections) {
          setFormData({
            sections: data.about.sections.map(section => ({
              ...section,
              image_file: null,
              image_type: section.image_url ? 'url' : 'upload'
            }))
          });
          setIsEditing(true);
        }
      }
    } catch (error) {
      console.error('Error fetching about data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (sectionIndex, field, value) => {
    setFormData(prev => ({
      ...prev,
      sections: prev.sections.map((section, index) =>
        index === sectionIndex 
          ? { ...section, [field]: value }
          : section
      )
    }));
  };

  const handleImageTypeChange = (sectionIndex, type) => {
    setFormData(prev => ({
      ...prev,
      sections: prev.sections.map((section, index) =>
        index === sectionIndex 
          ? { 
              ...section, 
              image_type: type,
              image_url: type === 'upload' ? '' : section.image_url,
              image_file: type === 'url' ? null : section.image_file
            }
          : section
      )
    }));
  };

  const handleFileChange = (sectionIndex, file) => {
    setFormData(prev => ({
      ...prev,
      sections: prev.sections.map((section, index) =>
        index === sectionIndex 
          ? { ...section, image_file: file }
          : section
      )
    }));
  };

  const validateForm = () => {
    for (let i = 0; i < formData.sections.length; i++) {
      const section = formData.sections[i];
      if (!section.heading.trim()) {
        setMessage({ type: 'error', text: `Section ${i + 1}: Heading is required` });
        return false;
      }
      if (!section.paragraph.trim()) {
        setMessage({ type: 'error', text: `Section ${i + 1}: Paragraph is required` });
        return false;
      }
      if (section.image_type === 'url' && !section.image_url.trim()) {
        setMessage({ type: 'error', text: `Section ${i + 1}: Image URL is required` });
        return false;
      }
      if (section.image_type === 'upload' && !section.image_file) {
        setMessage({ type: 'error', text: `Section ${i + 1}: Image file is required` });
        return false;
      }
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setSaving(true);
    setMessage({ type: '', text: '' });

    try {
      // For now, we'll just send the form data as JSON
      // In a real application, you'd handle file uploads separately
      const payload = {
        sections: formData.sections.map(section => ({
          heading: section.heading.trim(),
          paragraph: section.paragraph.trim(),
          image_url: section.image_type === 'url' ? section.image_url.trim() : '',
          image_file: section.image_type === 'upload' ? section.image_file?.name || '' : ''
        }))
      };

      const response = await fetch(`${API_BASE_URL}/about/admin/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        setMessage({ 
          type: 'success', 
          text: isEditing ? 'About page updated successfully!' : 'About page created successfully!' 
        });
        setTimeout(() => {
          navigate('/admin/dashboard');
        }, 2000);
      } else {
        const data = await response.json();
        setMessage({ type: 'error', text: data.message || 'Failed to save about page' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Network error' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading about page data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900">
          {isEditing ? 'Edit About Page' : 'Create About Page'}
        </h2>
        <p className="text-gray-600">
          {isEditing ? 'Update your about page content' : 'Create content for your about page'}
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
        {formData.sections.map((section, index) => (
          <div key={index} className="bg-white shadow rounded-lg p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-6">
              Section {index + 1}
            </h3>
            
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Heading *
                </label>
                <input
                  type="text"
                  required
                  value={section.heading}
                  onChange={(e) => handleInputChange(index, 'heading', e.target.value)}
                  className="block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder={`Enter heading for section ${index + 1}`}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Paragraph *
                </label>
                <textarea
                  required
                  rows="6"
                  value={section.paragraph}
                  onChange={(e) => handleInputChange(index, 'paragraph', e.target.value)}
                  className="block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder={`Enter paragraph content for section ${index + 1}`}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-4">
                  Image *
                </label>
                
                <div className="flex space-x-4 mb-4">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name={`imageType_${index}`}
                      value="url"
                      checked={section.image_type === 'url'}
                      onChange={() => handleImageTypeChange(index, 'url')}
                      className="mr-2"
                    />
                    Use Image URL
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name={`imageType_${index}`}
                      value="upload"
                      checked={section.image_type === 'upload'}
                      onChange={() => handleImageTypeChange(index, 'upload')}
                      className="mr-2"
                    />
                    Upload Image
                  </label>
                </div>

                {section.image_type === 'url' ? (
                  <input
                    type="url"
                    value={section.image_url}
                    onChange={(e) => handleInputChange(index, 'image_url', e.target.value)}
                    className="block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="https://example.com/image.jpg"
                  />
                ) : (
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
                    <div className="text-center">
                      <Upload className="mx-auto h-12 w-12 text-gray-400" />
                      <div className="mt-2">
                        <label className="cursor-pointer">
                          <span className="mt-2 block text-sm font-medium text-gray-900">
                            {section.image_file ? section.image_file.name : 'Upload an image'}
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleFileChange(index, e.target.files[0])}
                            className="hidden"
                          />
                        </label>
                      </div>
                      <p className="mt-1 text-xs text-gray-500">
                        PNG, JPG, GIF up to 10MB
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}

        <div className="flex justify-end space-x-4">
          <button
            type="button"
            onClick={() => navigate('/admin/dashboard')}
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
            <span>{saving ? 'Saving...' : (isEditing ? 'Update About Page' : 'Create About Page')}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateAbout;