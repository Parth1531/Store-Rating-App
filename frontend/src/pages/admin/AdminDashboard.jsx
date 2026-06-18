import { useState, useEffect } from 'react';
import api from '../../utils/api';
import Layout from '../../components/Layout';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.admin.dashboard()
      .then((res) => setStats(res.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Layout><div className="loading">Loading dashboard...</div></Layout>;
  if (error) return <Layout><div className="alert alert-error">{error}</div></Layout>;

  return (
    <Layout>
      <div className="page-header">
        <h1>Admin Dashboard</h1>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-value">{stats.totalUsers}</div>
          <div className="stat-label">Total Users</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats.totalStores}</div>
          <div className="stat-label">Total Stores</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats.totalRatings}</div>
          <div className="stat-label">Total Ratings</div>
        </div>
      </div>
    </Layout>
  );
}
