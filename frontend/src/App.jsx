
import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Outlet } from 'react-router-dom';

import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import ReviewHistoryPage from './pages/ReviewHistoryPage';
import ReviewDetails from './pages/ReviewDetails';
import NewReview from './pages/NewReview';
import Settings from './pages/Settings';

function Layout() {
  const [isMobile, setIsMobile] = useState(
    window.matchMedia('(max-width: 768px)').matches
  );

  // Desktop: collapsed by default
  const [isDesktopCollapsed, setIsDesktopCollapsed] = useState(true);

  // Mobile: closed by default
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 768px)');

    function handleResize(event) {
      setIsMobile(event.matches);
      setIsMobileSidebarOpen(false);
    }

    mediaQuery.addEventListener('change', handleResize);

    return () => {
      mediaQuery.removeEventListener('change', handleResize);
    };
  }, []);

  const isSidebarCollapsed = isMobile
    ? !isMobileSidebarOpen
    : isDesktopCollapsed;

  function toggleSidebar() {
    if (isMobile) {
      setIsMobileSidebarOpen((prev) => !prev);
    } else {
      setIsDesktopCollapsed((prev) => !prev);
    }
  }

  return (
    <div className="dashboard-layout">
      {isMobile && !isMobileSidebarOpen && (
        <button
          className="mobile-menu-toggle"
          onClick={toggleSidebar}
          aria-label="Open navigation menu"
        >
          ☰
        </button>
      )}

      {isMobile && isMobileSidebarOpen && (
        <button
          className="sidebar-backdrop"
          onClick={toggleSidebar}
          aria-label="Close navigation menu"
        />
      )}

      <Sidebar
        isCollapsed={isSidebarCollapsed}
        isMobile={isMobile}
        toggleSidebar={toggleSidebar}
      />

      <main className="dashboard-main">
        <Outlet />
      </main>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/new-review" element={<NewReview />} />
          <Route path="/review-history" element={<ReviewHistoryPage />} />
          <Route path="/review-details/:id" element={<ReviewDetails />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
