import { Link } from 'react-router-dom';
import './WelcomePage.css';

export default function WelcomePage() {
  return (
    <div className="welcome-page">
      <div className="welcome-hero">
        <h1>🏠 Housemate</h1>
        <p className="tagline">Find Your Perfect Roommate Match</p>
        <p className="subtitle">Connect with compatible roommates based on lifestyle, budget, and preferences</p>
      </div>

      <div className="user-type-cards">
        <div className="user-card student-card">
          <div className="card-icon">🎓</div>
          <h2>Students</h2>
          <p>Find roommates near your campus with similar study habits and budgets</p>
          <ul className="features-list">
            <li>✓ University-verified profiles</li>
            <li>✓ Budget-friendly options</li>
            <li>✓ Study-compatible matches</li>
            <li>✓ Campus proximity search</li>
          </ul>
          <div className="card-actions">
            <Link to="/login" className="btn-primary">Login</Link>
            <Link to="/register" className="btn-secondary">Sign Up</Link>
          </div>
        </div>

        <div className="user-card professional-card">
          <div className="card-icon">💼</div>
          <h2>Professionals</h2>
          <p>Connect with working professionals who share your lifestyle and schedule</p>
          <ul className="features-list">
            <li>✓ Career-focused community</li>
            <li>✓ Flexible lease options</li>
            <li>✓ Lifestyle compatibility</li>
            <li>✓ Premium listings</li>
          </ul>
          <div className="card-actions">
            <Link to="/login" className="btn-primary">Login</Link>
            <Link to="/register" className="btn-secondary">Sign Up</Link>
          </div>
        </div>
      </div>

      <div className="features-section">
        <h2>Why Choose Housemate?</h2>
        <div className="features-grid">
          <div className="feature">
            <div className="feature-icon">🤝</div>
            <h3>Smart Matching</h3>
            <p>AI-powered compatibility scores based on lifestyle, habits, and preferences</p>
          </div>
          <div className="feature">
            <div className="feature-icon">🔒</div>
            <h3>Safe & Verified</h3>
            <p>ID verification and background checks for peace of mind</p>
          </div>
          <div className="feature">
            <div className="feature-icon">💬</div>
            <h3>Easy Communication</h3>
            <p>Built-in messaging to connect with potential roommates</p>
          </div>
          <div className="feature">
            <div className="feature-icon">🏘️</div>
            <h3>Browse Listings</h3>
            <p>Find apartments and rooms that fit your budget and location</p>
          </div>
        </div>
      </div>

      <div className="cta-section">
        <h2>Ready to Find Your Perfect Roommate?</h2>
        <Link to="/register" className="btn-cta">Get Started Free</Link>
      </div>
    </div>
  );
}
