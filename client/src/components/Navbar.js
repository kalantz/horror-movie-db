import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();

  return (
    <nav className="navbar">
      <div className="navbar-content">
        <Link to="/" className="navbar-brand">
          🎬 Horror Movie DB
        </Link>
        <div className="navbar-menu">
          <Link to="/" className="navbar-link">Home</Link>
          {isAuthenticated ? (
            <>
              <Link to="/watchlist" className="navbar-link">My Watchlist</Link>
              <span className="navbar-link">Hello, {user?.username}</span>
              <button onClick={logout} className="btn btn-secondary">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-primary">Login</Link>
              <Link to="/register" className="btn btn-secondary">Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
