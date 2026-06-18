import { useState, useEffect, useCallback } from 'react';
import api from '../utils/api';
import Layout from '../components/Layout';
import SortableTable, { Modal, StarRating } from '../components/common';

export default function StoreList() {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({ name: '', address: '' });
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [ratingModal, setRatingModal] = useState(null);
  const [selectedRating, setSelectedRating] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const fetchStores = useCallback(async () => {
    setLoading(true);
    try {
      const params = { ...filters, sortBy, sortOrder };
      Object.keys(params).forEach((k) => !params[k] && delete params[k]);
      const res = await api.stores.list(params);
      setStores(res.data);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filters, sortBy, sortOrder]);

  useEffect(() => {
    fetchStores();
  }, [fetchStores]);

  const handleSort = (field, order) => {
    setSortBy(field);
    setSortOrder(order);
  };

  const openRatingModal = (store, isEdit) => {
    setRatingModal({ store, isEdit });
    setSelectedRating(isEdit ? store.user_rating : 0);
    setSubmitError('');
  };

  const handleSubmitRating = async () => {
    if (!selectedRating) {
      setSubmitError('Please select a rating');
      return;
    }

    setSubmitting(true);
    try {
      if (ratingModal.isEdit) {
        await api.ratings.update(ratingModal.store.user_rating_id, { rating: selectedRating });
      } else {
        await api.ratings.submit({ storeId: ratingModal.store.id, rating: selectedRating });
      }
      setRatingModal(null);
      fetchStores();
    } catch (err) {
      setSubmitError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    { key: 'name', label: 'Store Name', sortable: true },
    { key: 'address', label: 'Address', sortable: true },
    {
      key: 'overall_rating',
      label: 'Overall Rating',
      sortable: true,
      render: (row) => (row.overall_rating != null ? `${row.overall_rating} ★` : 'No ratings'),
    },
    {
      key: 'user_rating',
      label: 'Your Rating',
      render: (row) => (row.user_rating != null ? `${row.user_rating} ★` : 'Not rated'),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) =>
        row.user_rating != null ? (
          <button className="btn btn-secondary btn-sm" onClick={() => openRatingModal(row, true)}>
            Modify Rating
          </button>
        ) : (
          <button className="btn btn-primary btn-sm" onClick={() => openRatingModal(row, false)}>
            Submit Rating
          </button>
        ),
    },
  ];

  return (
    <Layout>
      <div className="page-header">
        <h1>Stores</h1>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        <div className="filters">
          <div className="form-group">
            <label>Search by Name</label>
            <input
              name="name"
              value={filters.name}
              onChange={(e) => setFilters((prev) => ({ ...prev, name: e.target.value }))}
              placeholder="Store name"
            />
          </div>
          <div className="form-group">
            <label>Search by Address</label>
            <input
              name="address"
              value={filters.address}
              onChange={(e) => setFilters((prev) => ({ ...prev, address: e.target.value }))}
              placeholder="Store address"
            />
          </div>
        </div>

        {loading ? (
          <div className="loading">Loading stores...</div>
        ) : (
          <SortableTable columns={columns} data={stores} sortBy={sortBy} sortOrder={sortOrder} onSort={handleSort} />
        )}
      </div>

      <Modal
        isOpen={!!ratingModal}
        onClose={() => setRatingModal(null)}
        title={ratingModal?.isEdit ? 'Modify Your Rating' : 'Submit Rating'}
      >
        {ratingModal && (
          <div>
            <p style={{ marginBottom: '1rem' }}>
              <strong>{ratingModal.store.name}</strong>
            </p>
            {submitError && <div className="alert alert-error">{submitError}</div>}
            <StarRating value={selectedRating} onChange={setSelectedRating} />
            <div style={{ marginTop: '1.5rem' }}>
              <button className="btn btn-primary" onClick={handleSubmitRating} disabled={submitting}>
                {submitting ? 'Saving...' : 'Save Rating'}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </Layout>
  );
}
