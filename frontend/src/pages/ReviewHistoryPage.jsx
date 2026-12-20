
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getReviews , deleteReview  } from '../services/api';
import './ReviewHistoryPage.css';
function ReviewHistoryPage() {
  const [reviews, setReviews] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedSource, setSelectedSource] = useState('all');
  const [totalPages, setTotalPages] = useState(1);
  const [totalReviews, setTotalReviews] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState(null);
const [refreshKey, setRefreshKey] = useState(0);
const [selectedReviewId, setSelectedReviewId] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchReviews() {
      try {
       // setLoading(true);
        setError('');

        const data = await getReviews(currentPage , selectedSource);

        setReviews(data.reviews || []);
       // setTotalPages(data.totalPages || 1);
        const pages = Math.max(data.totalPages || 1, 1);
setTotalPages(pages);

if (currentPage > pages) {
  setCurrentPage(pages);
}
        setTotalReviews(data.totalReviews || 0);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchReviews();
  }, [currentPage , refreshKey , selectedSource]);

  function handleDelete(id) {
  setSelectedReviewId(id);
}

function cancelDelete() {
  setSelectedReviewId(null);
}

async function confirmDelete() {
  try {
    setDeletingId(selectedReviewId);

    await deleteReview(selectedReviewId);

    setSelectedReviewId(null);
    setRefreshKey((prev) => prev + 1);
  } catch (err) {
    setError(err.message);
  } finally {
    setDeletingId(null);
  }
}

  return (
    <section className="full-history-page">
      <button
        type="button"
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
          <strong>{totalReviews}</strong>
        </div>
      </div>
      <div className="history-source-filters">
  <button
    className={selectedSource === 'all' ? 'active' : ''}
    onClick={() => {
      setCurrentPage(1);
      setSelectedSource('all');
    }}
  >
    All Reviews
  </button>

  <button
    className={selectedSource === 'manual' ? 'active' : ''}
    onClick={() => {
      setCurrentPage(1);
      setSelectedSource('manual');
    }}
  >
    Manual Reviews
  </button>

  <button
    className={selectedSource === 'webhook' ? 'active' : ''}
    onClick={() => {
      setCurrentPage(1);
      setSelectedSource('webhook');
    }}
  >
    Automatic Reviews
  </button>
</div>

      {loading && <div className="history-loader"></div>}
      {error && <p className="history-error">{error}</p>}

      {!loading && !error && reviews.length === 0 && (
        <p>No reviews found.</p>
      )}

      {!loading && !error && reviews.length > 0 && (
        <>
          <div className="full-history-table-wrapper">
            <table className="full-history-table">
              <thead>
                <tr>
                  <th>Repository</th>
                  <th>Pull Request</th>
                  <th>Date</th>
                  <th>Issues Found</th>
                  <th>Source</th>
                  <th>Status</th>
                  <th>Action</th>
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
                          navigate(`/review-details/${review._id}` , {
                           state: { from: '/review-history' }
                           })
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
  <span className={`history-source ${review.source}`}>
    {review.source === 'webhook' ? 'Automatic' : 'Manual'}
  </span>
</td>

                    <td>
                      <span className="history-status completed">
                        Completed
                      </span>
                    </td>
                    <td>
  <button
    className="history-delete-btn"
    onClick={() => handleDelete(review._id)}
    disabled={deletingId === review._id}
  >
    {deletingId === review._id ? 'Deleting...' : 'Delete'}
  </button>
</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="history-pagination">
            <span>
              Showing {(currentPage - 1) * 10 + 1}–
              {(currentPage - 1) * 10 + reviews.length} of {totalReviews}
            </span>

            <div className="pagination-controls">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((prev) => prev - 1)}
              >
                Previous
              </button>

              <span>
                Page {currentPage} of {totalPages}
              </span>

              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((prev) => prev + 1)}
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}
      {selectedReviewId && (
  <div className="delete-modal-overlay">
    <div className="delete-modal">
      <h2>Delete Review?</h2>

      <p>
        Are you sure you want to delete this AI review?
        This action cannot be undone.
      </p>

      <div className="delete-modal-actions">
        <button
          className="delete-cancel-btn"
          onClick={cancelDelete}
        >
          Cancel
        </button>

        <button
          className="delete-confirm-btn"
          onClick={confirmDelete}
          disabled={deletingId === selectedReviewId}
        >
          {deletingId === selectedReviewId ? 'Deleting...' : 'Delete'}
        </button>
      </div>
    </div>
  </div>
)}
    </section>
  );
}

export default ReviewHistoryPage;
