import React, { useRef, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { markAsRead, markAllAsRead } from '../store/slices/notificationSlice';
import { X, Circle, Clock } from 'lucide-react';

const NotificationModal = ({ isOpen, onClose }) => {
  const dispatch = useDispatch();
  const { notifications } = useSelector((state) => state.notifications);
  const modalRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (modalRef.current && !modalRef.current.contains(event.target)) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen, onClose]);

  const handleNotificationClick = async (notification) => {
    if (!notification.is_read) {
      dispatch(markAsRead(notification.id));
    }
  };

  const handleMarkAllRead = async () => {
    dispatch(markAllAsRead());
  };

  const formatTimeAgo = (timestamp) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diffInMinutes = Math.floor((now - time) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours}h ago`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays}d ago`;
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'welcome':
        return <Circle className="notification-type-icon welcome" />;
      case 'feature':
        return <Circle className="notification-type-icon feature" />;
      case 'credit':
        return <Circle className="notification-type-icon credit" />;
      default:
        return <Circle className="notification-type-icon default" />;
    }
  };

  if (!isOpen) return null;

  return (
    <div className="notification-modal-overlay">
      <div className="notification-modal" ref={modalRef}>
        {/* Header */}
        <div className="notification-modal-header">
          <h3 className="notification-modal-title">Notifications</h3>
          <button 
            className="notification-modal-close"
            onClick={onClose}
            aria-label="Close notifications"
          >
            <X size={16} />
          </button>
        </div>

        {/* Actions */}
        {notifications.length > 0 && (
          <div className="notification-modal-actions">
            <button 
              className="notification-action-button"
              onClick={handleMarkAllRead}
            >
              Mark all as read
            </button>
          </div>
        )}

        {/* Notifications List */}
        <div className="notification-list">
          {notifications.length === 0 ? (
            <div className="notification-empty">
              <Clock className="notification-empty-icon" />
              <p className="notification-empty-text">No notifications yet</p>
            </div>
          ) : (
            notifications.map((notification) => (
              <div
                key={notification.id}
                className={`notification-item ${!notification.is_read ? 'unread' : ''}`}
                onClick={() => handleNotificationClick(notification)}
              >
                <div className="notification-item-content">
                  <div className="notification-indicator">
                    {getNotificationIcon(notification.type)}
                  </div>
                  <div className="notification-details">
                    <div className="notification-header">
                      <h4 className="notification-title">{notification.title}</h4>
                      <span className="notification-time">
                        {formatTimeAgo(notification.created_at)}
                      </span>
                    </div>
                    <p className="notification-message">{notification.message}</p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default NotificationModal;
