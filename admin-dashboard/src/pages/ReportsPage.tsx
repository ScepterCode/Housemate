import React, { useState, useEffect } from 'react';
import { Report } from '../types';
import apiService from '../services/api';
import './ReportsPage.css';

const ReportsPage: React.FC = () => {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [showResolveModal, setShowResolveModal] = useState(false);
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchReports();
  }, [page, statusFilter]);

  const fetchReports = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await apiService.getReports(statusFilter, page, 20);
      setReports(response.data || []);
      setTotalPages(response.totalPages || 1);
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Failed to load reports');
    } finally {
      setLoading(false);
    }
  };

  const handleResolveClick = (report: Report) => {
    setSelectedReport(report);
    setShowResolveModal(true);
    setResolutionNotes('');
  };

  const handleResolveSubmit = async () => {
    if (!selectedReport || !resolutionNotes.trim()) {
      alert('Please provide resolution notes');
      return;
    }

    try {
      setActionLoading(true);
      await apiService.resolveReport(selectedReport.reportId, resolutionNotes);
      alert('Report resolved successfully. Reporter will be notified via email.');
      setShowResolveModal(false);
      setSelectedReport(null);
      setResolutionNotes('');
      fetchReports();
    } catch (err: any) {
      alert(err.response?.data?.error?.message || 'Failed to resolve report');
    } finally {
      setActionLoading(false);
    }
  };

  const handleViewDetails = (report: Report) => {
    setSelectedReport(report);
  };

  const closeModal = () => {
    setShowResolveModal(false);
    setSelectedReport(null);
    setResolutionNotes('');
  };

  const getIssueTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      fraud: '🚨 Fraud',
      harassment: '⚠️ Harassment',
      spam: '📧 Spam',
      inappropriate_content: '🚫 Inappropriate Content',
      other: '❓ Other',
    };
    return labels[type] || type;
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      pending: '#ffc107',
      reviewing: '#17a2b8',
      resolved: '#28a745',
      dismissed: '#6c757d',
    };
    return colors[status] || '#6c757d';
  };

  if (loading && reports.length === 0) {
    return (
      <div className="loading-container">
        <p>Loading reports...</p>
      </div>
    );
  }

  return (
    <div className="reports-page">
      <div className="page-header">
        <div>
          <h1>User Reports</h1>
          <p className="subtitle">Manage user-submitted reports and complaints</p>
        </div>

        <div className="filter-controls">
          <label htmlFor="statusFilter">Filter by status:</label>
          <select
            id="statusFilter"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Reports</option>
            <option value="pending">Pending</option>
            <option value="reviewing">Reviewing</option>
            <option value="resolved">Resolved</option>
            <option value="dismissed">Dismissed</option>
          </select>
        </div>
      </div>

      {error && <div className="error-banner">{error}</div>}

      {reports.length === 0 ? (
        <div className="empty-state">
          <p>
            {statusFilter
              ? `No ${statusFilter} reports found`
              : '🎉 No reports to review'}
          </p>
        </div>
      ) : (
        <>
          <div className="reports-list">
            {reports.map((report) => (
              <div key={report.reportId} className="report-card">
                <div className="report-header">
                  <div className="issue-type">
                    {getIssueTypeLabel(report.issueType)}
                  </div>
                  <span
                    className="status-badge"
                    style={{ backgroundColor: getStatusColor(report.status) }}
                  >
                    {report.status}
                  </span>
                </div>

                <div className="report-content">
                  <div className="report-section">
                    <h4>Reporter</h4>
                    <p><strong>{report.reporterName}</strong></p>
                    <p className="meta">ID: {report.reporterUserId}</p>
                  </div>

                  {report.reportedUserId && (
                    <div className="report-section">
                      <h4>Reported User</h4>
                      <p><strong>{report.reportedUserName}</strong></p>
                      <p className="meta">ID: {report.reportedUserId}</p>
                    </div>
                  )}

                  {report.listingId && (
                    <div className="report-section">
                      <h4>Reported Listing</h4>
                      <p>{report.listingAddress}</p>
                      <p className="meta">ID: {report.listingId}</p>
                    </div>
                  )}

                  <div className="report-section full-width">
                    <h4>Description</h4>
                    <p className="description">
                      {report.description.length > 200
                        ? `${report.description.substring(0, 200)}...`
                        : report.description}
                    </p>
                  </div>

                  {report.resolutionNotes && (
                    <div className="report-section full-width resolution-notes">
                      <h4>Resolution Notes</h4>
                      <p>{report.resolutionNotes}</p>
                    </div>
                  )}
                </div>

                <div className="report-footer">
                  <div className="report-meta">
                    <span>Submitted: {new Date(report.createdAt).toLocaleString()}</span>
                    {report.resolvedAt && (
                      <span>Resolved: {new Date(report.resolvedAt).toLocaleString()}</span>
                    )}
                  </div>

                  <div className="report-actions">
                    <button
                      className="btn btn-view"
                      onClick={() => handleViewDetails(report)}
                    >
                      View Details
                    </button>
                    {report.status === 'pending' && (
                      <button
                        className="btn btn-resolve"
                        onClick={() => handleResolveClick(report)}
                        disabled={actionLoading}
                      >
                        ✓ Resolve
                      </button>
                    )}
                  </div>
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

      {/* Resolve Modal */}
      {showResolveModal && selectedReport && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Resolve Report</h2>
            <p><strong>Issue Type:</strong> {getIssueTypeLabel(selectedReport.issueType)}</p>
            <p><strong>Reporter:</strong> {selectedReport.reporterName}</p>
            {selectedReport.reportedUserName && (
              <p><strong>Reported User:</strong> {selectedReport.reportedUserName}</p>
            )}
            {selectedReport.listingAddress && (
              <p><strong>Reported Listing:</strong> {selectedReport.listingAddress}</p>
            )}

            <div className="description-box">
              <h4>Report Description:</h4>
              <p>{selectedReport.description}</p>
            </div>

            <div className="form-group">
              <label htmlFor="resolutionNotes">Resolution Notes *</label>
              <textarea
                id="resolutionNotes"
                value={resolutionNotes}
                onChange={(e) => setResolutionNotes(e.target.value)}
                placeholder="Describe the action taken and resolution (e.g., user warned, listing removed, no action needed)..."
                rows={5}
                required
              />
              <p className="help-text">
                The reporter will receive an email notification with these notes.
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
                className="btn btn-resolve"
                onClick={handleResolveSubmit}
                disabled={actionLoading || !resolutionNotes.trim()}
              >
                {actionLoading ? 'Resolving...' : 'Resolve Report'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Details Modal */}
      {selectedReport && !showResolveModal && (
        <div className="modal-overlay" onClick={() => setSelectedReport(null)}>
          <div className="modal modal-large" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setSelectedReport(null)}>
              ✕
            </button>

            <h2>Report Details</h2>

            <div className="details-grid">
              <div className="details-section">
                <h3>Report Information</h3>
                <p><strong>Report ID:</strong> {selectedReport.reportId}</p>
                <p><strong>Issue Type:</strong> {getIssueTypeLabel(selectedReport.issueType)}</p>
                <p><strong>Status:</strong> {selectedReport.status}</p>
                <p><strong>Submitted:</strong> {new Date(selectedReport.createdAt).toLocaleString()}</p>
                {selectedReport.resolvedAt && (
                  <p><strong>Resolved:</strong> {new Date(selectedReport.resolvedAt).toLocaleString()}</p>
                )}
              </div>

              <div className="details-section">
                <h3>Reporter Information</h3>
                <p><strong>Name:</strong> {selectedReport.reporterName}</p>
                <p><strong>User ID:</strong> {selectedReport.reporterUserId}</p>
              </div>

              {selectedReport.reportedUserId && (
                <div className="details-section">
                  <h3>Reported User</h3>
                  <p><strong>Name:</strong> {selectedReport.reportedUserName}</p>
                  <p><strong>User ID:</strong> {selectedReport.reportedUserId}</p>
                </div>
              )}

              {selectedReport.listingId && (
                <div className="details-section">
                  <h3>Reported Listing</h3>
                  <p><strong>Address:</strong> {selectedReport.listingAddress}</p>
                  <p><strong>Listing ID:</strong> {selectedReport.listingId}</p>
                </div>
              )}

              <div className="details-section full-width">
                <h3>Report Description</h3>
                <p>{selectedReport.description}</p>
              </div>

              {selectedReport.resolutionNotes && (
                <div className="details-section full-width">
                  <h3>Resolution Notes</h3>
                  <p>{selectedReport.resolutionNotes}</p>
                </div>
              )}
            </div>

            {selectedReport.status === 'pending' && (
              <div className="modal-actions">
                <button
                  className="btn btn-resolve"
                  onClick={() => {
                    setShowResolveModal(true);
                  }}
                  disabled={actionLoading}
                >
                  ✓ Resolve Report
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportsPage;
