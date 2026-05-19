import { useState, useEffect } from 'react';
import api from '../api/apiService';
import SnippetCard from '../components/SnippetCard';

const Explore = () => {
  const [snippets, setSnippets] = useState([]);
  const [search, setSearch] = useState("");
  const [langFilter, setLangFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");

    api.get('/snippets/public')
      .then((res) => setSnippets(Array.isArray(res.data) ? res.data : []))
      .catch((err) => {
        console.error(err);
        setError(err.response?.data?.message || 'Failed to load snippets');
        setSnippets([]);
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = snippets.filter((s) => {
    const matchesSearch = s.title
      .toLowerCase()
      .includes(search.toLowerCase().trim());

    const matchesLang =
      langFilter === "" ||
      (s.language && s.language.toLowerCase() === langFilter.toLowerCase());

    return matchesSearch && matchesLang;
  });

  return (
    <div className="page-layout">
      <div className="container">
        <header className="page-header">
          <h1>Explore</h1>
          <p className="lead">
            All public snippets shared by the community
            {!loading && !error && ` — ${snippets.length} total`}
          </p>
        </header>

        <div className="filter-bar">
          <input
            type="text"
            className="search-input"
            placeholder="Search by title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={langFilter}
            onChange={(e) => setLangFilter(e.target.value)}
          >
            <option value="">All Languages</option>
            <option value="javascript">JavaScript</option>
            <option value="python">Python</option>
            <option value="sql">SQL</option>
            <option value="java">Java</option>
            <option value="cpp">C++</option>
          </select>
        </div>

        {loading && <p className="loading-pulse">Loading snippets...</p>}

        {error && <p className="error-msg">{error}</p>}

        {!loading && !error && filtered.length > 0 && (
          <div className="grid">
            {filtered.map((s) => (
              <SnippetCard key={s.id} snippet={s} />
            ))}
          </div>
        )}

        {!loading && !error && filtered.length === 0 && (
          <p className="empty">
            {snippets.length === 0
              ? 'No public snippets yet. Be the first to share one!'
              : 'No snippets found matching your search.'}
          </p>
        )}
      </div>
    </div>
  );
};

export default Explore;
