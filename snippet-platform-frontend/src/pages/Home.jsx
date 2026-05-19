import { useState, useEffect, useContext } from 'react';
import api from '../api/apiService';
import SnippetCard from '../components/SnippetCard';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Home = () => {
  const { user } = useContext(AuthContext);
  const [snippets, setSnippets] = useState([]);

  useEffect(() => {
    api.get('/snippets/public').then(res => setSnippets(res.data.slice(0, 6)));
  }, []);

  return (
    <div className="page-layout">
      <section className="home-hero">
        <p className="hero-eyebrow">Developer-first snippet platform</p>
        <h1>Share Code. Ship Faster.</h1>
        <p className="hero-sub">
          Discover, fork, and collaborate on reusable snippets from developers around the world.
        </p>
        <div className="hero-btns">
          <Link to="/explore" className="btn-primary">Explore Snippets</Link>
          {!user && (
            <Link to="/register" className="btn-outline">Join Free</Link>
          )}
        </div>
        <div className="hero-features">
          <div className="hero-feature"><span>+</span> Instant sharing</div>
          <div className="hero-feature"><span>F</span> Fork and remix</div>
          <div className="hero-feature"><span>*</span> Public and private</div>
        </div>
      </section>

      <div className="container">
        <div className="section-header">
          <h2>Recent from the community</h2>
          <span className="badge-count">{snippets.length} shown</span>
        </div>
        <div className="grid">
          {snippets.map(s => <SnippetCard key={s.id} snippet={s} />)}
        </div>
        {snippets.length === 0 && (
          <p className="empty">No public snippets yet. Be the first to share!</p>
        )}
      </div>
    </div>
  );
};

export default Home;
