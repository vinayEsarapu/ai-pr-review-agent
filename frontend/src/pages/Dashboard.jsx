
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import StatCard from '../components/StatCard';
import PullRequestCard from '../components/PullRequestCard';
import ReviewHistory from '../components/ReviewHistory';

import './Dashboard.css';

function Dashboard() {
  return (
    <div className="dashboard-layout">

      <Sidebar />

      <main className="dashboard-main">

        <Header />

        <section className="stats-grid">

          <StatCard
            title="Total Reviews"
            value="24"
            icon="↗"
            color="#34D399"
          />

          <StatCard
            title="Successful Reviews"
            value="20"
            icon="✓"
            color="#34D399"
          />

          <StatCard
            title="Issues Identified"
            value="38"
            icon="⚠"
            color="#FBBF24"
          />

          <StatCard
            title="Failed Reviews"
            value="4"
            icon="✕"
            color="#F87171"
          />

        </section>

        <div className="dashboard-content">

          <PullRequestCard />

          <ReviewHistory />

        </div>

      </main>

    </div>
  );
}

export default Dashboard;
