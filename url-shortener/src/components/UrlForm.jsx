import React, { useState } from 'react';
import Logger from '../utils/Logger';
import { validateUrl, generateShortCode } from '../utils/urlUtils';
import storage from '../utils/storage';

const UrlForm = ({ onUrlShortened, urls }) => {
  const [formData, setFormData] = useState({
    originalUrl: '',
    validityMinutes: '',
    customCode: ''
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const validateForm = () => {
    const newErrors = {};

    if (!formData.originalUrl) {
      newErrors.originalUrl = 'URL is required';
    } else if (!validateUrl(formData.originalUrl)) {
      newErrors.originalUrl = 'Please enter a valid URL (must start with http:// or https://)';
    }

    if (formData.validityMinutes && (isNaN(formData.validityMinutes) || parseInt(formData.validityMinutes) <= 0)) {
      newErrors.validityMinutes = 'Validity period must be a positive number';
    }

    if (formData.customCode) {
      if (formData.customCode.length < 3) {
        newErrors.customCode = 'Custom code must be at least 3 characters';
      } else if (!/^[A-Za-z0-9]+$/.test(formData.customCode)) {
        newErrors.customCode = 'Custom code can only contain letters and numbers';
      } else if (urls.some(url => url.shortCode === formData.customCode)) {
        newErrors.customCode = 'This custom code is already taken';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      Logger.warn('Form validation failed', { errors });
      return;
    }

    setIsLoading(true);
    
    try {
      await new Promise(resolve => setTimeout(resolve, 500));

      const shortCode = generateShortCode(formData.customCode);
      const createdAt = new Date().toISOString();
      const expiryDate = formData.validityMinutes 
        ? new Date(Date.now() + parseInt(formData.validityMinutes) * 60000).toISOString()
        : null;

      const urlData = {
        id: Date.now().toString(),
        originalUrl: formData.originalUrl,
        shortCode,
        shortUrl: `https://short.ly/${shortCode}`,
        createdAt,
        expiryDate,
        clicks: 0,
        clickData: []
      };

      storage.addUrl(urlData);
      onUrlShortened(urlData);

      setSuccessMessage(`URL shortened successfully! Short URL: https://short.ly/${shortCode}`);
      setFormData({ originalUrl: '', validityMinutes: '', customCode: '' });
      
      setTimeout(() => setSuccessMessage(''), 5000);

    } catch (error) {
      Logger.error('Failed to shorten URL', { error: error.message });
      setErrors({ general: 'Failed to shorten URL. Please try again.' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    if (errors[field]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {successMessage && (
        <div className="success-message">
          <i className="fas fa-check-circle"></i>
          {successMessage}
        </div>
      )}

      {errors.general && (
        <div className="error-message" style={{ marginBottom: '1rem' }}>
          <i className="fas fa-exclamation-triangle"></i>
          {errors.general}
        </div>
      )}

      <div className="form-group">
        <label className="form-label">
          <i className="fas fa-link"></i>
          Enter URL to shorten *
        </label>
        <input
          type="url"
          className={`form-input ${errors.originalUrl ? 'error' : ''}`}
          placeholder="https://example.com/very-long-url"
          value={formData.originalUrl}
          onChange={(e) => handleInputChange('originalUrl', e.target.value)}
        />
        {errors.originalUrl && (
          <div className="error-message">
            <i className="fas fa-exclamation-triangle"></i>
            {errors.originalUrl}
          </div>
        )}
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">
            <i className="fas fa-clock"></i>
            Validity Period (minutes)
          </label>
          <input
            type="number"
            className={`form-input ${errors.validityMinutes ? 'error' : ''}`}
            placeholder="Leave empty for permanent"
            value={formData.validityMinutes}
            onChange={(e) => handleInputChange('validityMinutes', e.target.value)}
          />
          {errors.validityMinutes && (
            <div className="error-message">
              <i className="fas fa-exclamation-triangle"></i>
              {errors.validityMinutes}
            </div>
          )}
        </div>

        <div className="form-group">
          <label className="form-label">
            <i className="fas fa-edit"></i>
            Custom Short Code
          </label>
          <input
            type="text"
            className={`form-input ${errors.customCode ? 'error' : ''}`}
            placeholder="Optional custom code"
            value={formData.customCode}
            onChange={(e) => handleInputChange('customCode', e.target.value)}
          />
          {errors.customCode && (
            <div className="error-message">
              <i className="fas fa-exclamation-triangle"></i>
              {errors.customCode}
            </div>
          )}
        </div>
      </div>

      <button type="submit" className="btn btn-primary" disabled={isLoading}>
        {isLoading ? <div className="loading"></div> : <i className="fas fa-magic"></i>}
        {isLoading ? 'Shortening...' : 'Shorten URL'}
      </button>
    </form>
  );
};

export default UrlForm;