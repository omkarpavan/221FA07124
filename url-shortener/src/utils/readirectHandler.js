import Logger from './Logger';
import storage from './storage';
import { isExpired } from './urlUtils';

/**
 * URL Redirect Handler
 * Handles the redirection logic for shortened URLs
 */
class RedirectHandler {
  /**
   * Handle URL redirection
   * @param {string} shortCode - Short code from the URL
   * @returns {Object} Redirect result
   */
  static handleRedirect(shortCode) {
    try {
      Logger.info('Processing redirect request', { shortCode });

      // Find URL by short code
      const urlData = storage.findByShortCode(shortCode);
      
      if (!urlData) {
        Logger.warn('Short URL not found', { shortCode });
        return {
          success: false,
          error: 'URL not found',
          errorCode: 'NOT_FOUND',
          message: 'The requested short URL does not exist.'
        };
      }

      // Check if URL has expired
      if (isExpired(urlData.expiryDate)) {
        Logger.warn('Attempting to access expired URL', { 
          shortCode, 
          expiryDate: urlData.expiryDate 
        });
        return {
          success: false,
          error: 'URL expired',
          errorCode: 'EXPIRED',
          message: 'This short URL has expired and is no longer accessible.',
          expiryDate: urlData.expiryDate
        };
      }

      // Record the click
      try {
        storage.recordClick(shortCode, {
          source: 'redirect',
          timestamp: new Date().toISOString(),
          userAgent: navigator.userAgent,
          referrer: document.referrer || 'direct'
        });
      } catch (clickError) {
        // Don't fail the redirect if click recording fails
        Logger.error('Failed to record click during redirect', {
          shortCode,
          error: clickError.message
        });
      }

      Logger.info('Successful redirect', {
        shortCode,
        originalUrl: urlData.originalUrl,
        totalClicks: (urlData.clicks || 0) + 1
      });

      return {
        success: true,
        originalUrl: urlData.originalUrl,
        shortCode,
        urlData
      };

    } catch (error) {
      Logger.error('Redirect handler error', {
        shortCode,
        error: error.message,
        stack: error.stack
      });

      return {
        success: false,
        error: 'Internal error',
        errorCode: 'INTERNAL_ERROR',
        message: 'An internal error occurred while processing the redirect.'
      };
    }
  }

  /**
   * Perform the actual redirect
   * @param {string} shortCode - Short code to redirect
   * @param {boolean} newWindow - Open in new window/tab
   */
  static redirect(shortCode, newWindow = true) {
    const result = this.handleRedirect(shortCode);

    if (result.success) {
      if (newWindow) {
        window.open(result.originalUrl, '_blank');
      } else {
        window.location.href = result.originalUrl;
      }
    } else {
      this.showErrorPage(result);
    }

    return result;
  }

  /**
   * Show error page for failed redirects
   * @param {Object} errorResult - Error result from handleRedirect
   */
  static showErrorPage(errorResult) {
    const errorHtml = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>URL Not Found - URL Shortener</title>
        <style>
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            margin: 0;
            padding: 0;
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
          }
          .error-container {
            background: white;
            padding: 3rem;
            border-radius: 20px;
            box-shadow: 0 20px 40px rgba(0,0,0,0.1);
            text-align: center;
            max-width: 500px;
            margin: 2rem;
          }
          .error-icon {
            font-size: 4rem;
            color: #ef4444;
            margin-bottom: 1rem;
          }
          .error-title {
            font-size: 2rem;
            font-weight: 700;
            color: #374151;
            margin-bottom: 1rem;
          }
          .error-message {
            color: #6b7280;
            font-size: 1.1rem;
            margin-bottom: 2rem;
            line-height: 1.6;
          }
          .back-button {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            border: none;
            padding: 1rem 2rem;
            border-radius: 12px;
            font-size: 1rem;
            font-weight: 600;
            cursor: pointer;
            text-decoration: none;
            display: inline-block;
            transition: all 0.3s ease;
          }
          .back-button:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 25px rgba(102, 126, 234, 0.4);
          }
        </style>
      </head>
      <body>
        <div class="error-container">
          <div class="error-icon">🔗</div>
          <h1 class="error-title">${this.getErrorTitle(errorResult.errorCode)}</h1>
          <p class="error-message">${errorResult.message}</p>
          <a href="#" onclick="window.close(); return false;" class="back-button">
            Go Back
          </a>
        </div>
      </body>
      </html>
    `;

    // Open error page in new window
    const errorWindow = window.open('', '_blank');
    errorWindow.document.write(errorHtml);
    errorWindow.document.close();
  }

  /**
   * Get appropriate error title based on error code
   * @param {string} errorCode - Error code
   * @returns {string} Error title
   */
  static getErrorTitle(errorCode) {
    switch (errorCode) {
      case 'NOT_FOUND':
        return 'URL Not Found';
      case 'EXPIRED':
        return 'URL Expired';
      case 'INTERNAL_ERROR':
        return 'Something Went Wrong';
      default:
        return 'Error';
    }
  }

  /**
   * Validate short code format
   * @param {string} shortCode - Short code to validate
   * @returns {boolean} True if valid format
   */
  static isValidShortCode(shortCode) {
    if (!shortCode || typeof shortCode !== 'string') {
      return false;
    }

    // Check length and characters
    return /^[A-Za-z0-9]{3,20}$/.test(shortCode);
  }

  /**
   * Extract short code from URL
   * @param {string} url - Full URL or short code
   * @returns {string|null} Extracted short code
   */
  static extractShortCode(url) {
    if (!url || typeof url !== 'string') {
      return null;
    }

    // If it's already just a short code
    if (this.isValidShortCode(url)) {
      return url;
    }

    try {
      const urlObj = new URL(url);
      const pathname = urlObj.pathname;
      
      // Extract code after the last slash
      const parts = pathname.split('/');
      const lastPart = parts[parts.length - 1];
      
      if (this.isValidShortCode(lastPart)) {
        return lastPart;
      }
    } catch (error) {
      // Not a valid URL, might be just the short code
      const trimmed = url.replace(/^\/+|\/+$/g, ''); // Remove leading/trailing slashes
      if (this.isValidShortCode(trimmed)) {
        return trimmed;
      }
    }

    return null;
  }

  /**
   * Get redirect statistics
   * @returns {Object} Redirect statistics
   */
  static getRedirectStats() {
    try {
      const urls = storage.getUrls();
      const totalRedirects = urls.reduce((sum, url) => sum + (url.clicks || 0), 0);
      const recentRedirects = urls
        .flatMap(url => url.clickData || [])
        .filter(click => click.source === 'redirect')
        .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
        .slice(0, 10);

      return {
        totalRedirects,
        activeUrls: urls.filter(url => !isExpired(url.expiryDate)).length,
        recentRedirects,
        topUrls: urls
          .sort((a, b) => (b.clicks || 0) - (a.clicks || 0))
          .slice(0, 5)
      };
    } catch (error) {
      Logger.error('Failed to get redirect stats', { error: error.message });
      return {
        totalRedirects: 0,
        activeUrls: 0,
        recentRedirects: [],
        topUrls: []
      };
    }
  }
}

export default RedirectHandler;