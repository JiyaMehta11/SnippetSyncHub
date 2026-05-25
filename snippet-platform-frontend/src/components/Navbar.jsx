import { useContext } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import '../styles/Navbar.css';

const navClass = ({ isActive }) =>
  isActive ? 'nav-link active' : 'nav-link';

const navCtaClass = ({ isActive }) =>
  isActive ? 'nav-link nav-cta active' : 'nav-link nav-cta';

const Navbar = () => {
  const { user } = useContext(AuthContext);

  return (
    <nav className="navbar">
      <div className="nav-container">
        <Link to="/" className="logo">
          <span className="logo-icon">{'</>'}</span>
          <span className="logo-text">
            Snippet<span>Sync</span>Hub
          </span>
        </Link>

        <div className="nav-links">
          <NavLink to="/explore" className={navClass}>
            Explore
          </NavLink>

          {user ? (
            <>
              <NavLink to="/add" className={navClass}>
                New Snippet
              </NavLink>
              <NavLink to="/stats" className={navClass}>
                Stats
              </NavLink>
              <NavLink to="/profile" className={navClass}>
                Profile
              </NavLink>
            </>
          ) : (
            <>
              <NavLink to="/login" className={navClass}>
                Login
              </NavLink>
              <NavLink to="/register" className={navCtaClass}>
                Get Started
              </NavLink>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
