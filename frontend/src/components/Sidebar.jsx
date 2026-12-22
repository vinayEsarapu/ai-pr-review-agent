
import { NavLink } from 'react-router-dom';
import './Sidebar.css';

function Sidebar({ isCollapsed, isMobile, toggleSidebar }) {
  return (
    <aside className={`sidebar ${isCollapsed ? 'collapsed' : ''}`}>

      <button
        className="sidebar-toggle"
        onClick={toggleSidebar}
        title={
          isCollapsed
            ? 'Expand sidebar'
            : isMobile
              ? 'Close sidebar'
              : 'Collapse sidebar'
        }
        aria-label={
          isCollapsed
            ? 'Expand sidebar'
            : isMobile
              ? 'Close sidebar'
              : 'Collapse sidebar'
        }
      >
        {isMobile && !isCollapsed ? '✕' : '☰'}
      </button>

      <div className="sidebar-brand">
        <div className="brand-icon">PR</div>

        {!isCollapsed && (
          <div>
            <h2>Review Agent</h2>
            <span>AI CODE ANALYZER</span>
          </div>
        )}
      </div>

      <div className="sidebar-section">
        {!isCollapsed && <p className="sidebar-label">WORKSPACE</p>}

        <nav className="sidebar-nav">
          <NavLink to="/" end className="nav-item" title="Overview">
            <span>◫</span>
            {!isCollapsed && 'Overview'}
          </NavLink>

          <NavLink to="/review-history" className="nav-item" title="Review History">
            <span>◷</span>
            {!isCollapsed && 'Review History'}
          </NavLink>

          <NavLink to="/new-review" className="nav-item" title="New Review">
            <span>＋</span>
            {!isCollapsed && 'New Review'}
          </NavLink>
        </nav>
      </div>

      <div className="sidebar-bottom">
        {!isCollapsed && <p className="sidebar-label">SYSTEM STATUS</p>}

        {!isCollapsed && (
          <div className="agent-status">
            <span className="status-dot"></span>
            <div>
              <strong>AI Agent</strong>
              <p>System initialized</p>
            </div>
          </div>
        )}

        <NavLink to="/settings" className="nav-item settings-link" title="Settings">
          <span>⚙</span>
          {!isCollapsed && 'Settings'}
        </NavLink>
      </div>

    </aside>
  );
}

export default Sidebar;
