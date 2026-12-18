
import { useNavigate } from 'react-router-dom';
import './PullRequestCard.css';

function PullRequestCard() {
  const navigate = useNavigate();

  return (
    <section className="pr-card">

      <div className="pr-card-header">
        <div>
          <h3>Latest Pull Request</h3>
          <p>Most recently reviewed pull request</p>
        </div>

        <span className="pr-status">Completed</span>
      </div>

      <div className="pr-repository">
        <span>Repository</span>
        <strong>vinayEsarapu / ai-pr-review-agent</strong>
      </div>

      <div className="pr-details">
        <h4>#12 - Add user authentication middleware</h4>
        <p>Author: vinayEsarapu</p>
      </div>

      <div className="pr-footer">
        <div className="pr-issues">
          <span>Issues Found</span>
          <strong>3</strong>
        </div>

        <button
          className="pr-view-btn"
          onClick={() => navigate('/review-results')}
        >
          View Details →
        </button>
      </div>

    </section>
  );
}

export default PullRequestCard;
