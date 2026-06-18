import { useState, useEffect, useCallback } from 'react';
import api from '../../utils/api';
import { validateName, validateEmail, validateAddress, validatePassword } from '../../utils/validation';
import Layout from '../../components/Layout';
import SortableTable, { Modal, RoleBadge } from '../../components/common';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({ name: '', email: '', address: '', role: '' });
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [showModal, setShowModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', address: '', password: '', role: 'NORMAL_USER' });
  const [formErrors, setFormErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = { ...filters, sortBy, sortOrder };
      Object.keys(params).forEach((k) => !params[k] && delete params[k]);
      const res = await api.admin.getUsers(params);
      setUsers(res.data);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filters, sortBy, sortOrder]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleSort = (field, order) => {
    setSortBy(field);
    setSortOrder(order);
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const viewUser = async (id) => {
    try {
      const res = await api.admin.getUser(id);
      setSelectedUser(res.data);
    } catch (err) {
      setError(err.message);
    }
  };

  const validateForm = () => {
    const errs = {
      name: validateName(form.name),
      email: validateEmail(form.email),
      address: validateAddress(form.address),
      password: validatePassword(form.password),
    };
    setFormErrors(errs);
    return !Object.values(errs).some(Boolean);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setSubmitting(true);
    setSubmitError('');
    try {
      await api.admin.createUser(form);
      setShowModal(false);
      setForm({ name: '', email: '', address: '', password: '', role: 'NORMAL_USER' });
      fetchUsers();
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
    { key: 'role', label: 'Role', sortable: true, render: (row) => <RoleBadge role={row.role} /> },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <button className="btn btn-secondary btn-sm" onClick={() => viewUser(row.id)}>
          View Details
        </button>
      ),
    },
  ];

  return (
    <Layout>
      <div className="page-header">
        <h1>Users Management</h1>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          Add User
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
          <div className="form-group">
            <label>Role</label>
            <select name="role" value={filters.role} onChange={handleFilterChange}>
              <option value="">All Roles</option>
              <option value="ADMIN">Admin</option>
              <option value="NORMAL_USER">Normal User</option>
              <option value="STORE_OWNER">Store Owner</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="loading">Loading users...</div>
        ) : (
          <SortableTable columns={columns} data={users} sortBy={sortBy} sortOrder={sortOrder} onSort={handleSort} />
        )}
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Add New User">
        {submitError && <div className="alert alert-error">{submitError}</div>}
        <form onSubmit={handleCreate}>
          <div className="form-group">
            <label>Name (20-60 chars)</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            {formErrors.name && <div className="error">{formErrors.name}</div>}
          </div>
          <div className="form-group">
            <label>Email</label>
            <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            {formErrors.email && <div className="error">{formErrors.email}</div>}
          </div>
          <div className="form-group">
            <label>Address</label>
            <textarea rows={2} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
            {formErrors.address && <div className="error">{formErrors.address}</div>}
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            {formErrors.password && <div className="error">{formErrors.password}</div>}
          </div>
          <div className="form-group">
            <label>Role</label>
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
              <option value="NORMAL_USER">Normal User</option>
              <option value="ADMIN">Admin</option>
              <option value="STORE_OWNER">Store Owner</option>
            </select>
          </div>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Creating...' : 'Create User'}
          </button>
        </form>
      </Modal>

      <Modal isOpen={!!selectedUser} onClose={() => setSelectedUser(null)} title="User Details">
        {selectedUser && (
          <div>
            <p><strong>Name:</strong> {selectedUser.name}</p>
            <p><strong>Email:</strong> {selectedUser.email}</p>
            <p><strong>Address:</strong> {selectedUser.address}</p>
            <p><strong>Role:</strong> <RoleBadge role={selectedUser.role} /></p>
            {selectedUser.role === 'STORE_OWNER' && selectedUser.rating != null && (
              <p><strong>Store Rating:</strong> {selectedUser.rating ?? 'No ratings yet'}</p>
            )}
          </div>
        )}
      </Modal>
    </Layout>
  );
}
