
import './StatCard.css';

function StatCard({ title, value, icon, color }) {
  return (
    <div className="stat-card">

      <div className="stat-card-top">
        <span className="stat-icon" style={{ color }}>
          {icon}
        </span>
      </div>

      <h2>{value}</h2>

      <p>{title}</p>

    </div>
  );
}

export default StatCard;
