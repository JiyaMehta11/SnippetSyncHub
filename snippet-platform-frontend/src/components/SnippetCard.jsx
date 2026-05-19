import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

import api from '../api/apiService';

import ForkAttribution from './ForkAttribution';
import '../styles/SnippetCard.css';

const SnippetCard = ({ snippet, user, onFork, refreshSnippets }) => {

    const navigate = useNavigate();

    const isOwner =
        user &&
        snippet.UserId === user.id;

    const handleDelete = async () => {

        const confirmDelete = window.confirm(
            "Are you sure you want to delete this snippet?"
        );

        if (!confirmDelete) return;

        try {

            await api.delete(`/snippets/${snippet.id}`);

            alert("Snippet deleted successfully");

            if (refreshSnippets) {
                refreshSnippets();
            }

        } catch (err) {

            alert(
                err.response?.data?.message ||
                "Delete failed"
            );
        }
    };

    return (

        <div className="snippet-card">

            <div className="card-header">

                <span className="badge lang-badge">
                    {snippet.language}
                </span>

                <div className="status-badges">

                    {snippet.parentId && (
                        <span className="badge fork-badge-label">FORKED</span>
                    )}

                    {snippet.isPrivate ? (
                        <span className="badge private-badge">
                            PRIVATE
                        </span>
                    ) : (
                        <span className="badge public-badge">
                            PUBLIC
                        </span>
                    )}

                </div>

            </div>

            <h3>{snippet.title}</h3>

            <ForkAttribution snippet={snippet} variant="card" />

            <p className="author">
                By {snippet.User?.username || 'You'}
            </p>

            <div className="card-footer">

                <Link
                    to={`/snippet/${snippet.id}`}
                    className="btn-outline"
                >
                    View Details
                </Link>

                {isOwner && (
                    <>
                        <button onClick={() => navigate(`/edit/${snippet.id}`)}>
                            Edit
                        </button>

                        <button onClick={handleDelete}>
                            Delete
                        </button>
                    </>
                )}

                {!isOwner &&
                    !snippet.isPrivate &&
                    user && (

                        <button
                            onClick={() => onFork(snippet.id)}
                            className="btn-fork"
                        >
                            Fork
                        </button>
                    )
                }

            </div>

        </div>
    );
};

export default SnippetCard;