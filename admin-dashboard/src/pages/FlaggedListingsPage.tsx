import React, { useState, useEffect } from 'react';
import { FlaggedListing } from '../types';
import apiService from '../services/api';
import './FlaggedListingsPage.css';

const FlaggedListingsPage: React.FC = () => {
  const [listings, setListings] = useState<FlaggedListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedListing, setSelectedListing] = useState<FlaggedListing | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchListings();
  }, [page]);

  const fetchListings = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await apiService.getFlaggedListings(page, 20);
      setListings(response.data || []);
      setTotalPages(response.totalPages || 1);
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Failed to load flagged listings');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (listing: FlaggedListing) => {
    if (!confirm(`Are you sure you want to approve this listing at ${listing.address}?`)) {
      return;
    }

    try {
      setActionLoading(true);
      await apiService.approveListing(listing.listingId);
      alert('Listing approved successfully');
      fetchListings();
    } catch (err: any) {
      alert(err.response?.data?.error?.message || 'Failed to approve listing');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRejectClick = (listing: FlaggedListing) => {
    setSelectedListing(listing);
    setShowRejectModal(true);
    setRejectReason('');
  };

  const handleRejectSubmit = async () => {
    if (!selectedListing || !rejectReason.trim()) {
      alert('Please provide a rejection reason');
      return;
    }

    try {
      setActionLoading(true);
      await apiService.rejectListing(selectedListing.listingId, rejectReason);
      alert('Listing rejected successfully');
      setShowRejectModal(false);
      setSelectedListing(null);
      setRejectReason('');
      fetchListings();
    } catch (err: any) {
      alert(err.response?.data?.error?.message || 'Failed to reject listing');
    } finally {
      setActionLoading(false);
    }
  };

  const handleViewDetails = (listing: FlaggedListing) => {
    setSelectedListing(listing);
  };

  const closeModal = () => {
    setShowRejectModal(false);
    setSelectedListing(null);
    setRejectReason('');
  };

  if (loading && listings.length === 0) {
    return (
      <div className="loading-container">
        <p>Loading flagged listings...</p>
      </div>
    );
  }

  return (
    <div className="flagged-listings-page">
      <div className="page-header">
        <h1>Flagged Listings</h1>
        <p className="subtitle">Review and moderate AI-flagged apartment listings</p>
      </div>

      {error && <div className="error-banner">{error}</div>}

      {listings.length === 0 ? (
        <div className="empty-state">
          <p>🎉 No flagged listings to review</p>
        </div>
      ) : (
        <>
          <div className="listings-grid">
            {listings.map((listing) => (
              <div key={listing.listingId} className="listing-card">
                <div className="listing-photos">
                  {listing.photos && listing.photos.length > 0 ? (
                    <img src={listing.photos[0]} alt="Listing" />
                  ) : (
                    <div className="no-photo">No Photo</div>
                  )}
                  {listing.photos && listing.photos.length > 1 && (
                    <span className="photo-count">+{listing.photos.length - 1}</span>
                  )}
                </div>

                <div className="listing-info">
                  <div className="listing-header">
                    <h3>${listing.rent}/mo</h3>
                    <span className={`status-badge ${listing.status}`}>
                      {listing.status}
                    </span>
                  </div>

                  <p className="address">{listing.address}</p>

                  <div className="flag-info">
                    <span className="flag-icon">🚩</span>
                    <span className="flag-reason">{listing.flagReason}</span>
                  </div>

                  <div className="user-info">
                    <p><strong>Posted by:</strong> {listing.userName}</p>
                    <p><strong>Email:</strong> {listing.userEmail}</p>
                  </div>

                  {listing.description && (
                    <p className="description">
                      {listing.description.substring(0, 100)}
                      {listing.description.length > 100 && '...'}
                    </p>
                  )}

                  <div className="listing-meta">
                    <span>Posted: {new Date(listing.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>

                <div className="listing-actions">
                  <button
                    className="btn btn-view"
                    onClick={() => handleViewDetails(listing)}
                  >
                    View Details
                  </button>
                  <button
                    className="btn btn-approve"
                    onClick={() => handleApprove(listing)}
                    disabled={actionLoading || listing.status !== 'pending'}
                  >
                    ✓ Approve
                  </button>
                  <button
                    className="btn btn-reject"
                    onClick={() => handleRejectClick(listing)}
                    disabled={actionLoading || listing.status !== 'pending'}
                  >
                    ✗ Reject
                  </button>
                </div>
              </div>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="pagination">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                Previous
              </button>
              <span>Page {page} of {totalPages}</span>
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}

      {/* Reject Modal */}
      {showRejectModal && selectedListing && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Reject Listing</h2>
            <p>Listing: {selectedListing.address}</p>
            <p>Reason for flagging: {selectedListing.flagReason}</p>

            <div className="form-group">
              <label htmlFor="rejectReason">Rejection Reason *</label>
              <textarea
                id="rejectReason"
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Explain why this listing is being rejected..."
                rows={4}
                required
              />
            </div>

            <div className="modal-actions">
              <button
                className="btn btn-secondary"
                onClick={closeModal}
                disabled={actionLoading}
              >
                Cancel
              </button>
              <button
                className="btn btn-reject"
                onClick={handleRejectSubmit}
                disabled={actionLoading || !rejectReason.trim()}
              >
                {actionLoading ? 'Rejecting...' : 'Reject Listing'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Details Modal */}
      {selectedListing && !showRejectModal && (
        <div className="modal-overlay" onClick={() => setSelectedListing(null)}>
          <div className="modal modal-large" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setSelectedListing(null)}>
              ✕
            </button>

            <h2>Listing Details</h2>

            <div className="details-grid">
              <div className="details-section">
                <h3>Property Information</h3>
                <p><strong>Address:</strong> {selectedListing.address}</p>
                <p><strong>Rent:</strong> ${selectedListing.rent}/month</p>
                <p><strong>Status:</strong> {selectedListing.status}</p>
                <p><strong>Posted:</strong> {new Date(selectedListing.createdAt).toLocaleString()}</p>
              </div>

              <div className="details-section">
                <h3>User Information</h3>
                <p><strong>Name:</strong> {selectedListing.userName}</p>
                <p><strong>Email:</strong> {selectedListing.userEmail}</p>
                <p><strong>User ID:</strong> {selectedListing.userId}</p>
              </div>

              <div className="details-section full-width">
                <h3>Flag Information</h3>
                <p><strong>Flagged:</strong> {selectedListing.flagged ? 'Yes' : 'No'}</p>
                <p><strong>Reason:</strong> {selectedListing.flagReason}</p>
              </div>

              {selectedListing.description && (
                <div className="details-section full-width">
                  <h3>Description</h3>
                  <p>{selectedListing.description}</p>
                </div>
              )}

              {selectedListing.photos && selectedListing.photos.length > 0 && (
                <div className="details-section full-width">
                  <h3>Photos</h3>
                  <div className="photo-gallery">
                    {selectedListing.photos.map((photo, index) => (
                      <img key={index} src={photo} alt={`Photo ${index + 1}`} />
                    ))}
                  </div>
                </div>
              )}

              {selectedListing.videoUrl && (
                <div className="details-section full-width">
                  <h3>Video Tour</h3>
                  <video controls src={selectedListing.videoUrl} />
                </div>
              )}
            </div>

            <div className="modal-actions">
              <button
                className="btn btn-approve"
                onClick={() => {
                  setSelectedListing(null);
                  handleApprove(selectedListing);
                }}
                disabled={actionLoading || selectedListing.status !== 'pending'}
              >
                ✓ Approve
              </button>
              <button
                className="btn btn-reject"
                onClick={() => {
                  setShowRejectModal(true);
                }}
                disabled={actionLoading || selectedListing.status !== 'pending'}
              >
                ✗ Reject
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FlaggedListingsPage;
