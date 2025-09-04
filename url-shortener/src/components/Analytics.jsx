import React from 'react';
import { isExpired, formatDate } from '../utils/urlUtils';

const Analytics = ({ urls }) => {
  const totalUrls = urls.length;
  const activeUrls = urls.filter(url => !isExpired(url.expiryDate)).length;
  const totalClicks = urls.reduce((sum, url) => sum + (url.clicks || 0), 0);
  const expiredUrls = totalUrls - activeUrls;

  const topUrls = [...urls]
    .sort((a, b) => (b.clicks || 0) - (a.clicks || 0))
    .slice(0, 5);

  const recentActivity = urls
    .flatMap(url =>
      (url.clickData || []).map(click => ({
        ...click,
        shortUrl: url.shortUrl,
        shortCode: url.shortCode,
        originalUrl: url.originalUrl
      }))
    )
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
    .slice(0, 10);

  const clicksByDate = {};
  urls.forEach(url => {
    if (url.clickData) {
      url.clickData.forEach(click => {
        const date = new Date(click.timestamp).toDateString();
        clicksByDate[date] = (clicksByDate[date] || 0) + 1;
      });
    }
  });

  const sortedClickDates = Object.entries(clicksByDate)
    .sort(([a], [b]) => new Date(a) - new Date(b))
    .slice(-7); // Last 7 days

  return (
    <div>
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-number">{totalUrls}</div>
          <div className="stat-label">
            <i className="fas fa-link"></i> Total URLs Created
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{activeUrls}</div>
          <div className="stat-label">
            <i className="fas fa-check-circle"></i> Active URLs
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{totalClicks}</div>
          <div className="stat-label">
            <i className="fas fa-mouse-pointer"></i> Total Clicks
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{expiredUrls}</div>
          <div className="stat-label">
            <i className="fas fa-times-circle"></i> Expired URLs
          </div>
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: '1.5rem', color: '#374151' }}>
          <i className="fas fa-trophy"></i> Top Performing URLs
        </h3>
        {topUrls.length > 0 ? (
          topUrls.map((url, index) => (
            <div key={url.id} className="url-item">
              <div className="url-header">
                <div className="url-info">
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '1rem',
                      marginBottom: '0.5rem'
                    }}
                  >
                    <span
                      style={{
                        background:
                          index === 0
                            ? '#ffd700'
                            : index === 1
                            ? '#c0c0c0'
                            : index === 2
                            ? '#cd7f32'
                            : '#667eea',
                        color: index < 3 ? '#000' : 'white',
                        width: '30px',
                        height: '30px',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 'bold',
                        fontSize: '0.875rem'
                      }}
                    >
                      #{index + 1}
                    </span>
                    <div
                      className="short-url"
                      style={{ fontSize: '1.1rem', marginBottom: 0 }}
                    >
                      {url.shortUrl}
                    </div>
                  </div>
                  <div className="original-url">{url.originalUrl}</div>
                  <div className="url-meta">
                    <div className="meta-item">
                      <i className="fas fa-mouse-pointer"></i>
                      <strong>{url.clicks || 0} clicks</strong>
                    </div>
                    <div className="meta-item">
                      <i className="fas fa-calendar"></i>
                      Created: {formatDate(url.createdAt)}
                    </div>
                    {url.expiryDate && (
                      <div
                        className={`meta-item ${
                          isExpired(url.expiryDate)
                            ? 'status-expired'
                            : 'status-active'
                        }`}
                      >
                        <i
                          className={`fas ${
                            isExpired(url.expiryDate)
                              ? 'fa-times-circle'
                              : 'fa-check-circle'
                          }`}
                        ></i>
                        Status: {isExpired(url.expiryDate) ? 'Expired' : 'Active'}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="empty-state" style={{ padding: '2rem' }}>
            <i className="fas fa-chart-bar"></i>
            <h4>No data yet</h4>
            <p>Start creating and sharing URLs to see analytics!</p>
          </div>
        )}
      </div>

      {sortedClickDates.length > 0 && (
        <div className="card">
          <h3 style={{ marginBottom: '1.5rem', color: '#374151' }}>
            <i className="fas fa-chart-line"></i> Click Trends (Last 7 Days)
          </h3>
          <div style={{ display: 'grid', gap: '0.5rem' }}>
            {sortedClickDates.map(([date, clicks]) => {
              const maxClicks = Math.max(
                ...sortedClickDates.map(([, c]) => c)
              );
              const percentage = maxClicks > 0 ? (clicks / maxClicks) * 100 : 0;

              return (
                <div
                  key={date}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1rem'
                  }}
                >
                  <div
                    style={{
                      minWidth: '120px',
                      fontSize: '0.875rem',
                      color: '#64748b'
                    }}
                  >
                    {new Date(date).toLocaleDateString()}
                  </div>
                  <div
                    style={{
                      flex: 1,
                      height: '20px',
                      background: '#f1f5f9',
                      borderRadius: '10px',
                      overflow: 'hidden',
                      position: 'relative'
                    }}
                  >
                    <div
                      style={{
                        width: `${percentage}%`,
                        height: '100%',
                        background: 'linear-gradient(90deg, #667eea, #764ba2)',
                        borderRadius: '10px'
                      }}
                    ></div>
                  </div>
                  <div
                    style={{
                      minWidth: '50px',
                      fontSize: '0.875rem',
                      fontWeight: '600',
                      color: '#374151'
                    }}
                  >
                    {clicks} clicks
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Recent Activity */}
      {recentActivity.length > 0 && (
        <div className="card">
          <h3 style={{ marginBottom: '1.5rem', color: '#374151' }}>
            <i className="fas fa-clock"></i> Recent Activity
          </h3>
          <div className="activity-list">
            {recentActivity.map((activity, index) => (
              <div key={index} className="click-item">
                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      fontWeight: '600',
                      color: '#374151',
                      marginBottom: '0.25rem'
                    }}
                  >
                    Click on {activity.shortCode}
                  </div>
                  <div style={{ fontSize: '0.875rem', color: '#64748b' }}>
                    {activity.originalUrl.length > 60
                      ? `${activity.originalUrl.substring(0, 60)}...`
                      : activity.originalUrl}
                  </div>
                </div>
                <div
                  style={{
                    textAlign: 'right',
                    fontSize: '0.875rem',
                    color: '#64748b'
                  }}
                >
                  <div>{formatDate(activity.timestamp)}</div>
                  <div style={{ marginTop: '0.25rem' }}>
                    from {activity.source || 'unknown'}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {urls.length > 0 && (
        <div className="card">
          <h3 style={{ marginBottom: '1.5rem', color: '#374151' }}>
            <i className="fas fa-list-alt"></i> Detailed URL Statistics
          </h3>
          {urls.map(url => (
            <div key={url.id} className="url-item">
              <div className="url-info">
                <div
                  className="short-url"
                  style={{ marginBottom: '0.5rem' }}
                >
                  {url.shortUrl}
                </div>
                <div
                  className="original-url"
                  style={{ marginBottom: '1rem' }}
                >
                  {url.originalUrl}
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns:
                      'repeat(auto-fit, minmax(200px, 1fr))',
                    gap: '1rem',
                    marginBottom: '1rem'
                  }}
                >
                  <div>
                    <strong>Total Clicks:</strong> {url.clicks || 0}
                  </div>
                  <div>
                    <strong>Created:</strong> {formatDate(url.createdAt)}
                  </div>
                  {url.expiryDate && (
                    <div>
                      <strong>Expires:</strong> {formatDate(url.expiryDate)}
                      {isExpired(url.expiryDate) && (
                        <span style={{ color: '#ef4444', marginLeft: '0.5rem' }}>
                          (Expired)
                        </span>
                      )}
                    </div>
                  )}
                  <div>
                    <strong>Status:</strong>
                    <span
                      style={{
                        color: isExpired(url.expiryDate)
                          ? '#ef4444'
                          : '#22c55e',
                        marginLeft: '0.5rem'
                      }}
                    >
                      {isExpired(url.expiryDate) ? 'Expired' : 'Active'}
                    </span>
                  </div>
                </div>

                {url.clickData && url.clickData.length > 0 && (
                  <div className="click-data">
                    <h4
                      style={{
                        fontSize: '0.95rem',
                        marginBottom: '0.75rem',
                        color: '#374151'
                      }}
                    >
                      <i className="fas fa-chart-bar"></i> Click Details (
                      {url.clickData.length} total)
                    </h4>
                    {url.clickData.slice(-5).map((click, index) => (
                      <div key={index} className="click-item">
                        <div>
                          <div style={{ fontWeight: '500' }}>
                            Click #{url.clickData.length - index}
                          </div>
                          <div
                            style={{ fontSize: '0.8rem', color: '#64748b' }}
                          >
                            Source: {click.source || 'Direct'}
                          </div>
                        </div>
                        <div
                          style={{
                            textAlign: 'right',
                            fontSize: '0.8rem',
                            color: '#64748b'
                          }}
                        >
                          {formatDate(click.timestamp)}
                        </div>
                      </div>
                    ))}
                    {url.clickData.length > 5 && (
                      <div
                        style={{
                          fontSize: '0.875rem',
                          color: '#64748b',
                          textAlign: 'center',
                          marginTop: '0.5rem'
                        }}
                      >
                        ... and {url.clickData.length - 5} more clicks
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Analytics;
