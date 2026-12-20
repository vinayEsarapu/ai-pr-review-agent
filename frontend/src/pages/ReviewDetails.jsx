
import { useEffect, useState } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { getReviewById } from '../services/api';
import './ReviewDetails.css';

function ReviewDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
const location = useLocation();
  const [review, setReview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

 useEffect(() => {
  let isMounted = true;

  async function fetchReview() {
    try {
      setError('');

      const data = await getReviewById(id);

      if (isMounted) {
        setReview(data.review);
      }
    } catch (err) {
      if (isMounted) {
        setError(err.message);
      }
    } finally {
      if (isMounted) {
        setLoading(false);
      }
    }
  }

  fetchReview();

  return () => {
    isMounted = false;
  };
}, [id]);

  if (loading) {
    return <div className="review-details-message">Loading review details...</div>;
  }

  if (error) {
    return <div className="review-details-message error">{error}</div>;
  }

  if (!review) {
    return <div className="review-details-message">Review not found.</div>;
  }

  const severityClass = (severity) => severity?.toLowerCase() || 'low';

  return (
    <section className="review-details-page">

      <div className="review-details-header">
        <div>
         <button
  type="button"
  className="review-back-btn"
  onClick={() => navigate(location.state?.from || '/')}
>
  ← Back
</button>

          <h1>AI Review Details</h1>
          <p>Detailed analysis of your GitHub pull request</p>
        </div>

       <div className="review-header-badges">
  <span className="review-completed-badge">
    Completed
  </span>

  <span className={`review-source-badge ${review.source || 'manual'}`}>
    {review.source === 'webhook' ? 'Automatic Review' : 'Manual Review'}
  </span>
</div>
      </div>

      <div className="review-meta-grid">
        <div className="review-meta-card">
          <span>Repository</span>
          <strong>{review.repository}</strong>
        </div>

        <div className="review-meta-card">
          <span>Pull Request</span>
          <strong>#{review.pullRequestNumber}</strong>
        </div>

        <div className="review-meta-card">
          <span>Review Date</span>
          <strong>
            {new Date(review.createdAt).toLocaleDateString()}
          </strong>
        </div>

        <div className="review-meta-card">
          <span>Issues Found</span>
          <strong>{review.issues?.length || 0}</strong>
        </div>
      </div>

      <div className="review-summary-card">
        <h2>AI Summary</h2>
        <p>{review.summary}</p>
      </div>

      <div className="review-issues-section">
        <div className="review-section-header">
          <div>
            <h2>Identified Issues</h2>
            <p>Problems detected during AI code analysis</p>
          </div>

          <span>{review.issues?.length || 0} Issues</span>
        </div>

        {review.issues?.length === 0 && (
          <div className="no-review-issues">
            No issues identified in this pull request.
          </div>
        )}

        {review.issues?.map((issue, index) => (
          <article className="review-issue-card" key={index}>
            <div className="review-issue-header">
              <h3>{index + 1}. {issue.title}</h3>

              <span className={`severity-badge ${severityClass(issue.severity)}`}>
                {issue.severity}
              </span>
            </div>

            <div className="review-issue-content">
              <div>
                <h4>Affected File</h4>
                <code>{issue.file || 'Not specified'}</code>
              </div>

              <div>
                <h4>Description</h4>
                <p>{issue.description}</p>
              </div>

              <div>
                <h4>Suggested Fix</h4>
                <p>{issue.suggestion}</p>
              </div>
            </div>
          </article>
        ))}
      </div>

    </section>
  );
}

export default ReviewDetails;
