
import { useNavigate } from 'react-router-dom';
import './PullRequestCard.css';

function PullRequestCard({ latestReview }) {
  const navigate = useNavigate();

  if (!latestReview) {
    return (
      <section className="pr-card">
        <div className="pr-card-header">
          <div>
            <h3>Latest Pull Request</h3>
            <p>Most recently reviewed pull request</p>
          </div>
        </div>
        <p>No reviews available yet.</p>
      </section>
    );
  }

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
        <strong>{latestReview.repository}</strong>
      </div>

      <div className="pr-details">
        <h4>Pull Request #{latestReview.pullRequestNumber}</h4>
        <p>
          Reviewed on{' '}
          {new Date(latestReview.createdAt).toLocaleDateString()}
        </p>
      </div>

      <div className="pr-footer">
        <div className="pr-issues">
          <span>Issues Found</span>
          <strong>{latestReview.issues?.length || 0}</strong>
        </div>

        <button
          className="pr-view-btn"
          onClick={() => navigate(`/review-details/${latestReview._id}`)}
        >
          View Details →
        </button>
      </div>
    </section>
  );
}

export default PullRequestCard;
