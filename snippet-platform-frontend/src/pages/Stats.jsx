import { useState, useEffect } from 'react';
import api from '../api/apiService';

const Stats = () => {
  const [stats, setStats] = useState([]);

  useEffect(() => {
    api.get('/auth/stats').then(res => setStats(res.data));
  }, []);

  return (
    <div className="page-layout">
      <div className="container">
        <header className="page-header">
          <h1>Top Contributors</h1>
          <p className="lead">Top contributors ranked by snippets shared on the platform.</p>
        </header>

        <div className="stats-grid">
          {stats.map((user, index) => (
            <div key={user.id} className="stats-card">
              <span className="badge-count">#{index + 1}</span>
              <h3>{user.username}</h3>
              <p className="stat-number">{user.snippetCount}</p>
              <p className="stat-label">Snippets shared</p>
            </div>
          ))}
        </div>

        {stats.length === 0 && (
          <p className="empty">No contributor data yet.</p>
        )}
      </div>
    </div>
  );
};

export default Stats;
