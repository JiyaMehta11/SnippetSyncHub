import { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/apiService';
import { AuthContext } from '../context/AuthContext';
import SnippetCard from '../components/SnippetCard';
import '../styles/Profile.css';

const TABS = ['snippets', 'comments-made', 'comments-received'];

const Profile = () => {
  const { user, logout } = useContext(AuthContext);

  const [activeTab, setActiveTab] = useState('snippets');
  const [snippets, setSnippets] = useState([]);
  const [commentsMade, setCommentsMade] = useState([]);
  const [commentsReceived, setCommentsReceived] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchProfile = async () => {
    setLoading(true);
    setError('');

    try {
      const [snippetsRes, madeRes, receivedRes] = await Promise.all([
        api.get('/snippets/my-all'),
        api.get('/comments/made-by-me'),
        api.get('/comments/on-my-code'),
      ]);

      setSnippets(snippetsRes.data);
      setCommentsMade(madeRes.data);

      const received = [];
      receivedRes.data.forEach((snippet) => {
        (snippet.Comments || []).forEach((comment) => {
          received.push({
            ...comment,
            snippetTitle: snippet.title,
            snippetId: snippet.id,
          });
        });
      });
      setCommentsReceived(received);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const publicCount = snippets.filter((s) => !s.isPrivate).length;
  const privateCount = snippets.filter((s) => s.isPrivate).length;
  const forkCount = snippets.filter((s) => s.parentId).length;

  const initials = user?.username
    ? user.username.slice(0, 2).toUpperCase()
    : '?';

  if (loading) {
    return (
      <div className="page-layout">
        <div className="container profile-page">
          <p className="profile-loading">Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-layout">
      <div className="container profile-page">
        {error && <p className="profile-error">{error}</p>}

        <header className="profile-header card">
          <div className="profile-avatar" aria-hidden="true">
            {initials}
          </div>

          <div className="profile-info">
            <h1>{user?.username}</h1>
            <p className="profile-meta">Member ID: {user?.id}</p>
            <div className="profile-actions">
              <Link to="/add" className="btn-primary">
                New Snippet
              </Link>
              <button type="button" onClick={logout} className="profile-logout-btn">
                Logout
              </button>
            </div>
          </div>
        </header>

        <section className="profile-stats">
          <div className="profile-stat-card">
            <span className="profile-stat-value">{snippets.length}</span>
            <span className="profile-stat-label">Total Snippets</span>
          </div>
          <div className="profile-stat-card">
            <span className="profile-stat-value">{publicCount}</span>
            <span className="profile-stat-label">Public</span>
          </div>
          <div className="profile-stat-card">
            <span className="profile-stat-value">{privateCount}</span>
            <span className="profile-stat-label">Private</span>
          </div>
          <div className="profile-stat-card">
            <span className="profile-stat-value">{forkCount}</span>
            <span className="profile-stat-label">Forked</span>
          </div>
          <div className="profile-stat-card">
            <span className="profile-stat-value">{commentsMade.length}</span>
            <span className="profile-stat-label">Comments Written</span>
          </div>
          <div className="profile-stat-card">
            <span className="profile-stat-value">{commentsReceived.length}</span>
            <span className="profile-stat-label">Comments Received</span>
          </div>
        </section>

        <nav className="profile-tabs" aria-label="Profile sections">
          {TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              className={activeTab === tab ? 'profile-tab active' : 'profile-tab'}
              onClick={() => setActiveTab(tab)}
            >
              {tab === 'snippets' && 'My Snippets'}
              {tab === 'comments-made' && 'Comments I Made'}
              {tab === 'comments-received' && 'Comments on My Code'}
            </button>
          ))}
        </nav>

        <section className="profile-content">
          {activeTab === 'snippets' && (
            snippets.length > 0 ? (
              <div className="grid">
                {snippets.map((snippet) => (
                  <SnippetCard
                    key={snippet.id}
                    snippet={snippet}
                    user={user}
                    refreshSnippets={fetchProfile}
                  />
                ))}
              </div>
            ) : (
              <div className="profile-empty">
                <p>You have not created any snippets yet.</p>
                <Link to="/add" className="btn-primary">
                  Create your first snippet
                </Link>
              </div>
            )
          )}

          {activeTab === 'comments-made' && (
            commentsMade.length > 0 ? (
              <ul className="profile-activity-list">
                {commentsMade.map((comment) => (
                  <li key={comment.id} className="profile-activity-item card">
                    <p className="profile-activity-text">{comment.content}</p>
                    <p className="profile-activity-meta">
                      On{' '}
                      <Link to={`/snippet/${comment.SnippetId}`}>
                        {comment.Snippet?.title || 'snippet'}
                      </Link>
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="profile-empty">You have not commented on any snippets yet.</p>
            )
          )}

          {activeTab === 'comments-received' && (
            commentsReceived.length > 0 ? (
              <ul className="profile-activity-list">
                {commentsReceived.map((comment) => (
                  <li key={comment.id} className="profile-activity-item card">
                    <p className="profile-activity-text">{comment.content}</p>
                    <p className="profile-activity-meta">
                      <strong>{comment.User?.username || 'User'}</strong> commented on{' '}
                      <Link to={`/snippet/${comment.snippetId}`}>
                        {comment.snippetTitle}
                      </Link>
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="profile-empty">No comments on your snippets yet.</p>
            )
          )}
        </section>
      </div>
    </div>
  );
};

export default Profile;
