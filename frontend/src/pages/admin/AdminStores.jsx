import { useState, useEffect, useCallback } from 'react';
import api from '../../utils/api';
import Layout from '../../components/Layout';
import SortableTable, { Modal } from '../../components/common';

export default function AdminStores() {
  const [stores, setStores] = useState([]);
  const [storeOwners, setStoreOwners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({ name: '', email: '', address: '' });
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', address: '', ownerId: '' });
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchStores = useCallback(async () => {
    setLoading(true);
    try {
      const params = { ...filters, sortBy, sortOrder };
      Object.keys(params).forEach((k) => !params[k] && delete params[k]);
      const res = await api.admin.getStores(params);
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
    api.admin.getUsers({ role: 'STORE_OWNER' })
      .then((res) => setStoreOwners(res.data))
      .catch(() => {});
  }, [fetchStores]);

  const handleSort = (field, order) => {
    setSortBy(field);
    setSortOrder(order);
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError('');
    try {
      const payload = { ...form };
      if (!payload.ownerId) delete payload.ownerId;
      else payload.ownerId = parseInt(payload.ownerId, 10);
      await api.admin.createStore(payload);
      setShowModal(false);
      setForm({ name: '', email: '', address: '', ownerId: '' });
      fetchStores();
    } catch (err) {
      setSubmitError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'address', label: 'Address', sortable: true },
    {
      key: 'rating',
      label: 'Rating',
      sortable: true,
      render: (row) => (row.rating != null ? `${row.rating} ★` : 'No ratings'),
    },
  ];

  return (
    <Layout>
      <div className="page-header">
        <h1>Stores Management</h1>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          Add Store
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        <div className="filters">
          <div className="form-group">
            <label>Name</label>
            <input name="name" value={filters.name} onChange={handleFilterChange} placeholder="Filter by name" />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input name="email" value={filters.email} onChange={handleFilterChange} placeholder="Filter by email" />
          </div>
          <div className="form-group">
            <label>Address</label>
            <input name="address" value={filters.address} onChange={handleFilterChange} placeholder="Filter by address" />
          </div>
        </div>

        {loading ? (
          <div className="loading">Loading stores...</div>
        ) : (
          <SortableTable columns={columns} data={stores} sortBy={sortBy} sortOrder={sortOrder} onSort={handleSort} />
        )}
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Add New Store">
        {submitError && <div className="alert alert-error">{submitError}</div>}
        <form onSubmit={handleCreate}>
          <div className="form-group">
            <label>Store Name</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          </div>
          <div className="form-group">
            <label>Address</label>
            <textarea rows={2} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} required />
          </div>
          <div className="form-group">
            <label>Store Owner (optional)</label>
            <select value={form.ownerId} onChange={(e) => setForm({ ...form, ownerId: e.target.value })}>
              <option value="">No owner assigned</option>
              {storeOwners.map((o) => (
                <option key={o.id} value={o.id}>{o.name} ({o.email})</option>
              ))}
            </select>
          </div>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Creating...' : 'Create Store'}
          </button>
        </form>
      </Modal>
    </Layout>
  );
}
