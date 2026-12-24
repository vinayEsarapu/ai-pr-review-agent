
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getOpenPullRequests } from '../services/api';
import './PullRequests.css';

function PullRequests() {
  const [pullRequests, setPullRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(1);
const itemsPerPage = 10;

  useEffect(() => {
    async function fetchPullRequests() {
      try {
        const data = await getOpenPullRequests();
        setPullRequests(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchPullRequests();
  }, []);
const totalPages = Math.ceil(pullRequests.length / itemsPerPage);

const startIndex = (currentPage - 1) * itemsPerPage;

const currentPullRequests = pullRequests.slice(
  startIndex,
  startIndex + itemsPerPage
);
 function handleReview(pr) {
  const [owner, repo] = pr.base.repo.full_name.split('/');

  navigate(
    `/new-review?owner=${encodeURIComponent(owner)}&repo=${encodeURIComponent(repo)}&pullNumber=${pr.number}`
  );
}
function handleBack() {
  navigate('/');
}
  return (
    <section className="pull-requests-page">
      <button
  type="button"
  className="pull-requests-back-btn"
  onClick={handleBack}
>
  ← Back to Dashboard
</button>
      <div className="pull-requests-header">
        <div>
          <h1>Pull Requests</h1>
          <p>Browse open GitHub Pull Requests and start AI reviews.</p>
        </div>

        <span className="pr-count">
          {pullRequests.length} Open
        </span>
      </div>

      {loading && <p className="pr-message">Loading Pull Requests...</p>}

      {error && <p className="pr-error">{error}</p>}

      {!loading && !error && pullRequests.length === 0 && (
        <p className="pr-message">No open Pull Requests found.</p>
      )}

     
{!loading && !error && pullRequests.length > 0 && (
  <>
    <div className="pull-requests-list">
      {currentPullRequests.map((pr) => (
        <article className="github-pr-card" key={pr.id}>
          <div className="github-pr-info">
            <div className="github-pr-title">
              <h3>{pr.title}</h3>
              <span className="github-pr-number">#{pr.number}</span>
            </div>

            <p>
              By <strong>{pr.user.login}</strong>
            </p>

            <div className="github-pr-branches">
              {pr.head.ref} → {pr.base.ref}
            </div>

            <span className="github-pr-status">
              {pr.state}
            </span>
          </div>

          <button
            className="github-pr-review-btn"
            onClick={() => handleReview(pr)}
          >
            Review with AI →
          </button>
        </article>
      ))}
    </div>

    <div className="pr-pagination">
      <span>
        Showing {startIndex + 1}–
        {Math.min(startIndex + itemsPerPage, pullRequests.length)}
        {' '}of {pullRequests.length} Pull Requests
      </span>

      <div className="pr-pagination-controls">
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


    </section>
  );
}

export default PullRequests;
