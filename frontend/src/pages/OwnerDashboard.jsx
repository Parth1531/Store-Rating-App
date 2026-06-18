import { useState, useEffect } from 'react';
import api from '../utils/api';
import Layout from '../components/Layout';
import SortableTable from '../components/common';

export default function OwnerDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');

  useEffect(() => {
    api.stores.ownerDashboard()
      .then((res) => setData(res.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleSort = (field, order) => {
    setSortBy(field);
    setSortOrder(order);
  };

  const sortedRaters = data?.raters ? [...data.raters].sort((a, b) => {
    const aVal = a[sortBy] ?? '';
    const bVal = b[sortBy] ?? '';
    if (sortOrder === 'asc') return aVal > bVal ? 1 : -1;
    return aVal < bVal ? 1 : -1;
  }) : [];

  const columns = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'address', label: 'Address', sortable: true },
    { key: 'rating', label: 'Rating', sortable: true, render: (row) => `${row.rating} ★` },
  ];

  if (loading) return <Layout><div className="loading">Loading dashboard...</div></Layout>;
  if (error) return <Layout><div className="alert alert-error">{error}</div></Layout>;

  return (
    <Layout>
      <div className="page-header">
        <h1>Store Owner Dashboard</h1>
      </div>

      {!data.store ? (
        <div className="card empty-state">
          <p>No store assigned to your account yet. Please contact the administrator.</p>
        </div>
      ) : (
        <>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-value">{data.store.name}</div>
              <div className="stat-label">Your Store</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{data.averageRating ?? '—'}</div>
              <div className="stat-label">Average Rating</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{data.totalRatings ?? 0}</div>
              <div className="stat-label">Total Ratings</div>
            </div>
          </div>

          <div className="card">
            <h2 style={{ marginBottom: '1rem', fontSize: '1.125rem' }}>Users Who Rated Your Store</h2>
            {sortedRaters.length === 0 ? (
              <div className="empty-state">No ratings submitted yet.</div>
            ) : (
              <SortableTable
                columns={columns}
                data={sortedRaters}
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSort={handleSort}
              />
            )}
          </div>
        </>
      )}
    </Layout>
  );
}
