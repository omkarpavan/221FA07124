import React from 'react';
import Logger from '../utils/Logger';
import { isExpired, formatDate } from '../utils/urlUtils';
import storage from '../utils/storage';

const UrlList = ({ urls, onUrlClick }) => {
  const handleCopy = async (shortUrl) => {
    try {
      await navigator.clipboard.writeText(shortUrl);
      Logger.info('URL copied to clipboard', { shortUrl });
      
      const button = event.target.closest('button');
      const originalText = button.innerHTML;
      button.innerHTML = '<i class="fas fa-check"></i> Copied!';
      button.disabled = true;
      
      setTimeout(() => {
        button.innerHTML = originalText;
        button.disabled = false;
      }, 2000);
    } catch (error) {
      Logger.error('Failed to copy URL', { error: error.message });
      const textArea = document.createElement('textarea');
      textArea.value = shortUrl;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
    }
  };

  const handleVisit = (url) => {
    if (!isExpired(url.expiryDate)) {
      storage.recordClick(url.shortCode, {
        source: 'app_visit',
        timestamp: new Date().toISOString()
      });
      
      if (onUrlClick) {
        onUrlClick(url);
      }
      
      window.open(url.originalUrl, '_blank');
      Logger.info('URL visited from app', { shortCode: url.shortCode });
    }
  };

  if (urls.length === 0) {
    return (
      <div className="empty-state">
        <i className="fas fa-link"></i>
        <h3>No URLs shortened yet</h3>
        <p>Use the form above to shorten your first URL!</p>
      </div>
    );
  }

  const sortedUrls = [...urls].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  return (
    <div>
      <h3 style={{marginBottom: '1.5rem', color: '#374151'}}>
        <i className="fas fa-list"></i>
        Your Shortened URLs ({urls.length})
      </h3>
      
      {sortedUrls.map((url) => {
        const expired = isExpired(url.expiryDate);
        const recentClicks = url.clickData ? url.clickData.slice(-3) : [];
        
        return (
          <div key={url.id} className="url-item">
            <div className="url-header">
              <div className="url-info">
                <div className="short-url">{url.shortUrl}</div>
                <div className="original-url">{url.originalUrl}</div>
                <div className="url-meta">
                  <div className="meta-item">
                    <i className="fas fa-calendar"></i>
                    Created: {formatDate(url.createdAt)}
                  </div>
                  {url.expiryDate && (
                    <div className={`meta-item ${expired ? 'status-expired' : 'status-active'}`}>
                      <i className={`fas ${expired ? 'fa-times-circle' : 'fa-check-circle'}`}></i>
                      {expired ? 'Expired' : 'Expires'}: {formatDate(url.expiryDate)}
                    </div>
                  )}
                  <div className="meta-item">
                    <i className="fas fa-mouse-pointer"></i>
                    {url.clicks || 0} clicks
                  </div>
                </div>

                {/* Recent click data */}
                {recentClicks.length > 0 && (
                  <div className="click-data">
                    <h4 style={{fontSize: '0.875rem', marginBottom: '0.5rem', color: '#64748b'}}>
                      <i className="fas fa-chart-line"></i>
                      Recent Activity
                    </h4>
                    {recentClicks.map((click, index) => (
                      <div key={index} className="click-item">
                        <span>Click from {click.source || 'unknown'}</span>
                        <span>{formatDate(click.timestamp)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              
              <div className="url-actions">
                <button 
                  className="btn btn-secondary btn-small"
                  onClick={(e) => handleCopy(url.shortUrl)}
                  title="Copy short URL to clipboard"
                >
                  <i className="fas fa-copy"></i>
                  Copy
                </button>
                <button 
                  className="btn btn-primary btn-small"
                  onClick={() => handleVisit(url)}
                  disabled={expired}
                  title={expired ? 'This URL has expired' : 'Visit original URL'}
                >
                  <i className="fas fa-external-link-alt"></i>
                  Visit
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default UrlList;