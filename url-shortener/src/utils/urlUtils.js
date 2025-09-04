
/**
 * Validate if a string is a valid URL
 * @param {string} url - URL to validate
 * @returns {boolean} - True if valid URL
 */
export const validateUrl = (url) => {
  if (!url || typeof url !== 'string') {
    return false;
  }

  try {
    const urlObj = new URL(url);
    // Must start with http:// or https://
    return urlObj.protocol === 'http:' || urlObj.protocol === 'https:';
  } catch (error) {
    return false;
  }
};

/**
 * Generate a random short code
 * @param {string} customCode - Optional custom code
 * @returns {string} - Generated or custom short code
 */
export const generateShortCode = (customCode = null) => {
  if (customCode && typeof customCode === 'string' && customCode.trim()) {
    return customCode.trim();
  }

  // Character set for random code generation
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  
  // Generate 6-character random code
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  
  return result;
};

/**
 * Check if a URL has expired based on its expiry date
 * @param {string|null} expiryDate - ISO date string or null
 * @returns {boolean} - True if expired
 */
export const isExpired = (expiryDate) => {
  if (!expiryDate) {
    return false; // No expiry date means permanent
  }
  
  try {
    return new Date() > new Date(expiryDate);
  } catch (error) {
    // If date parsing fails, consider it expired for safety
    return true;
  }
};

/**
 * Format a date string for display
 * @param {string} dateString - ISO date string
 * @returns {string} - Formatted date string
 */
export const formatDate = (dateString) => {
  if (!dateString) {
    return 'Never';
  }
  
  try {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch (error) {
    return 'Invalid Date';
  }
};

/**
 * Format a date for relative time (e.g., "2 hours ago")
 * @param {string} dateString - ISO date string
 * @returns {string} - Relative time string
 */
export const formatRelativeTime = (dateString) => {
  if (!dateString) {
    return 'Unknown';
  }
  
  try {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMinutes = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMinutes / 60);
    const diffDays = Math.floor(diffHours / 24);
    
    if (diffMinutes < 1) {
      return 'Just now';
    } else if (diffMinutes < 60) {
      return `${diffMinutes} minute${diffMinutes !== 1 ? 's' : ''} ago`;
    } else if (diffHours < 24) {
      return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
    } else if (diffDays < 7) {
      return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;
    } else {
      return formatDate(dateString);
    }
  } catch (error) {
    return 'Unknown';
  }
};

/**
 * Validate custom short code
 * @param {string} code - Custom code to validate
 * @param {Array} existingUrls - Array of existing URLs to check for uniqueness
 * @returns {Object} - Validation result with isValid and error message
 */
export const validateCustomCode = (code, existingUrls = []) => {
  if (!code || typeof code !== 'string') {
    return { isValid: true, error: null }; // Empty code is valid (will generate random)
  }

  const trimmedCode = code.trim();

  // Minimum length check
  if (trimmedCode.length < 3) {
    return {
      isValid: false,
      error: 'Custom code must be at least 3 characters long'
    };
  }

  // Maximum length check
  if (trimmedCode.length > 20) {
    return {
      isValid: false,
      error: 'Custom code must be no more than 20 characters long'
    };
  }

  // Character validation (only alphanumeric)
  if (!/^[A-Za-z0-9]+$/.test(trimmedCode)) {
    return {
      isValid: false,
      error: 'Custom code can only contain letters and numbers'
    };
  }

  // Reserved words check
  const reservedWords = ['admin', 'api', 'www', 'app', 'help', 'about', 'contact', 'terms', 'privacy'];
  if (reservedWords.includes(trimmedCode.toLowerCase())) {
    return {
      isValid: false,
      error: 'This code is reserved and cannot be used'
    };
  }

  // Uniqueness check
  if (existingUrls.some(url => url.shortCode === trimmedCode)) {
    return {
      isValid: false,
      error: 'This custom code is already taken'
    };
  }

  return { isValid: true, error: null };
};

/**
 * Generate expiry date from minutes
 * @param {number|string} minutes - Number of minutes from now
 * @returns {string|null} - ISO date string or null if invalid
 */
export const generateExpiryDate = (minutes) => {
  if (!minutes) {
    return null; // No expiry
  }

  const minutesNum = parseInt(minutes);
  if (isNaN(minutesNum) || minutesNum <= 0) {
    return null;
  }

  const expiryDate = new Date(Date.now() + minutesNum * 60000);
  return expiryDate.toISOString();
};

/**
 * Calculate time remaining until expiry
 * @param {string} expiryDate - ISO date string
 * @returns {Object} - Object with remaining time details
 */
export const getTimeRemaining = (expiryDate) => {
  if (!expiryDate) {
    return { expired: false, permanent: true, timeString: 'Permanent' };
  }

  try {
    const expiry = new Date(expiryDate);
    const now = new Date();
    const diffMs = expiry - now;

    if (diffMs <= 0) {
      return { expired: true, permanent: false, timeString: 'Expired' };
    }

    const diffMinutes = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMinutes / 60);
    const diffDays = Math.floor(diffHours / 24);

    let timeString;
    if (diffDays > 0) {
      timeString = `${diffDays} day${diffDays !== 1 ? 's' : ''} remaining`;
    } else if (diffHours > 0) {
      timeString = `${diffHours} hour${diffHours !== 1 ? 's' : ''} remaining`;
    } else {
      timeString = `${diffMinutes} minute${diffMinutes !== 1 ? 's' : ''} remaining`;
    }

    return {
      expired: false,
      permanent: false,
      timeString,
      days: diffDays,
      hours: diffHours % 24,
      minutes: diffMinutes % 60
    };
  } catch (error) {
    return { expired: true, permanent: false, timeString: 'Invalid Date' };
  }
};

/**
 * Extract domain from URL
 * @param {string} url - Full URL
 * @returns {string} - Domain name
 */
export const extractDomain = (url) => {
  if (!url || typeof url !== 'string') {
    return 'Unknown';
  }

  try {
    const urlObj = new URL(url);
    return urlObj.hostname.replace('www.', '');
  } catch (error) {
    return 'Invalid URL';
  }
};

/**
 * Truncate URL for display
 * @param {string} url - URL to truncate
 * @param {number} maxLength - Maximum length
 * @returns {string} - Truncated URL
 */
export const truncateUrl = (url, maxLength = 50) => {
  if (!url || typeof url !== 'string') {
    return '';
  }

  if (url.length <= maxLength) {
    return url;
  }

  return url.substring(0, maxLength - 3) + '...';
};

/**
 * Get URL status based on expiry and other factors
 * @param {Object} urlData 
 * @returns {Object}
 */
export const getUrlStatus = (urlData) => {
  if (!urlData) {
    return { status: 'unknown', className: '', icon: 'fas fa-question' };
  }

  if (isExpired(urlData.expiryDate)) {
    return { 
      status: 'expired', 
      className: 'status-expired', 
      icon: 'fas fa-times-circle' 
    };
  }

  if (urlData.expiryDate) {
    const timeRemaining = getTimeRemaining(urlData.expiryDate);
    if (timeRemaining.hours < 24 && !timeRemaining.expired) {
      return { 
        status: 'expiring', 
        className: 'status-warning', 
        icon: 'fas fa-exclamation-triangle' 
      };
    }
  }

  return { 
    status: 'active', 
    className: 'status-active', 
    icon: 'fas fa-check-circle' 
  };
};