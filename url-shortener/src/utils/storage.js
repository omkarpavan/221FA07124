import Logger from '../utils/Logger';

/**
 * Storage utility for managing URL data
 * Uses sessionStorage as per the requirements (no external storage APIs allowed)
 */
class Storage {
  constructor() {
    this.URLS_KEY = 'shortenedUrls';
    this.SETTINGS_KEY = 'appSettings';
    this.ANALYTICS_KEY = 'analyticsData';
  }

  /**
   * Get all shortened URLs from storage
   * @returns {Array} Array of URL objects
   */
  getUrls() {
    try {
      const urlsJson = sessionStorage.getItem(this.URLS_KEY);
      const urls = urlsJson ? JSON.parse(urlsJson) : [];
      
      Logger.info('Retrieved URLs from storage', { 
        count: urls.length,
        storageKey: this.URLS_KEY 
      });
      
      return urls;
    } catch (error) {
      Logger.error('Failed to retrieve URLs from storage', { 
        error: error.message,
        storageKey: this.URLS_KEY
      });
      return [];
    }
  }

  /**
   * Save URLs array to storage
   * @param {Array} urls - Array of URL objects to save
   */
  saveUrls(urls) {
    try {
      if (!Array.isArray(urls)) {
        throw new Error('URLs must be an array');
      }

      const urlsJson = JSON.stringify(urls);
      sessionStorage.setItem(this.URLS_KEY, urlsJson);
      
      Logger.info('Saved URLs to storage', { 
        count: urls.length,
        storageKey: this.URLS_KEY,
        dataSize: urlsJson.length
      });
      
      // Also update analytics data
      this.updateAnalytics(urls);
      
    } catch (error) {
      Logger.error('Failed to save URLs to storage', { 
        error: error.message,
        urlCount: urls ? urls.length : 'unknown',
        storageKey: this.URLS_KEY
      });
    }
  }

  /**
   * Add a new URL to storage
   * @param {Object} urlData - URL data object
   */
  addUrl(urlData) {
    try {
      if (!urlData || !urlData.shortCode || !urlData.originalUrl) {
        throw new Error('Invalid URL data');
      }

      const urls = this.getUrls();
      
      // Check for duplicate short codes
      if (urls.some(url => url.shortCode === urlData.shortCode)) {
        throw new Error('Short code already exists');
      }

      // Add timestamps and default values
      const newUrlData = {
        id: urlData.id || Date.now().toString(),
        originalUrl: urlData.originalUrl,
        shortCode: urlData.shortCode,
        shortUrl: urlData.shortUrl || `https://short.ly/${urlData.shortCode}`,
        createdAt: urlData.createdAt || new Date().toISOString(),
        expiryDate: urlData.expiryDate || null,
        clicks: urlData.clicks || 0,
        clickData: urlData.clickData || [],
        ...urlData
      };

      urls.push(newUrlData);
      this.saveUrls(urls);
      
      Logger.logUserAction('URL_CREATED', {
        shortCode: newUrlData.shortCode,
        originalUrl: newUrlData.originalUrl,
        hasExpiry: !!newUrlData.expiryDate,
        isCustomCode: !!urlData.customCode
      });
      
      return newUrlData;
    } catch (error) {
      Logger.error('Failed to add URL', { 
        error: error.message,
        shortCode: urlData?.shortCode,
        originalUrl: urlData?.originalUrl
      });
      throw error;
    }
  }

  /**
   * Update an existing URL
   * @param {string} shortCode - Short code of URL to update
   * @param {Object} updateData - Data to update
   */
  updateUrl(shortCode, updateData) {
    try {
      const urls = this.getUrls();
      const index = urls.findIndex(url => url.shortCode === shortCode);
      
      if (index === -1) {
        throw new Error('URL not found');
      }

      urls[index] = { 
        ...urls[index], 
        ...updateData,
        updatedAt: new Date().toISOString()
      };
      
      this.saveUrls(urls);
      
      Logger.logUserAction('URL_UPDATED', {
        shortCode,
        updateData,
        timestamp: new Date().toISOString()
      });
      
      return urls[index];
    } catch (error) {
      Logger.error('Failed to update URL', { 
        error: error.message,
        shortCode,
        updateData
      });
      throw error;
    }
  }

  /**
   * Delete a URL
   * @param {string} shortCode - Short code of URL to delete
   */
  deleteUrl(shortCode) {
    try {
      const urls = this.getUrls();
      const index = urls.findIndex(url => url.shortCode === shortCode);
      
      if (index === -1) {
        throw new Error('URL not found');
      }

      const deletedUrl = urls.splice(index, 1)[0];
      this.saveUrls(urls);
      
      Logger.logUserAction('URL_DELETED', {
        shortCode,
        originalUrl: deletedUrl.originalUrl,
        totalClicks: deletedUrl.clicks || 0
      });
      
      return deletedUrl;
    } catch (error) {
      Logger.error('Failed to delete URL', { 
        error: error.message,
        shortCode
      });
      throw error;
    }
  }

  /**
   * Find URL by short code
   * @param {string} shortCode - Short code to find
   * @returns {Object|null} URL object or null if not found
   */
  findByShortCode(shortCode) {
    try {
      const urls = this.getUrls();
      const url = urls.find(url => url.shortCode === shortCode);
      
      if (url) {
        Logger.debug('URL found by short code', { shortCode, found: true });
      } else {
        Logger.debug('URL not found by short code', { shortCode, found: false });
      }
      
      return url || null;
    } catch (error) {
      Logger.error('Failed to find URL by short code', { 
        error: error.message,
        shortCode
      });
      return null;
    }
  }

  /**
   * Record a click on a URL
   * @param {string} shortCode - Short code of clicked URL
   * @param {Object} clickData - Additional click data
   */
  recordClick(shortCode, clickData = {}) {
    try {
      const urls = this.getUrls();
      const url = urls.find(u => u.shortCode === shortCode);
      
      if (!url) {
        throw new Error('URL not found');
      }

      // Increment click count
      url.clicks = (url.clicks || 0) + 1;
      
      // Add click data
      url.clickData = url.clickData || [];
      const clickRecord = {
        timestamp: new Date().toISOString(),
        userAgent: navigator.userAgent,
        referrer: document.referrer || 'direct',
        source: 'app',
        ...clickData
      };
      
      url.clickData.push(clickRecord);
      
      // Keep only last 100 clicks per URL to prevent storage bloat
      if (url.clickData.length > 100) {
        url.clickData = url.clickData.slice(-100);
      }

      url.lastClickAt = clickRecord.timestamp;
      
      this.saveUrls(urls);
      
      Logger.logUserAction('URL_CLICKED', {
        shortCode,
        totalClicks: url.clicks,
        originalUrl: url.originalUrl,
        clickSource: clickData.source || 'app'
      });
      
      return url;
    } catch (error) {
      Logger.error('Failed to record click', { 
        error: error.message,
        shortCode,
        clickData
      });
      throw error;
    }
  }

  /**
   * Get URLs with filters
   * @param {Object} filters - Filter options
   * @returns {Array} Filtered URLs
   */
  getFilteredUrls(filters = {}) {
    try {
      let urls = this.getUrls();
      
      // Filter by active/expired status
      if (filters.status === 'active') {
        urls = urls.filter(url => !this.isExpired(url.expiryDate));
      } else if (filters.status === 'expired') {
        urls = urls.filter(url => this.isExpired(url.expiryDate));
      }
      
      // Filter by date range
      if (filters.startDate) {
        const startDate = new Date(filters.startDate);
        urls = urls.filter(url => new Date(url.createdAt) >= startDate);
      }
      
      if (filters.endDate) {
        const endDate = new Date(filters.endDate);
        urls = urls.filter(url => new Date(url.createdAt) <= endDate);
      }
      
      // Filter by minimum clicks
      if (filters.minClicks) {
        urls = urls.filter(url => (url.clicks || 0) >= filters.minClicks);
      }
      
      // Sort results
      if (filters.sortBy) {
        urls.sort((a, b) => {
          switch (filters.sortBy) {
            case 'clicks':
              return (b.clicks || 0) - (a.clicks || 0);
            case 'created':
              return new Date(b.createdAt) - new Date(a.createdAt);
            case 'alphabetical':
              return a.shortCode.localeCompare(b.shortCode);
            default:
              return 0;
          }
        });
      }
      
      Logger.debug('URLs filtered', { 
        originalCount: this.getUrls().length,
        filteredCount: urls.length,
        filters
      });
      
      return urls;
    } catch (error) {
      Logger.error('Failed to filter URLs', { 
        error: error.message,
        filters
      });
      return this.getUrls();
    }
  }

  /**
   * Check if URL is expired
   * @param {string} expiryDate - ISO date string
   * @returns {boolean} True if expired
   */
  isExpired(expiryDate) {
    if (!expiryDate) return false;
    return new Date() > new Date(expiryDate);
  }

  /**
   * Update analytics data
   * @param {Array} urls - URLs array
   */
  updateAnalytics(urls) {
    try {
      const analytics = {
        totalUrls: urls.length,
        totalClicks: urls.reduce((sum, url) => sum + (url.clicks || 0), 0),
        activeUrls: urls.filter(url => !this.isExpired(url.expiryDate)).length,
        expiredUrls: urls.filter(url => this.isExpired(url.expiryDate)).length,
        lastUpdated: new Date().toISOString()
      };
      
      sessionStorage.setItem(this.ANALYTICS_KEY, JSON.stringify(analytics));
    } catch (error) {
      Logger.error('Failed to update analytics', { error: error.message });
    }
  }

  /**
   * Get analytics data
   * @returns {Object} Analytics object
   */
  getAnalytics() {
    try {
      const analyticsJson = sessionStorage.getItem(this.ANALYTICS_KEY);
      return analyticsJson ? JSON.parse(analyticsJson) : {};
    } catch (error) {
      Logger.error('Failed to get analytics', { error: error.message });
      return {};
    }
  }

  /**
   * Clear all data
   */
  clearAll() {
    try {
      sessionStorage.removeItem(this.URLS_KEY);
      sessionStorage.removeItem(this.ANALYTICS_KEY);
      sessionStorage.removeItem(this.SETTINGS_KEY);
      
      Logger.logUserAction('DATA_CLEARED', {
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      Logger.error('Failed to clear data', { error: error.message });
    }
  }

  /**
   * Export data as JSON
   * @returns {Object} Exported data
   */
  exportData() {
    try {
      const data = {
        urls: this.getUrls(),
        analytics: this.getAnalytics(),
        exportedAt: new Date().toISOString(),
        version: '1.0'
      };
      
      Logger.logUserAction('DATA_EXPORTED', {
        urlCount: data.urls.length,
        timestamp: data.exportedAt
      });
      
      return data;
    } catch (error) {
      Logger.error('Failed to export data', { error: error.message });
      return null;
    }
  }

  /**
   * Import data from JSON
   * @param {Object} data - Data to import
   */
  importData(data) {
    try {
      if (!data || !Array.isArray(data.urls)) {
        throw new Error('Invalid data format');
      }
      
      this.saveUrls(data.urls);
      
      Logger.logUserAction('DATA_IMPORTED', {
        urlCount: data.urls.length,
        timestamp: new Date().toISOString()
      });
      
      return true;
    } catch (error) {
      Logger.error('Failed to import data', { error: error.message });
      return false;
    }
  }
}

const storage = new Storage();
export default storage;