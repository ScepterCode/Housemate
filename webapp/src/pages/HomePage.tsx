import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import './HomePage.css';

export default function HomePage() {
  const [stats, setStats] = useState({ matches: 0, listings: 0, messages: 0 });
  const [suggestedMatches, setSuggestedMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      // Load suggested matches
      const matchesRes = await api.get('/matches/suggested');
      setSuggestedMatches(matchesRes.data.matches || []);
      
      setStats({
        matches: matchesRes.data.matches?.length || 0,
        listings: 0,
        messages: 0,
      });
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="home-page">
      <div className="welcome-section">
        <h1>Welcome to Housemate! 🏠</h1>
        <p>Find your perfect roommate and home</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <h3>{stats.matches}</h3>
          <p>Suggested Matches</p>
        </div>
        <div className="stat-card">
          <h3>{stats.listings}</h3>
          <p>Available Listings</p>
        </div>
        <div className="stat-card">
          <h3>{stats.messages}</h3>
          <p>Unread Messages</p>
        </div>
      </div>

      <div className="quick-actions">
        <h2>Quick Actions</h2>
        <div className="action-grid">
          <Link to="/roommates" className="action-card">
            <span className="icon">👥</span>
            <h3>Find Roommates</h3>
            <p>Search for compatible roommates</p>
          </Link>
          
          <Link to="/listings" className="action-card">
            <span className="icon">🏘️</span>
            <h3>Browse Listings</h3>
            <p>Find your perfect place</p>
          </Link>
          
          <Link to="/create-listing" className="action-card">
            <span className="icon">➕</span>
            <h3>Post Listing</h3>
            <p>List your available room</p>
          </Link>
          
          <Link to="/messages" className="action-card">
            <span className="icon">💬</span>
            <h3>Messages</h3>
            <p>Chat with potential roommates</p>
          </Link>
        </div>
      </div>

      {suggestedMatches.length > 0 && (
        <div className="suggested-section">
          <h2>Suggested Roommates</h2>
          <div className="matches-grid">
            {suggestedMatches.slice(0, 3).map((match: any) => (
              <div key={match.userId} className="match-card">
                <h3>{match.name}</h3>
                <p className="compatibility">
                  {match.compatibilityScore}% Match
                </p>
                <p>{match.bio?.substring(0, 100)}...</p>
                <Link to={`/roommates?user=${match.userId}`} className="btn-view">
                  View Profile
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
