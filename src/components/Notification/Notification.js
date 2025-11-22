import React, { useEffect, useState } from 'react';

const Notification = ({ message, duration = 400, onClose }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (message) {
      setIsVisible(true);
      const timer = setTimeout(() => {
        setIsVisible(false);
        setTimeout(onClose, 300);
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [message, duration, onClose]);

  if (!message) return null;

  return (
    <div className={`notification ${isVisible ? 'show' : ''}`}>
      <div className="notification-content">
        <span>{message}</span>
      </div>
    </div>
  );
};

export default Notification;