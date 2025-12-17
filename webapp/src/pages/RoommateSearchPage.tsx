import { useState, useEffect } from 'react';
import api from '../services/api';
import './SearchPages.css';

export default function RoommateSearchPage() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    budgetMin: '',
    budgetMax: '',
    location: '',
  });

  useEffect(() => {
    searchMatches();
  }, []);

  const searchMatches = async () => {
    try {
      const res = await api.get('/matches/search', { params: filters });
      setMatches(res.data.matches || []);
    } catch (error) {
      console.error('Search failed:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="search-page">
      <h1>Find Roommates</h1>
      
      <div className="search-filters">
        <input
          id="budgetMin"
          name="budgetMin"
          type="number"
          placeholder="Min Budget"
          value={filters.budgetMin}
          onChange={(e) => setFilters({...filters, budgetMin: e.target.value})}
          aria-label="Minimum budget"
        />
        <input
          id="budgetMax"
          name="budgetMax"
          type="number"
          placeholder="Max Budget"
          value={filters.budgetMax}
          onChange={(e) => setFilters({...filters, budgetMax: e.target.value})}
          aria-label="Maximum budget"
        />
        <input
          id="location"
          name="location"
          type="text"
          placeholder="Location"
          value={filters.location}
          onChange={(e) => setFilters({...filters, location: e.target.value})}
          aria-label="Location"
        />
        <button onClick={searchMatches} className="btn-search">Search</button>
      </div>

      <div className="results-grid">
        {loading ? (
          <p>Loading...</p>
        ) : matches.length === 0 ? (
          <p>No matches found. Try adjusting your filters.</p>
        ) : (
          matches.map((match: any) => (
            <div key={match.userId} className="result-card">
              <h3>{match.name}</h3>
              <p className="compatibility">{match.compatibilityScore}% Match</p>
              <p><strong>Budget:</strong> ${match.budgetMin} - ${match.budgetMax}</p>
              <p>{match.bio?.substring(0, 150)}...</p>
              <button className="btn-contact">Send Message</button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
