
import { useEffect, useState } from 'react';
import Header from '../components/Header';
import StatCard from '../components/StatCard';
import PullRequestCard from '../components/PullRequestCard';
import ReviewHistory from '../components/ReviewHistory';
import { getReviews, getDashboardStats } from '../services/api';

import './Dashboard.css';

function Dashboard() {
  const [latestReview, setLatestReview] = useState(null);

 const [stats, setStats] = useState(() => {
  const savedStats = sessionStorage.getItem('dashboardStats');

  return savedStats
    ? JSON.parse(savedStats)
    : {
        totalReviews: 0,
        successfulReviews: 0,
        totalIssues: 0,
        failedReviews: 0,
      };
});

  useEffect(() => {
    async function fetchDashboardData() {
      try {
        const [reviewsData, statsData] = await Promise.all([
          getReviews(),
          getDashboardStats(),
        ]);

        setLatestReview(reviewsData.reviews?.[0] || null);

      const updatedStats = {
  totalReviews: statsData.totalReviews,
  successfulReviews: statsData.successfulReviews,
  totalIssues: statsData.totalIssues,
  failedReviews: statsData.failedReviews,
};

setStats(updatedStats);
sessionStorage.setItem(
  'dashboardStats',
  JSON.stringify(updatedStats)
);
      } catch (error) {
        console.error('Failed to fetch Dashboard data:', error);
      }
    }

    fetchDashboardData();
  }, []);

  return (
    <>
      <Header />

      <section className="stats-grid">
        <StatCard
          title="Total Reviews"
          value={stats.totalReviews}
          icon="↗"
          color="#34D399"
        />

        <StatCard
          title="Successful Reviews"
          value={stats.successfulReviews}
          icon="✓"
          color="#34D399"
        />

        <StatCard
          title="Issues Identified"
          value={stats.totalIssues}
          icon="⚠"
          color="#FBBF24"
        />

        <StatCard
          title="Failed Reviews"
          value={stats.failedReviews}
          icon="✕"
          color="#F87171"
        />
      </section>

      <div className="dashboard-content">
        <PullRequestCard latestReview={latestReview} />
        <ReviewHistory />
      </div>
    </>
  );
}

export default Dashboard;
