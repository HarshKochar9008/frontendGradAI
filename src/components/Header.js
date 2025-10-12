import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { ChevronLeft, ChevronRight, Bell, LogOut, User, Settings, Clock, Coins } from 'lucide-react';
import { logoutUser } from '../store/slices/authSlice';
import NotificationModal from './NotificationModal';

const Header = ({ user, onToggleSidebar, sidebarOpen }) => {
  const dispatch = useDispatch();
  const [menuOpen, setMenuOpen] = useState(false);
  const [notificationModalOpen, setNotificationModalOpen] = useState(false);
  const { unreadCount } = useSelector((state) => state.notifications);

  const handleLogout = () => {
    dispatch(logoutUser());
    setMenuOpen(false);
  };

  const toggleMenu = () => {
    setMenuOpen(!menuOpen);
  };

  const toggleNotificationModal = () => {
    setNotificationModalOpen(!notificationModalOpen);
  };

  return (
    <header className="header">
      <div className="header-content">
        {/* Left side */}
        <div className="header-left">
          <button
            onClick={onToggleSidebar}
            className="sidebar-toggle"
          >
            {sidebarOpen ? <ChevronLeft className="toggle-icon" /> : <ChevronRight className="toggle-icon" />}
          </button>
          
          <h1 className="header-title">Grad AI</h1>
        </div>

        {/* Right side */}
        <div className="header-right">
          {/* Credits */}
          <div className="credits-badge">
            <Coins className="credits-icon" />
            <span className="credits-text">{user?.credits?.toLocaleString() || '0'}</span>
          </div>

          {/* Notifications */}
          <button 
            className="notification-button"
            onClick={toggleNotificationModal}
          >
            <Bell className="notification-icon" />
            {unreadCount > 0 && <span className="notification-badge">{unreadCount}</span>}
          </button>

          {/* User menu */}
          <div className="user-menu-container">
            <button
              onClick={toggleMenu}
              className="user-button"
            >
              <div className="user-avatar">
                {user?.avatar_url ? (
                  <img 
                    src={user.avatar_url} 
                    alt={`${user?.first_name} ${user?.last_name}`} 
                    className="avatar-image"
                    onError={(e) => {
                      // Fallback to initials if image fails to load
                      e.target.style.display = 'none';
                      e.target.nextSibling.style.display = 'flex';
                    }}
                  />
                ) : null}
                <span 
                  className="avatar-initials"
                  style={{ display: user?.avatar_url ? 'none' : 'flex' }}
                >
                  {user?.first_name?.[0]}{user?.last_name?.[0]}
                </span>
              </div>
              <span className="user-name">
                {user?.first_name} {user?.last_name}
              </span>
            </button>

            {/* Dropdown menu */}
            {menuOpen && (
              <div className="user-menu">
                <button className="menu-item">
                  <User className="menu-icon" />
                  <span>Profile</span>
                </button>
                <button className="menu-item">
                  <Settings className="menu-icon" />
                  <span>Settings</span>
                </button>
                <button onClick={handleLogout} className="menu-item">
                  <LogOut className="menu-icon" />
                  <span>Sign out</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Notification Modal */}
      <NotificationModal 
        isOpen={notificationModalOpen}
        onClose={() => setNotificationModalOpen(false)}
      />
    </header>
  );
};

export default Header;
