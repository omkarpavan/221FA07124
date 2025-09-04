import React from 'react';
import Analytics from '../components/Analytics';

const Stats = ({ urls }) => {
  return (
    <>
      <div className="card" style={{marginBottom: '1rem'}}>
        <div className="page-title">
          <i className="fas fa-chart-bar"></i>
          Analytics Dashboard
        </div>
        <p className="page-subtitle">
          Comprehensive analytics and insights for all your shortened URLs.
          Track performance, monitor click patterns, and analyze user engagement.
        </p>
      </div>

      <Analytics urls={urls} />
    </>
  );
};

export default Stats;