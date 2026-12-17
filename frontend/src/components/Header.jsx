
import { useNavigate } from 'react-router-dom';
import './Header.css';

function Header() {
  const navigate = useNavigate();

  function handleNewReview() {
    navigate('/new-review');
  }

  return (
    <header className="dashboard-header">
      <div className="header-content">
        <p className="header-breadcrumb">WORKSPACE / OVERVIEW</p>

        <h1>Dashboard</h1>

        <p className="header-subtitle">
          Monitor your GitHub pull requests and AI code reviews.
        </p>
      </div>

      <div className="header-actions">
        <span className="header-date">DECEMBER 2026</span>

        <button
          className="new-review-btn"
          onClick={handleNewReview}
        >
          <span>+</span>
          New Review
        </button>
      </div>
    </header>
  );
}

export default Header;
