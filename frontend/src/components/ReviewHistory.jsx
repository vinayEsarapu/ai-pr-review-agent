
import './ReviewHistory.css';

const reviews = [
  {
    id: 1,
    repository: 'ai-pr-review-agent',
    pullRequest: '#12 - Add authentication middleware',
    date: 'Dec 12, 2026',
    issues: 3,
    status: 'Completed',
  },
  {
    id: 2,
    repository: 'collab-project-management',
    pullRequest: '#8 - Update task management',
    date: 'Dec 11, 2026',
    issues: 5,
    status: 'Completed',
  },
  {
    id: 3,
    repository: 'ai-pr-review-agent',
    pullRequest: '#11 - Improve API validation',
    date: 'Dec 10, 2026',
    issues: 2,
    status: 'Completed',
  },
  {
    id: 4,
    repository: 'ai-pr-review-agent',
    pullRequest: '#10 - Fix database connection',
    date: 'Dec 09, 2026',
    issues: 0,
    status: 'Failed',
  },
];

function ReviewHistory() {
  return (
    <section className="review-history">

      <div className="history-header">
        <div>
          <h3>Recent Review History</h3>
          <p>Previously analyzed pull requests</p>
        </div>

        <button className="history-view-btn">
          View All →
        </button>
      </div>

      <div className="history-table-wrapper">
        <table className="history-table">

          <thead>
            <tr>
              <th>Repository</th>
              <th>Pull Request</th>
              <th>Date</th>
              <th>Issues</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {reviews.map((review) => (
              <tr key={review.id}>
                <td>{review.repository}</td>

                <td>{review.pullRequest}</td>

                <td>{review.date}</td>

                <td>{review.issues}</td>

                <td>
                  <span
                    className={`history-status ${
                      review.status.toLowerCase()
                    }`}
                  >
                    {review.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>

        </table>
      </div>

    </section>
  );
}

export default ReviewHistory;
