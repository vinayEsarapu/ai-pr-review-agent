
import './Settings.css';
import { useNavigate } from 'react-router-dom';
import './Settings.css';
function Settings() {
  const navigate = useNavigate();

function handleBack() {
  navigate('/');
}
  return (
    <section className="settings-page">
      <button
  type="button"
  className="settings-back-btn"
  onClick={handleBack}
>
  ← Back to Dashboard
</button>
      <div className="settings-header">
        <h1>Settings</h1>
        <p>Manage your AI Pull Request Review Agent configuration.</p>
      </div>

      <div className="settings-section">
        <h3>GitHub Configuration</h3>

        <div className="settings-item">
          <div>
            <strong>GitHub Integration</strong>
            <p>GitHub API connection is configured on the backend.</p>
          </div>
          <span className="settings-status">Configured</span>
        </div>

        <div className="settings-item">
          <div>
            <strong>Default Repository</strong>
            <p>Repository used by the Pull Requests page.</p>
          </div>
          <span className="settings-value">From server configuration</span>
        </div>
      </div>

      <div className="settings-section">
        <h3>AI Configuration</h3>

        <div className="settings-item">
          <div>
            <strong>AI Review Engine</strong>
            <p>Gemini API is used to analyze Pull Request code.</p>
          </div>
          <span className="settings-status">Configured</span>
        </div>
      </div>

      <div className="settings-section">
        <h3>Security</h3>

        <div className="settings-item">
          <div>
            <strong>API Credentials</strong>
            <p>GitHub and Gemini API keys are stored securely in backend environment variables.</p>
          </div>
          <span className="settings-status">Protected</span>
        </div>
      </div>
    </section>
  );
}

export default Settings;
