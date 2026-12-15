
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getReviews } from '../services/api';
import './ReviewHistoryPage.css';

function ReviewHistoryPage() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchReviews() {
      try {
        const data = await getReviews();
        setReviews(data.reviews || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchReviews();
  }, []);

  return (
    <section className="full-history-page">
      <button
  className="history-back-btn"
  onClick={() => navigate('/')}
>
  ← Back to Dashboard
</button>
      <div className="full-history-header">
        <div>
          <h1>Review History</h1>
          <p>View all previously analyzed pull requests.</p>
        </div>

        <div className="history-total">
          <span>Total Reviews</span>
          <strong>{reviews.length}</strong>
        </div>
      </div>

      {loading && <p>Loading review history...</p>}
      {error && <p className="history-error">{error}</p>}

      {!loading && !error && reviews.length === 0 && (
        <p>No reviews found.</p>
      )}

      {!loading && !error && reviews.length > 0 && (
        <div className="full-history-table-wrapper">
          <table className="full-history-table">
            <thead>
              <tr>
                <th>Repository</th>
                <th>Pull Request</th>
                <th>Date</th>
                <th>Issues Found</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {reviews.map((review) => (
                <tr key={review._id}>
                  <td>{review.repository}</td>

                  <td>
                    <button
                      className="history-pr-link"
                      onClick={() =>
                        navigate(`/review-details/${review._id}`)
                      }
                    >
                      #{review.pullRequestNumber}
                    </button>
                  </td>

                  <td>
                    {new Date(review.createdAt).toLocaleDateString()}
                  </td>

                  <td>{review.issues?.length || 0}</td>

                  <td>
                    <span className="history-status completed">
                      Completed
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default ReviewHistoryPage;
