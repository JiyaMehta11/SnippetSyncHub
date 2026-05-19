import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

import api from '../api/apiService';
import { AuthContext } from '../context/AuthContext';

import CodeBlock from '../components/CodeBlock';
import ForkAttribution from '../components/ForkAttribution';

import '../styles/SnippetCard.css';

const SnippetDetail = () => {

  const { id } = useParams();

  const { user } = useContext(AuthContext);

  const navigate = useNavigate();

  const [snippet, setSnippet] = useState(null);

  const [comments, setComments] = useState([]);

  const [commentText, setCommentText] = useState("");

  const isOwner =
    user &&
    snippet &&
    snippet.UserId === user.id;

  useEffect(() => {
    fetchSnippetData();
  }, [id]);

  const fetchSnippetData = async () => {

    try {

      const snipRes = await api.get(`/snippets/${id}`);

      setSnippet(snipRes.data);

      const commRes = await api.get(`/comments/snippet/${id}`);

      setComments(commRes.data);

    } catch (err) {

      console.error(err);

      alert(err.response?.data?.message || "Failed to load snippet");
    }
  };

  const handleFork = async () => {

    try {

      await api.post(`/fork/${id}`);

      alert("Snippet forked successfully");

      navigate('/profile');

    } catch (err) {

      alert(err.response?.data?.message || "Fork failed");
    }
  };

  const handleDelete = async () => {

    const confirmDelete = window.confirm(
      "Are you sure you want to delete this snippet?"
    );

    if (!confirmDelete) return;

    try {

      await api.delete(`/snippets/${id}`);

      alert("Snippet deleted successfully");

      navigate('/profile');

    } catch (err) {

      alert(err.response?.data?.message || "Delete failed");
    }
  };

  if (!snippet) {
    return (
      <div className="page-layout">
        <div className="container loading-pulse">Loading snippet...</div>
      </div>
    );
  }

  return (
    <div className="page-layout">
    <div className="container">

      <div className="detail-header">

        <h1>{snippet.title}</h1>

        <div className="actions">

          {!isOwner &&
            !snippet.isPrivate &&
            user && (

              <button
                onClick={handleFork}
                className="btn-primary"
              >
                Fork
              </button>
            )
          }

          {isOwner && (
            <>

              <button
                onClick={() => navigate(`/edit/${id}`)}
                className="btn-outline"
              >
                Edit
              </button>

              <button
                className="btn-danger"
                onClick={handleDelete}
              >
                Delete
              </button>

            </>
          )}

        </div>

      </div>

      <div className="detail-meta">
        <span className="lang-badge badge">{snippet.language}</span>
        {snippet.parentId && (
          <span className="fork-badge">Forked</span>
        )}
        {snippet.isPrivate ? (
          <span className="private-badge">Private</span>
        ) : (
          <span className="public-badge">Public</span>
        )}
        {snippet.User?.username && (
          <span className="text-muted">by {snippet.User.username}</span>
        )}
      </div>

      {(snippet.parentId || snippet.OriginalSnippet) && (
        <div className="detail-fork-banner card">
          <ForkAttribution snippet={snippet} variant="detail" />
        </div>
      )}

      <CodeBlock
        code={snippet.code}
        language={snippet.language}
      />


        <div className="comments-wrapper">

          <h3>Comments</h3>

{user && !snippet.isPrivate && !isOwner ? (

  <div className="comment-form">

    <textarea
      value={commentText}
      onChange={(e) =>
        setCommentText(e.target.value)
      }
      placeholder="Write a comment..."
    />

    <button
      onClick={async () => {

        if (!commentText.trim()) {
          return alert("Comment cannot be empty");
        }

        try {

          await api.post(
            `/comments/${id}`,
            {
              content: commentText.trim()
            }
          );

          setCommentText("");

          fetchSnippetData();

        } catch (err) {

          alert(
            err.response?.data?.message ||
            "Comment failed"
          );
        }
      }}
    >
      Post Comment
    </button>

  </div>

) : (

  <p className="muted">

    {snippet.isPrivate
      ? "Comments are disabled for private snippets."
      : isOwner
        ? "You cannot comment on your own snippet."
        : "Log in to comment."}

  </p>
)}

          <div className="comments-list">

            {comments.map((c) => (

              <div
                key={c.id}
                className="comment"
              >
                <strong>
                  {c.User?.username}
                </strong>

                : {c.content}
              </div>

            ))}

          </div>

        </div>


    </div>
    </div>
  );
};

export default SnippetDetail;