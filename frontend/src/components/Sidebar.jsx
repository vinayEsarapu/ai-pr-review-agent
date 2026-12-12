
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
          <a href="#overview" className="nav-item active">
            <span>◫</span>
            Overview
          </a>

          <a href="#pull-requests" className="nav-item">
            <span>⑂</span>
            Pull Requests
          </a>

          <a href="#review-history" className="nav-item">
            <span>◷</span>
            Review History
          </a>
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

        <a href="#settings" className="nav-item settings-link">
          <span>⚙</span>
          Settings
        </a>
      </div>

    </aside>
  );
}

export default Sidebar;
