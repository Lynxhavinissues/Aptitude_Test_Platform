import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import coireiLogo from '../assets/coireilogo2.svg';

export default function Topbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    const wasHost = user?.role === 'host';
    logout();
    navigate(wasHost ? '/admin' : '/');
  };

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <div className="brand">
          <img src={coireiLogo} alt="Coirei" className="brand-logo" />
        </div>

        <div className="topbar-right">
          {user && (
            <div className="user-badge">
              <span>{user.name || user.email}</span>
              <span className="role-tag">{user.role}</span>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={handleLogout}
              >
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
