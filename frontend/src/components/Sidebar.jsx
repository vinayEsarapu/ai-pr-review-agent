
import { NavLink } from 'react-router-dom';
import './Sidebar.css';

function Sidebar() {
  return (
    <aside className="sidebar">

      <div className="sidebar-brand">
        <div className="brand-icon">PR</div>

        <div>
          <h2>Review Agent</h2>
          <span>AI CODE ANALYZER</span>
        </div>
      </div>

      <div className="sidebar-section">
        <p className="sidebar-label">WORKSPACE</p>

        <nav className="sidebar-nav">
          <NavLink to="/" end className="nav-item">
            <span>◫</span>
            Overview
          </NavLink>

          <NavLink to="/pull-requests" className="nav-item">
            <span>⑂</span>
            Pull Requests
          </NavLink>

          <NavLink to="/review-history" className="nav-item">
            <span>◷</span>
            Review History
          </NavLink>
        </nav>
      </div>

      <div className="sidebar-bottom">
        <p className="sidebar-label">SYSTEM STATUS</p>

        <div className="agent-status">
          <span className="status-dot"></span>

          <div>
            <strong>AI Agent</strong>
            <p>System initialized</p>
          </div>
        </div>

        <NavLink to="/settings" className="nav-item settings-link">
          <span>⚙</span>
          Settings
        </NavLink>
      </div>

    </aside>
  );
}

export default Sidebar;
