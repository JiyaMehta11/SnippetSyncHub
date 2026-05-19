import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/apiService';

const AddEditSnippet = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    code: '',
    language: 'javascript',
    isPrivate: false,
  });

  useEffect(() => {
    if (id) {
      api.get(`/snippets/${id}`).then(res => setFormData(res.data));
    }
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (id) await api.put(`/snippets/${id}`, formData);
      else await api.post('/snippets', formData);
      navigate('/profile');
    } catch (err) {
      alert(err.response?.data?.message || 'Error saving snippet');
    }
  };

  return (
    <div className="page-layout">
      <div className="container small">
        <header className="page-header">
          <h1>{id ? 'Edit Snippet' : 'New Snippet'}</h1>
          <p className="lead">
            {id ? 'Update your code and visibility settings.' : 'Share a reusable code snippet with the community.'}
          </p>
        </header>

        <div className="form-page-card">
          <form onSubmit={handleSubmit} className="auth-form">
            <input
              placeholder="Snippet title"
              value={formData.title}
              onChange={e => setFormData({ ...formData, title: e.target.value })}
              required
            />
            <select
              value={formData.language}
              onChange={e => setFormData({ ...formData, language: e.target.value })}
            >
              <option value="javascript">JavaScript</option>
              <option value="java">Java</option>
              <option value="python">Python</option>
              <option value="cpp">C++</option>
              <option value="sql">SQL</option>
            </select>
            <textarea
              placeholder="Paste your code here..."
              rows="12"
              value={formData.code}
              onChange={e => setFormData({ ...formData, code: e.target.value })}
              required
            />
            <label>
              <input
                type="checkbox"
                checked={formData.isPrivate}
                onChange={e => setFormData({ ...formData, isPrivate: e.target.checked })}
              />
              Keep this snippet private
            </label>
            <button type="submit" className="btn-primary">
              {id ? 'Save Changes' : 'Publish Snippet'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddEditSnippet;
