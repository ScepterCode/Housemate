import React, { useState, useEffect } from 'react';
import { IDVerification } from '../types';
import apiService from '../services/api';
import './VerificationsPage.css';

const VerificationsPage: React.FC = () => {
  const [verifications, setVerifications] = useState<IDVerification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedVerification, setSelectedVerification] = useState<IDVerification | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchVerifications();
  }, [page]);

  const fetchVerifications = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await apiService.getPendingVerifications(page, 20);
      setVerifications(response.data || []);
      setTotalPages(response.totalPages || 1);
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Failed to load verifications');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (verification: IDVerification) => {
    if (!confirm(`Are you sure you want to approve verification for ${verification.userName}?`)) {
      return;
    }

    try {
      setActionLoading(true);
      await apiService.approveVerification(verification.userId);
      alert('Verification approved successfully. User will receive premium verification status.');
      fetchVerifications();
    } catch (err: any) {
      alert(err.response?.data?.error?.message || 'Failed to approve verification');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRejectClick = (verification: IDVerification) => {
    setSelectedVerification(verification);
    setShowRejectModal(true);
    setRejectReason('');
  };

  const handleRejectSubmit = async () => {
    if (!selectedVerification || !rejectReason.trim()) {
      alert('Please provide a rejection reason');
      return;
    }

    try {
      setActionLoading(true);
      await apiService.rejectVerification(selectedVerification.userId, rejectReason);
      alert('Verification rejected. User will be notified via email.');
      setShowRejectModal(false);
      setSelectedVerification(null);
      setRejectReason('');
      fetchVerifications();
    } catch (err: any) {
      alert(err.response?.data?.error?.message || 'Failed to reject verification');
    } finally {
      setActionLoading(false);
    }
  };

  const handleViewDocument = (verification: IDVerification) => {
    setSelectedVerification(verification);
  };

  const closeModal = () => {
    setShowRejectModal(false);
    setSelectedVerification(null);
    setRejectReason('');
  };

  if (loading && verifications.length === 0) {
    return (
      <div className="loading-container">
        <p>Loading pending verifications...</p>
      </div>
    );
  }

  return (
    <div className="verifications-page">
      <div className="page-header">
        <h1>ID Verifications</h1>
        <p className="subtitle">Review and approve user identity verification requests</p>
      </div>

      {error && <div className="error-banner">{error}</div>}

      {verifications.length === 0 ? (
        <div className="empty-state">
          <p>🎉 No pending verifications to review</p>
        </div>
      ) : (
        <>
          <div className="verifications-grid">
            {verifications.map((verification) => (
              <div key={verification.verificationId} className="verification-card">
                <div className="verification-header">
                  <div className="user-avatar">
                    {verification.userName.charAt(0).toUpperCase()}
                  </div>
                  <div className="user-details">
                    <h3>{verification.userName}</h3>
                    <p className="user-email">{verification.userEmail}</p>
                    <p className="user-id">ID: {verification.userId}</p>
                  </div>
                  <span className={`status-badge ${verification.status}`}>
                    {verification.status}
                  </span>
                </div>

                <div className="verification-info">
                  <div className="info-row">
                    <span className="label">Submitted:</span>
                    <span className="value">
                      {new Date(verification.submittedAt).toLocaleString()}
                    </span>
                  </div>
                  <div className="info-row">
                    <span className="label">Document:</span>
                    <span className="value">ID Document Uploaded</span>
                  </div>
                </div>

                <div className="verification-actions">
                  <button
                    className="btn btn-view"
                    onClick={() => handleViewDocument(verification)}
                  >
                    👁️ View Document
                  </button>
                  <button
                    className="btn btn-approve"
                    onClick={() => handleApprove(verification)}
                    disabled={actionLoading || verification.status !== 'pending'}
                  >
                    ✓ Approve
                  </button>
                  <button
                    className="btn btn-reject"
                    onClick={() => handleRejectClick(verification)}
                    disabled={actionLoading || verification.status !== 'pending'}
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
      {showRejectModal && selectedVerification && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Reject Verification</h2>
            <p>User: {selectedVerification.userName}</p>
            <p>Email: {selectedVerification.userEmail}</p>

            <div className="form-group">
              <label htmlFor="rejectReason">Rejection Reason *</label>
              <textarea
                id="rejectReason"
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Explain why this verification is being rejected (e.g., document unclear, expired, doesn't match profile)..."
                rows={4}
                required
              />
              <p className="help-text">
                The user will receive an email notification with this reason.
              </p>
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
                {actionLoading ? 'Rejecting...' : 'Reject Verification'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Document Viewer Modal */}
      {selectedVerification && !showRejectModal && (
        <div className="modal-overlay" onClick={() => setSelectedVerification(null)}>
          <div className="modal modal-large" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setSelectedVerification(null)}>
              ✕
            </button>

            <h2>ID Verification Review</h2>

            <div className="verification-details">
              <div className="details-section">
                <h3>User Information</h3>
                <p><strong>Name:</strong> {selectedVerification.userName}</p>
                <p><strong>Email:</strong> {selectedVerification.userEmail}</p>
                <p><strong>User ID:</strong> {selectedVerification.userId}</p>
                <p><strong>Submitted:</strong> {new Date(selectedVerification.submittedAt).toLocaleString()}</p>
                <p><strong>Status:</strong> {selectedVerification.status}</p>
              </div>

              <div className="details-section full-width">
                <h3>ID Document</h3>
                <div className="document-viewer">
                  <img 
                    src={selectedVerification.documentUrl} 
                    alt="ID Document"
                    className="id-document"
                  />
                </div>
                <p className="document-note">
                  ⚠️ Verify that the document is clear, not expired, and matches the user's profile information.
                </p>
              </div>

              <div className="details-section full-width">
                <h3>Verification Checklist</h3>
                <ul className="checklist">
                  <li>✓ Document is clear and readable</li>
                  <li>✓ Document is not expired</li>
                  <li>✓ Name matches user profile</li>
                  <li>✓ Photo matches (if applicable)</li>
                  <li>✓ Document appears authentic</li>
                </ul>
              </div>
            </div>

            <div className="modal-actions">
              <button
                className="btn btn-approve"
                onClick={() => {
                  setSelectedVerification(null);
                  handleApprove(selectedVerification);
                }}
                disabled={actionLoading || selectedVerification.status !== 'pending'}
              >
                ✓ Approve Verification
              </button>
              <button
                className="btn btn-reject"
                onClick={() => {
                  setShowRejectModal(true);
                }}
                disabled={actionLoading || selectedVerification.status !== 'pending'}
              >
                ✗ Reject Verification
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VerificationsPage;
