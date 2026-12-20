
import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Outlet ,  useLocation } from 'react-router-dom';
import ReviewHistoryPage from './pages/ReviewHistoryPage';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
//import ReviewResults from './pages/ReviewResults';
import ReviewDetails from './pages/ReviewDetails';
import NewReview from './pages/NewReview';
//import PullRequests from './pages/PullRequests';
import Settings from './pages/Settings';


 
function Layout() {
  const location = useLocation();

  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(
    window.innerWidth <= 768
  );

  useEffect(() => {
    function handleResize() {
      setIsSidebarCollapsed(window.innerWidth <= 768);
    }

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  function toggleSidebar() {
    setIsSidebarCollapsed((prev) => !prev);
  }

  const isDashboard = location.pathname === '/';

  return (
    <div className={`dashboard-layout ${isSidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
      {isSidebarCollapsed && (
        <button
          className="mobile-menu-toggle"
          onClick={toggleSidebar}
          aria-label="Open navigation menu"
        >
          ☰
        </button>
      )}

      {!isSidebarCollapsed && (
        <button
          className="sidebar-backdrop"
          onClick={toggleSidebar}
          aria-label="Close navigation menu"
        />
      )}

      <Sidebar
        isCollapsed={isSidebarCollapsed}
        toggleSidebar={toggleSidebar}
      />

      <main className="dashboard-main">
  <div style={{ display: isDashboard ? 'block' : 'none' }}>
    <Dashboard />
  </div>

  <div
    style={{
      display: location.pathname === '/review-history' ? 'block' : 'none',
    }}
  >
    <ReviewHistoryPage />
  </div>

  {location.pathname !== '/' &&
    location.pathname !== '/review-history' && <Outlet />}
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
