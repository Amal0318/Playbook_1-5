import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import '../styles/navbar.css';

/**
 * Navbar Component
 * Displays the main navigation bar with the app title
 * Child-friendly design with colorful styling
 */
const Navbar = ({ studentName, starCount = 0, onLogout, studentPhoto }) => {
  const location = useLocation();
  const navigate = useNavigate();
  
  // Don't show navbar on login page
  if (location.pathname === '/login' || location.pathname === '/') {
    return null;
  }

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/dashboard" className="navbar-brand">
          <span className="navbar-wordmark">DT</span>
          <span className="navbar-divider" />
          <h1 className="navbar-title">Design Thinking Heroes</h1>
        </Link>
        
        {studentName && (
          <div className="navbar-user">
            <div className="navbar-stars">
              <span className="stars-label">XP</span>
              <span className="stars-count">{starCount}</span>
            </div>
            <span className="user-greeting">Hello, </span>
            <span className="user-name">{studentName}!</span>
            <button
              className="navbar-profile-btn"
              onClick={() => navigate('/profile')}
              title="My Profile"
            >
              {studentPhoto
                ? <img src={studentPhoto} alt="Profile" className="navbar-avatar-img" />
                : <span className="navbar-avatar-initial">{studentName?.[0]?.toUpperCase() || 'U'}</span>
              }
            </button>
            <button
              className="navbar-logout-btn"
              onClick={onLogout}
              title="Logout"
            >
              Exit
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
