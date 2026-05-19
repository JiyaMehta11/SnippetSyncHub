import { Link } from 'react-router-dom';

const ForkAttribution = ({ snippet, variant = 'card' }) => {
  if (!snippet?.parentId && !snippet?.OriginalSnippet) {
    return null;
  }

  const original = snippet.OriginalSnippet;
  const originalId = original?.id ?? snippet.parentId;
  const originalTitle = original?.title ?? 'original snippet';
  const originalAuthor = original?.User?.username;

  return (
    <p className={`fork-attribution fork-attribution--${variant}`}>
      <span className="fork-badge">Forked</span>
      <span className="fork-attribution-text">
        from{' '}
        <Link to={`/snippet/${originalId}`}>{originalTitle}</Link>
        {originalAuthor && (
          <>
            {' '}
            by <strong>{originalAuthor}</strong>
          </>
        )}
      </span>
    </p>
  );
};

export default ForkAttribution;
