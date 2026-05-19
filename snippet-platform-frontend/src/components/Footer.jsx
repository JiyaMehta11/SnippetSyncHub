import { Link } from 'react-router-dom';

const Footer = () => (
  <footer className="site-footer">
    <div className="footer-inner">
      <div className="footer-brand">
        Snippet<span>Sync</span>Hub
      </div>
      <nav className="footer-links">
        <Link to="/explore">Explore</Link>
        <Link to="/">Home</Link>
        <Link to="/login">Login</Link>
      </nav>
      <p className="footer-copy">
        © {new Date().getFullYear()} SnippetSyncHub — Built for developers who share code.
      </p>
    </div>
  </footer>
);

export default Footer;
