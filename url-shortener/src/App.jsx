import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Home from './pages/Home';
import Stats from './pages/Stats';
import Logger from './utils/Logger';
import './App.css';

function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [urls, setUrls] = useState([]);

  useEffect(() => {
    const loadUrls = () => {
      try {
        const storedUrls = JSON.parse(sessionStorage.getItem('shortenedUrls') || '[]');
        setUrls(storedUrls);
        Logger.info('Application started', { urlCount: storedUrls.length });
      } catch (error) {
        Logger.error('Failed to load URLs on app start', { error: error.message });
        setUrls([]);
      }
    };

    loadUrls();
  }, []);

  const handleUrlShortened = (newUrl) => {
    setUrls(prevUrls => {
      const updatedUrls = [...prevUrls, newUrl];
      return updatedUrls;
    });
  };

  const handleUrlClick = (clickedUrl) => {
    setUrls(prevUrls => {
      return prevUrls.map(url => 
        url.id === clickedUrl.id 
          ? { ...url, clicks: (url.clicks || 0) + 1 }
          : url
      );
    });
  };

  const renderCurrentPage = () => {
    switch (currentPage) {
      case 'home':
        return (
          <Home 
            urls={urls}
            onUrlShortened={handleUrlShortened}
            onUrlClick={handleUrlClick}
          />
        );
      case 'stats':
        return <Stats urls={urls} />;
      default:
        return (
          <Home 
            urls={urls}
            onUrlShortened={handleUrlShortened}
            onUrlClick={handleUrlClick}
          />
        );
    }
  };

  return (
    <div className="app">
      <Header currentPage={currentPage} setCurrentPage={setCurrentPage} />
      <main className="main-content">
        {renderCurrentPage()}
      </main>
    </div>
  );
}

export default App;