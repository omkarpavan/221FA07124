import React from 'react';
import UrlForm from '../components/UrlForm';
import UrlList from '../components/UrlList';

const Home = ({ urls, onUrlShortened, onUrlClick }) => {
  return (
    <>
      {/* Hero Section */}
      <div className="card">
        <div className="page-title">
          <i className="fas fa-magic"></i>
          URL Shortener
        </div>
        <p className="page-subtitle">
          Transform long URLs into short, manageable links with advanced analytics and custom options.
          Track clicks, set expiry dates, and monitor performance.
        </p>
        
        <UrlForm 
          onUrlShortened={onUrlShortened} 
          urls={urls}
        />
      </div>

      {/* URL List Section */}
      <div className="card">
        <UrlList 
          urls={urls}
          onUrlClick={onUrlClick}
        />
      </div>
    </>
  );
};

export default Home;