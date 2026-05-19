import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/apiService';

const EditSnippet = () => {

  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: '',
    code: '',
    language: '',
    isPrivate: false
  });

  useEffect(() => {
    fetchSnippet();
  }, []);

  const fetchSnippet = async () => {
    try {

      const res = await api.get(`/snippets/${id}`);

      setFormData({
        title: res.data.title,
        code: res.data.code,
        language: res.data.language,
        isPrivate: res.data.isPrivate
      });

    } catch (err) {
      console.error(err);
    }
  };

  const handleChange = (e) => {

    const { name, value, type, checked } = e.target;

    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {

      await api.put(`/snippets/${id}`, formData);

      alert("Snippet updated successfully");

      navigate(`/snippet/${id}`);

    } catch (err) {
      alert(err.response?.data?.message || "Update failed");
    }
  };

  return (
    <div className="page-layout">
    <div className="container">

      <h1>Edit Snippet</h1>

      <form onSubmit={handleSubmit}>

        <input
          type="text"
          name="title"
          placeholder="Title"
          value={formData.title}
          onChange={handleChange}
        />

        <textarea
          name="code"
          placeholder="Code"
          value={formData.code}
          onChange={handleChange}
          rows="15"
        />

        <select
          name="language"
          value={formData.language}
          onChange={handleChange}
        >
          <option value="JavaScript">JavaScript</option>
          <option value="Python">Python</option>
          <option value="Java">Java</option>
          <option value="C++">C++</option>
        </select>

        <label>
          <input
            type="checkbox"
            name="isPrivate"
            checked={formData.isPrivate}
            onChange={handleChange}
          />
          Private Snippet
        </label>

        <button type="submit">
          Update Snippet
        </button>

      </form>

    </div>
    </div>
  );
};

export default EditSnippet;