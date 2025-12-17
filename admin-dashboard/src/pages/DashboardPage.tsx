import React from 'react';
import { Link } from 'react-router-dom';
import './DashboardPage.css';

const DashboardPage: React.FC = () => {
  return (
    <div className="dashboard-page">
      <h1>Moderation Dashboard</h1>
      <p className="subtitle">Welcome to the Housemate admin panel</p>

      <div className="dashboard-grid">
        <Link to="/flagged-listings" className="dashboard-card">
          <div className="card-icon">🚩</div>
          <h2>Flagged Listings</h2>
          <p>Review and moderate flagged apartment listings</p>
        </Link>

        <Link to="/verifications" className="dashboard-card">
          <div className="card-icon">✅</div>
          <h2>ID Verifications</h2>
          <p>Approve or reject user identity verification requests</p>
        </Link>

        <Link to="/reports" className="dashboard-card">
          <div className="card-icon">📝</div>
          <h2>User Reports</h2>
          <p>Manage user-submitted reports and complaints</p>
        </Link>
      </div>

      <div className="info-section">
        <h3>Quick Guide</h3>
        <ul>
          <li>
            <strong>Flagged Listings:</strong> Review listings automatically flagged by the AI moderation system for suspicious content, pricing anomalies, or missing information.
          </li>
          <li>
            <strong>ID Verifications:</strong> Verify user identity documents to grant premium verification status and increase trust on the platform.
          </li>
          <li>
            <strong>User Reports:</strong> Address user-submitted reports about fraudulent listings, harassment, spam, or inappropriate content.
          </li>
        </ul>
      </div>
    </div>
  );
};

export default DashboardPage;
