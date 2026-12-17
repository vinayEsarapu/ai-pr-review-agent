
//import Sidebar from '../components/Sidebar';
//import Header from '../components/Header';
//import './Dashboard.css';
import './ReviewResults.css';
import { useNavigate } from 'react-router-dom';

const mockReview = {
  pullRequest: '#42',
  title: 'Add user authentication API',
  repository: 'vinayEsarapu/backend-api',
  branch: 'feature/user-auth',
  status: 'Completed',
  summary:
    'The pull request introduces user authentication functionality. However, some security and error-handling improvements are recommended.',
  totalIssues: 4,
  issues: [
    {
      id: 1,
      severity: 'Critical',
      title: 'Password stored without hashing',
      file: 'src/controllers/authController.js',
      description:
        'User passwords are stored directly without hashing. This exposes sensitive credentials if the database is compromised.',
      suggestion:
        'Use bcrypt to hash passwords before saving them to the database.',
    },
    {
      id: 2,
      severity: 'High',
      title: 'Missing input validation',
      file: 'src/routes/authRoutes.js',
      description:
        'The registration endpoint does not validate user input before processing the request.',
      suggestion:
        'Validate email format and password requirements before creating a user.',
    },
    {
      id: 3,
      severity: 'Medium',
      title: 'Missing error handling',
      file: 'src/controllers/authController.js',
      description:
        'Database operation errors are not handled consistently.',
      suggestion:
        'Add appropriate try-catch blocks and return meaningful HTTP error responses.',
    },
    {
      id: 4,
      severity: 'Critical',
      title: 'Inconsistent variable naming',
      file: 'src/utils/auth.js',
      description:
        'Some variable names do not follow the naming convention used throughout the project.',
      suggestion:
        'Use consistent camelCase naming for variables and functions.',
    },
  ],
};
const severityCounts = mockReview.issues.reduce((counts, issue) => {
  counts[issue.severity] = (counts[issue.severity] || 0) + 1;
  return counts;
}, {});
function ReviewResults() {
    const navigate = useNavigate();

  return (
    //<div className="dashboard-layout">
      //<Sidebar />

      //<main className="dashboard-main">
        //<Header />

        <section className="review-results-page">
          <button
          type="button"
  className="review-results-back-btn"
  onClick={() => navigate('/')}
>
  ← Back to Dashboard
</button>
          <h1>AI Code Review Results</h1>

          <p>{mockReview.title}</p>

          <div className="review-overview">
            <div>
              <span>Pull Request</span>
              <h3>{mockReview.pullRequest}</h3>
            </div>

           

            <div>
              <span>Repository</span>
              <h3>{mockReview.repository}</h3>
            </div>

            <div>
              <span>Status</span>
              <h3>{mockReview.status}</h3>
            </div>

            <div>
              <span>Total Issues</span>
              <h3>{mockReview.totalIssues}</h3>
            </div>
          </div>

            <div className="severity-overview">
               {['Critical', 'High', 'Medium', 'Low'].map((severity) => (
                <div className="severity-stat" key={severity}>
              <h3>{severityCounts[severity] || 0}</h3>
             <p>{severity}</p>
          </div>
          ))}
         </div>

          <div className="review-summary">
            <h2>AI Review Summary</h2>
            <p>{mockReview.summary}</p>
          </div>

          <div className="issues-section">
            <h2>Identified Issues</h2>

            {mockReview.issues.map((issue) => (
              <article className="issue-card" key={issue.id}>
                <span className={`severity-badge ${issue.severity.toLowerCase()}`}>
                  {issue.severity}
                </span>

                <h3>{issue.title}</h3>

                <p className="issue-file">{issue.file}</p>

                <p>{issue.description}</p>

                <div className="suggestion">
                  <strong>Suggested Fix</strong>
                  <p>{issue.suggestion}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
    //  </main>
    //</div>
  );
}

export default ReviewResults;
