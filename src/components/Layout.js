import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import Sidebar from './Sidebar';
import Header from './Header';

const SIDEBAR_WIDTH = 280;

const Layout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  
  const { user } = useSelector((state) => state.auth);

  const handleToggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  // Handle window resize
  React.useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (mobile) {
        setSidebarOpen(false);
      } else {
        setSidebarOpen(true);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className="layout">
      {/* Header */}
      <Header 
        user={user} 
        onToggleSidebar={handleToggleSidebar}
        sidebarOpen={sidebarOpen}
      />

      <div className="layout-body">
        {/* Sidebar */}
        {sidebarOpen && (
          <div className={`sidebar-container ${isMobile ? 'mobile' : 'desktop'}`}>
            <Sidebar />
          </div>
        )}

        {/* Mobile overlay */}
        {isMobile && sidebarOpen && (
          <div 
            className="mobile-overlay"
            onClick={handleToggleSidebar}
          />
        )}

        {/* Main content area */}
        <main className="main-content">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
