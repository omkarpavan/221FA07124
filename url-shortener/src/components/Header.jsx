import React from 'react';

const Header = ({ currentPage, setCurrentPage }) => {
  return (
    <header className="header">
      <nav className="nav">
        <div className="logo">
          <i className="fas fa-link"></i>
          URL Shortener
        </div>
        <div className="nav-links">
          <a 
            href="#" 
            className={`nav-link ${currentPage === 'home' ? 'active' : ''}`}
            onClick={(e) => { 
              e.preventDefault(); 
              setCurrentPage('home'); 
            }}
          >
            <i className="fas fa-home"></i>
            Shortener
          </a>
          <a 
            href="#" 
            className={`nav-link ${currentPage === 'stats' ? 'active' : ''}`}
            onClick={(e) => { 
              e.preventDefault(); 
              setCurrentPage('stats'); 
            }}
          >
            <i className="fas fa-chart-bar"></i>
            Analytics
          </a>
        </div>
      </nav>
    </header>
  );
};

export default Header;