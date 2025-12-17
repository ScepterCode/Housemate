import { useState, useEffect } from 'react';
import api from '../services/api';
import './UsersPage.css';

export default function AllListingsPage() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    loadListings();
  }, [search, statusFilter]);

  const loadListings = async () => {
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (statusFilter) params.append('status', statusFilter);

      const res = await api.get(`/admin/listings?${params.toString()}`);
      setListings(res.data.listings);
    } catch (error) {
      console.error('Failed to load listings:', error);
    } finally {
      setLoading(false);
    }
  };

  const deleteListing = async (listingId: string) => {
    const reason = prompt('Reason for deletion:');
    if (!reason) return;

    try {
      await api.delete(`/admin/listings/${listingId}`, { data: { reason } });
      alert('Listing deleted successfully');
      loadListings();
    } catch (error) {
      alert('Failed to delete listing');
    }
  };

  const toggleFeature = async (listingId: string, currentStatus: boolean) => {
    try {
      await api.patch(`/admin/listings/${listingId}/feature`, { featured: !currentStatus });
      alert(`Listing ${!currentStatus ? 'featured' : 'unfeatured'} successfully`);
      loadListings();
    } catch (error) {
      alert('Failed to update listing');
    }
  };

  return (
    <div className="users-page">
      <h1>All Listings Management</h1>

      <div className="filters">
        <input
          type="text"
          placeholder="Search by address or city..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="search-input"
        />

        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="pending">Pending</option>
          <option value="removed">Removed</option>
        </select>
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : (
        <table className="users-table">
          <thead>
            <tr>
              <th>Address</th>
              <th>City</th>
              <th>Rent</th>
              <th>Owner</th>
              <th>Status</th>
              <th>Featured</th>
              <th>Created</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {listings.map((listing: any) => (
              <tr key={listing.listing_id}>
                <td>{listing.address}</td>
                <td>{listing.city}</td>
                <td>${listing.rent}</td>
                <td>{listing.owner_name}</td>
                <td><span className={`badge badge-${listing.status}`}>{listing.status}</span></td>
                <td>{listing.is_featured ? '⭐' : '-'}</td>
                <td>{new Date(listing.created_at).toLocaleDateString()}</td>
                <td>
                  <button onClick={() => toggleFeature(listing.listing_id, listing.is_featured)} className="btn-view">
                    {listing.is_featured ? 'Unfeature' : 'Feature'}
                  </button>
                  <button onClick={() => deleteListing(listing.listing_id)} className="btn-danger">
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
