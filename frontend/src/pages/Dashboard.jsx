
import { useEffect, useState } from 'react';
import Header from '../components/Header';
import StatCard from '../components/StatCard';
import PullRequestCard from '../components/PullRequestCard';
import ReviewHistory from '../components/ReviewHistory';
import { getReviews, getDashboardStats } from '../services/api';

import './Dashboard.css';

const defaultStats = {
  totalReviews: 0,
  successfulReviews: 0,
  totalIssues: 0,
  failedReviews: 0,
};

function getCachedData(key, fallback) {
  try {
    const saved = sessionStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

function Dashboard() {
  const [latestReview, setLatestReview] = useState(() =>
    getCachedData('dashboardLatestReview', null)
  );

  const [recentReviews, setRecentReviews] = useState(() =>
  getCachedData('recentReviews', [])
);

  const [stats, setStats] = useState(() =>
    getCachedData('dashboardStats', defaultStats)
  );

  useEffect(() => {
    let isMounted = true;

    async function fetchDashboardData() {
      console.log('Dashboard component rendered');
      try {
        const [reviewsData, statsData] = await Promise.all([
          getReviews(),
          getDashboardStats(),
        ]);

        if (!isMounted) return;

        const latest = reviewsData.reviews?.[0] || null;
        const updatedReviews = reviewsData.reviews || [];

setRecentReviews(updatedReviews);

sessionStorage.setItem(
  'recentReviews',
  JSON.stringify(updatedReviews)
);

        const updatedStats = {
          totalReviews: statsData.totalReviews,
          successfulReviews: statsData.successfulReviews,
          totalIssues: statsData.totalIssues,
          failedReviews: statsData.failedReviews,
        };

        setLatestReview(latest);
        setStats(updatedStats);

        sessionStorage.setItem(
          'dashboardLatestReview',
          JSON.stringify(latest)
        );

        sessionStorage.setItem(
          'dashboardStats',
          JSON.stringify(updatedStats)
        );
      } catch (error) {
        console.error('Failed to fetch Dashboard data:', error);
      }
    }

    fetchDashboardData();

    return () => {
      isMounted = false;
    };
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
        <ReviewHistory reviews={recentReviews} />
      </div>
    </>
  );
}

export default Dashboard;
