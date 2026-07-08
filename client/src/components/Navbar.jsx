import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { avatarInitials, mediaUrl } from '../api/api';
import './Navbar.css';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand">
          ConnectHub
        </Link>
        <div className="navbar-actions">
          <Link to={`/profile/${user.username}`} className="navbar-profile">
            {user.avatar ? (
              <img src={mediaUrl(user.avatar)} alt="" className="navbar-avatar" />
            ) : (
              <span className="navbar-avatar-placeholder">{avatarInitials(user)}</span>
            )}
            <span className="navbar-username">@{user.username}</span>
          </Link>
          <button className="btn btn-ghost btn-sm" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}
