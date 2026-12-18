
import { useState } from 'react';
import { useNavigate , useSearchParams } from 'react-router-dom';
import { startAIReview } from '../services/api';
import './NewReview.css';

function NewReview() {
 
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
 
  const navigate = useNavigate();
const [searchParams] = useSearchParams();
const [owner, setOwner] = useState(searchParams.get('owner') || '');
const [repo, setRepo] = useState(searchParams.get('repo') || '');
const [pullNumber, setPullNumber] = useState(searchParams.get('pullNumber') || '');
  async function handleSubmit(event) {
    event.preventDefault();
    if (loading) return;
    setError('');

    if (!owner.trim() || !repo.trim() || !pullNumber.trim()) {
      setError('Please fill in all fields.');
      return;
    }

    if (!/^\d+$/.test(pullNumber) || Number(pullNumber) <= 0) {
      setError('Please enter a valid Pull Request number.');
      return;
    }

    try {
      setLoading(true);

      const data = await startAIReview(
        owner.trim(),
        repo.trim(),
        Number(pullNumber)
      );

      navigate(`/review-details/${data.reviewId}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }
  function handleBack() {
  if (searchParams.has('pullNumber')) {
    navigate('/pull-requests');
  } else {
    navigate('/');
  }
}

  return (
    <section className="new-review-page">
      <button
  type="button"
  className="new-review-back-btn"
  onClick={handleBack}
>
  ← Back
</button>
      <div className="new-review-header">
        <h1>New AI Code Review</h1>
        <p>Analyze your GitHub Pull Request using AI.</p>
      </div>

      <form className="new-review-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="owner">GitHub Owner</label>
          <input
            id="owner"
            type="text"
            placeholder="e.g. vinayEsarapu"
            value={owner}
            onChange={(event) => setOwner(event.target.value)}
            disabled={loading}
          />
        </div>

        <div className="form-group">
          <label htmlFor="repo">Repository Name</label>
          <input
            id="repo"
            type="text"
            placeholder="e.g. ai-pr-review-agent"
            value={repo}
            onChange={(event) => setRepo(event.target.value)}
            disabled={loading}
          />
        </div>

        <div className="form-group">
          <label htmlFor="pullNumber">Pull Request Number</label>
          <input
            id="pullNumber"
            type="number"
            min="1"
            placeholder="e.g. 1"
            value={pullNumber}
            onChange={(event) => setPullNumber(event.target.value)}
            disabled={loading}
          />
        </div>

        {error && (
          <p className="new-review-error">{error}</p>
        )}

        <button
          type="submit"
          className="new-review-submit"
          disabled={loading}
        >
          {loading ? 'Analyzing Pull Request...' : 'Start AI Review'}
        </button>
      </form>
    </section>
  );
}

export default NewReview;
