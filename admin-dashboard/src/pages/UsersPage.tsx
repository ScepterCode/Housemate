import { useState, useEffect } from 'react';
import api from '../services/api';
import './UsersPage.css';

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    loadUsers();
  }, [search, roleFilter, statusFilter]);

  const loadUsers = async () => {
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (roleFilter) params.append('role', roleFilter);
      if (statusFilter) params.append('status', statusFilter);

      const res = await api.get(`/admin/users?${params.toString()}`);
      setUsers(res.data.users);
    } catch (error) {
      console.error('Failed to load users:', error);
    } finally {
      setLoading(false);
    }
  };

  const viewUserDetails = async (userId: string) => {
    try {
      const res = await api.get(`/admin/users/${userId}`);
      setSelectedUser(res.data);
      setShowModal(true);
    } catch (error) {
      alert('Failed to load user details');
    }
  };

  const suspendUser = async (userId: string) => {
    const reason = prompt('Reason for suspension:');
    if (!reason) return;

    try {
      await api.patch(`/admin/users/${userId}/suspend`, { reason });
      alert('User suspended successfully');
      loadUsers();
      setShowModal(false);
    } catch (error) {
      alert('Failed to suspend user');
    }
  };

  const activateUser = async (userId: string) => {
    try {
      await api.patch(`/admin/users/${userId}/activate`);
      alert('User activated successfully');
      loadUsers();
      setShowModal(false);
    } catch (error) {
      alert('Failed to activate user');
    }
  };

  return (
    <div className="users-page">
      <h1>User Management</h1>

      <div className="filters">
        <input
          type="text"
          placeholder="Search by email or name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="search-input"
        />

        <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
          <option value="">All Roles</option>
          <option value="student">Student</option>
          <option value="professional">Professional</option>
        </select>

        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="suspended">Suspended</option>
        </select>
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : (
        <table className="users-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th>Verified</th>
              <th>Created</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user: any) => (
              <tr key={user.user_id}>
                <td>{user.name}</td>
                <td>{user.email}</td>
                <td><span className={`badge badge-${user.role}`}>{user.role}</span></td>
                <td>
                  <span className={`badge ${user.is_active ? 'badge-active' : 'badge-suspended'}`}>
                    {user.is_active ? 'Active' : 'Suspended'}
                  </span>
                </td>
                <td>{user.verified_email ? '✓' : '✗'}</td>
                <td>{new Date(user.created_at).toLocaleDateString()}</td>
                <td>
                  <button onClick={() => viewUserDetails(user.user_id)} className="btn-view">
                    View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {showModal && selectedUser && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>User Details</h2>
            
            <div className="user-details">
              <p><strong>Name:</strong> {selectedUser.user.name}</p>
              <p><strong>Email:</strong> {selectedUser.user.email}</p>
              <p><strong>Role:</strong> {selectedUser.user.role}</p>
              <p><strong>Age:</strong> {selectedUser.user.age || 'N/A'}</p>
              <p><strong>Budget:</strong> ${selectedUser.user.budget_min} - ${selectedUser.user.budget_max}</p>
              <p><strong>Status:</strong> {selectedUser.user.is_active ? 'Active' : 'Suspended'}</p>
              <p><strong>Verification:</strong> {selectedUser.user.verification_level}</p>
            </div>

            <h3>Recent Listings ({selectedUser.listings?.length || 0})</h3>
            <div className="listings-list">
              {selectedUser.listings?.map((listing: any) => (
                <div key={listing.listing_id} className="listing-item">
                  <p>{listing.address}, {listing.city}</p>
                  <p>${listing.rent}/month - {listing.status}</p>
                </div>
              ))}
            </div>

            <h3>Reports ({selectedUser.reports?.length || 0})</h3>
            <div className="reports-list">
              {selectedUser.reports?.map((report: any) => (
                <div key={report.report_id} className="report-item">
                  <p>{report.issue_type} - {report.status}</p>
                </div>
              ))}
            </div>

            <div className="modal-actions">
              {selectedUser.user.is_active ? (
                <button onClick={() => suspendUser(selectedUser.user.user_id)} className="btn-danger">
                  Suspend User
                </button>
              ) : (
                <button onClick={() => activateUser(selectedUser.user.user_id)} className="btn-success">
                  Activate User
                </button>
              )}
              <button onClick={() => setShowModal(false)} className="btn-secondary">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
